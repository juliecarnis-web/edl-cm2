// Fabrique de notions de CONJUGAISON pour un ou deux temps (09, 14, 16, 19).
// Exercices fabriqués à partir de tous les verbes annotés du corpus :
//  - conj   : conjuguer le verbe (infinitif donné) au temps demandé, la phrase entière est mise à ce temps ;
//  - trans  : récrire au temps demandé le verbe en gras du texte ;
//  - ident  : reconnaître le temps du verbe en gras (QCM) ;
//  - ctx    : choisir entre les deux temps de la notion d'après le texte (« à l'imparfait ou au passé simple ? »).
import { SENTENCES, toks, renderToks, plain, sourceHtml, between, invRepl, timeClash } from '../textes.js';
import { analyse } from './n01.js';
import { conjugate, present, imparfait, participle, participleAgreed, auxOf, group, groupLabel, bare, isPronominal, split, PERS, PRONOUN, TENSES, TENSE_ART } from '../conj.js';
import { shuffle, pick, q, cap, esc, norm } from '../lib.js';

const pidx = (p) => PERS.indexOf(p);
const SIMPLE = ['pr', 'imp', 'ps', 'fut'];
const COMPOUND = ['pc', 'pqp'];
const USABLE = ['pr', 'imp', 'ps', 'fut', 'pc', 'pqp'];
const ELIDE = { je: "j'", me: "m'", te: "t'", se: "s'", le: "l'", la: "l'", ne: "n'", de: "d'", que: "qu'" };
const UNELIDE = { "j'": 'je', "m'": 'me', "t'": 'te', "s'": 'se', "n'": 'ne', "d'": 'de', "qu'": 'que' };
const VOWEL = /^([aeiouyéèêëàâîïôûœæ]|h(abit|ésit|érit|umi|onor))/i;
const ENDS = {
  imp: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'],
  fut: ['ai', 'as', 'a', 'ons', 'ez', 'ont'],
};

/** Copie de la phrase où les verbes sont mis au temps voulu. repl : { indice: html }. */
function render(A, tense, { target = null, targetHtml = null, keepOthers = false, pers = null } = {}) {
  const L = A.L.map((t) => ({ ...t }));
  const repl = {}, plainRepl = {};
  for (const w of A.s.verbs) {
    const isT = w === target;
    if (!isT && (keepOthers || w.x || !USABLE.includes(w.tense) || w.g < 0)) continue;
    if (w.aux && w.pp !== undefined) { L[w.pp] = { ...L[w.pp], w: '', hidden: true }; if (L[w.pp + 1]) L[w.pp + 1].sp = true; }
    const fem = !!A.s.groups[w.g]?.[2];
    const c = conjugate(w.inf, tense, isT && pers ? pers : w.pers, { fem, aux: w.auxv });
    if (!c.form) continue;
    const orig = L[w.i].w;
    let f = c.form;
    if (orig[0] !== orig[0].toLowerCase()) f = cap(f);
    repl[w.i] = isT && targetHtml !== null ? targetHtml(f) : esc(f);
    plainRepl[w.i] = isT && targetHtml !== null ? null : f;
    for (const [k2, h] of Object.entries(invRepl(L, w.i, f))) { repl[k2] = h; plainRepl[k2] = h; }
    // élision du petit mot placé juste avant (je → j', se → s', ne → n'…)
    const k = w.i - 1, prev = L[k];
    if (prev && prev.word) {
      const lw = prev.w.toLowerCase();
      if (ELIDE[lw] && VOWEL.test(f)) { prev.w = prev.w[0] === prev.w[0].toUpperCase() ? cap(ELIDE[lw]) : ELIDE[lw]; L[w.i].sp = false; }
      else if (UNELIDE[lw] && !VOWEL.test(f)) { prev.w = prev.w[0] === prev.w[0].toUpperCase() ? cap(UNELIDE[lw]) : UNELIDE[lw]; L[w.i].sp = true; }
    }
  }
  return { L, repl, plainRepl };
}

// « Quel temps convient ? » n'a une seule réponse que si la phrase contient un indice clair.
const IMP_CUE = /\b(chaque|souvent|toujours|tous les (jours|soirs|matins|ans|étés|hivers|dimanches|week-ends)|toutes les (nuits|semaines|fois|années)|d'habitude|habituellement|parfois|autrefois|jadis|pendant que|tandis que|depuis)\b/i;
const PS_CUE = /\b(soudain|soudainement|tout à coup|brusquement|subitement|un jour|un matin|un soir|une nuit|aussitôt|immédiatement)\b/i;
function ctxCue(s, tense) {
  const t = s.text.replace(/’/g, "'");
  if (tense === 'imp') return IMP_CUE.test(t) && !PS_CUE.test(t);
  if (tense === 'ps' || tense === 'pc') return PS_CUE.test(t) && !IMP_CUE.test(t);
  return false;
}
const hasNegation = (A) => A.L.some((t) => t.word && /^(ne|n')$/i.test(t.w));
const COD_PRO = new Set(['le', 'la', "l'", 'les', 'me', "m'", 'te', "t'", 'nous', 'vous']);
/** Un pronom complément devant un verbe (« il la soulève ») : au passé composé, le participe s'accorderait avec lui → phrase écartée. */
const hasCodPronoun = (A) => A.s.verbs.some((w) => w.g >= 0 && !/^(s'|se )/.test(w.inf) && between(A.L, A.s, w).ecran.some((k) => COD_PRO.has(A.L[k].w.toLowerCase())));
const femOf = (A) => !!A.s.groups[A.v.g]?.[2];

function traps(A, tense, pers, ans, accepted, { original = null, origTense = null } = {}) {
  const inf = A.v.inf, v = bare(inf), out = [], seen = new Set(accepted.map(norm));
  const add = (f, msg) => { if (!f) return; const k = norm(f); if (seen.has(k)) return; seen.add(k); out.push({ f, msg }); };
  const fem = femOf(A), S = A.S, pro = pers === A.v.pers ? A.pro : PRONOUN[pers];
  if (original) add(original.toLowerCase(), `Tu as recopié le verbe du texte, qui est ${TENSE_ART[origTense] || 'à un autre temps'}. Écris-le ${TENSE_ART[tense]}.`);
  const order = pers === '3s' ? ['3p', '2s', '1s', '1p', '2p'] : pers === '3p' ? ['3s', '2s', '1p', '2p', '1s'] : PERS.filter((p) => p !== pers);
  for (const Q of order) {
    const f = conjugate(inf, tense, Q, { fem, aux: A.v.auxv }).form;
    let msg;
    if (pers === '3s' && Q === '3p') msg = `Le sujet ${q(S)} est au singulier (${pro}) : pas de terminaison du pluriel.`;
    else if (pers === '3p' && Q === '3s') msg = `Le sujet ${q(S)} est au pluriel (${pro}) : il faut la terminaison du pluriel.`;
    else msg = `Cette forme va avec ${q(PRONOUN[Q])}. Ici, le sujet est ${q(pro)}.`;
    add(f, msg);
  }
  for (const T2 of USABLE.filter((t) => t !== tense)) add(conjugate(inf, T2, pers, { fem, aux: A.v.auxv }).form, `C'est ${TENSES[T2] === 'imparfait' ? "l'imparfait" : 'le ' + TENSES[T2]}. La consigne demande le verbe ${TENSE_ART[tense]}.`);
  add(v, `Tu as écrit l'infinitif. Il faut conjuguer le verbe ${TENSE_ART[tense]} avec son sujet ${q(pers === A.v.pers ? S : pro)}.`);
  if (tense === 'fut') {
    const g = group(v);
    if (g === 3 && !['être', 'avoir'].includes(v)) add(v.replace(/e$/, '') + ENDS.fut[pidx(pers)], `${v} a un radical spécial au futur : ${pro} ${ans}.`);
    if (pers === '1s') add(ans + 's', `-rais, c'est le conditionnel. Au futur, avec « je », la terminaison est -rai.`);
    if (g === 1 && /[^e]r[a-z]*$/.test(ans)) add(v.slice(0, -2) + 'r' + ENDS.fut[pidx(pers)], `Au futur, un verbe en -er garde son e : ${pro} ${ans}.`);
  }
  if (tense === 'ps') {
    const g = group(v), R = v.slice(0, -2);
    if (g === 1) add(R + ['is', 'is', 'it', 'îmes', 'îtes', 'irent'][pidx(pers)], `Les verbes en -er font -a, -èrent au passé simple : il ${conjugate(v, 'ps', '3s').form}, ils ${conjugate(v, 'ps', '3p').form}.`);
    if (g === 1 && pers === '3p') add(R + 'arent', `Avec ils / elles, les verbes en -er font -èrent : ${ans}.`);
  }
  if (tense === 'imp' && (pers === '1s' || pers === '2s' || pers === '3s')) {
    const alt = ans.replace(/ait$/, 'ais').replace(/ais$/, pers === '3s' ? 'ais' : 'ait');
    add(alt, `À l'imparfait : je / tu -ais, il / elle -ait.`);
  }
  if (COMPOUND.includes(tense)) {
    const c = conjugate(inf, tense, pers, { fem, aux: A.v.auxv });
    const other = c.aux === 'être' ? 'avoir' : 'être';
    const af2 = tense === 'pc' ? present(other, pers) : imparfait(other, pers);
    add(`${af2} ${c.aux === 'être' ? participle(v) : participleAgreed(v, fem, pers.endsWith('p'))}`, `${q(bare(inf))} se conjugue avec l'auxiliaire <b>${c.aux}</b> ${TENSE_ART[tense]}.`);
    if (c.aux === 'être') {
      if (fem || pers.endsWith('p')) add(`${c.af} ${participle(v)}`, `Avec l'auxiliaire être, le participe passé s'accorde avec le sujet ${q(S)} (${fem ? 'féminin' : 'masculin'}, ${pers.endsWith('p') ? 'pluriel' : 'singulier'}).`);
    } else {
      add(`${c.af} ${participle(v)}s`, `Avec l'auxiliaire avoir, le participe passé ne s'accorde pas avec le sujet.`);
      add(`${c.af} ${participle(v)}e`, `Avec l'auxiliaire avoir, le participe passé ne s'accorde pas avec le sujet.`);
    }
    if (group(v) === 1) add(`${c.af} ${v}`, `Après l'auxiliaire, on écrit le participe passé en -é (comme « vendu »), pas l'infinitif en -er (comme « vendre »).`);
    add(c.af, `Il manque le participe passé : ${TENSES[tense]} = auxiliaire + participe passé.`);
    add(c.pp, `Il manque l'auxiliaire (${c.aux}) : ${TENSES[tense]} = auxiliaire + participe passé.`);
  }
  return out;
}

const RULE = {
  pr: () => 'Au présent : 1er groupe -e, -es, -e, -ons, -ez, -ent.',
  imp: (v) => `À l'imparfait : je pars du radical de « nous » au présent (nous ${present(v, '1p')}) et j'ajoute -ais, -ais, -ait, -ions, -iez, -aient.`,
  fut: (v) => `Au futur : ${['être', 'avoir', 'aller', 'faire', 'pouvoir', 'vouloir', 'savoir', 'voir', 'devoir', 'venir', 'tenir', 'courir', 'mourir', 'envoyer', 'recevoir', 'falloir'].includes(v) || /venir$|tenir$|cevoir$/.test(v) ? `${v} a un radical spécial (${conjugate(v, 'fut', '3s').form.replace(/a$/, '')}-)` : `je garde l'infinitif${group(v) === 3 && v.endsWith('e') ? ' sans le e final' : ''}`} et j'ajoute -ai, -as, -a, -ons, -ez, -ont.`,
  ps: (v) => (group(v) === 1 || v === 'aller' ? 'Au passé simple, les verbes en -er font : -ai, -as, -a, -âmes, -âtes, -èrent.' : `Au passé simple, ${v} fait : il ${conjugate(v, 'ps', '3s').form}, ils ${conjugate(v, 'ps', '3p').form} (terminaisons en -${conjugate(v, 'ps', '3s').form.slice(-2, -1)}s, -${conjugate(v, 'ps', '3s').form.slice(-2)}…).`),
  pc: (v, c) => `Au passé composé : auxiliaire <b>${c.aux}</b> au présent (${c.af}) + participe passé (${participle(v)}).${c.aux === 'être' ? ' Avec être, le participe s\'accorde avec le sujet.' : ''}`,
  pqp: (v, c) => `Au plus-que-parfait : auxiliaire <b>${c.aux}</b> à l'imparfait (${c.af}) + participe passé (${participle(v)}).${c.aux === 'être' ? ' Avec être, le participe s\'accorde avec le sujet.' : ''}`,
};

function steps(A, tense, pers, c, sentHtml, { trans = false } = {}) {
  const v = bare(A.v.inf), g = group(v);
  const notes = [];
  if (A.inverted) notes.push('Le sujet est placé <b>après</b> le verbe.');
  if (A.gap.length) notes.push('Des mots séparent le sujet du verbe.');
  if (A.ecran.length) notes.push(`${q(A.ecran.map((k) => A.L[k].w.replace(/'/g, '’')).join(' '))} n'est pas le sujet (pronom écran).`);
  if (A.multi) notes.push('Plusieurs sujets = pluriel.');
  const origW = A.L[A.v.i].w.replace(/'/g, '’');
  const subj = `C'est ${q(esc(/^j'$/i.test(A.S) ? 'je (j’)' : A.S))}${A.isPronoun ? '' : ` → <span class="pro">${A.pro}</span>`}. ${notes.join(' ')}`;
  const inf = `${trans ? `${q(origW)} est le verbe <b>${esc(A.v.inf)}</b>. ` : ''}${esc(v)} : ${groupLabel(v)}.`;
  if (tense === 'fut') {
    // Même ordre que « Ma méthode » de la notion 16.
    return [
      `<b>Je cherche l'infinitif du verbe.</b> ${inf}`,
      `<b>Je repère le sujet.</b> ${subj}`,
      `<b>J'écris la terminaison qui convient.</b> ${RULE[tense](v, c)}`,
      `<b>Je vérifie</b> (j'entends le « r » du futur). ${sentHtml}`,
    ];
  }
  // Même ordre que « Ma méthode » des notions 09, 14 et 19.
  return [
    `<b>Je repère le moment de l'action.</b> La consigne demande ${tense === 'imp' ? 'l’imparfait' : 'le ' + TENSES[tense]} : ${SENSE[tense]}`,
    `<b>Je trouve le sujet et l'infinitif.</b> ${subj} ${inf}`,
    `<b>J'écris la terminaison qui convient.</b> ${RULE[tense](v, c)}`,
    `<b>Je vérifie.</b> ${sentHtml}`,
  ];
}
const SENSE = {
  pr: 'ce qui se passe maintenant.',
  imp: 'il décrit le décor ou une action passée qui dure ou se répète.',
  ps: 'il raconte une action passée brève qui fait avancer le récit.',
  pc: 'il exprime une action passée et terminée.',
  pqp: 'il exprime une action passée qui a eu lieu avant une autre action passée.',
  fut: 'une action qui se déroulera plus tard.',
};

function levelFor(A, tense, c) {
  const v = bare(A.v.inf), g = group(v);
  const hard = (g === 3 && !['être', 'avoir'].includes(v)) || A.inverted || A.ecran.length > 0 || A.multi || (COMPOUND.includes(tense) && c.aux === 'être' && (femOf(A) || A.v.pers.endsWith('p')));
  const mid = g === 2 || !['3s', '3p'].includes(A.v.pers) || A.gap.length > 0 || A.coordLater || (COMPOUND.includes(tense) && c.aux === 'être') || (tense === 'ps' && A.v.pers === '3p');
  return hard ? 3 : mid ? 2 : 1;
}

/** Fabrique la notion. cfg : { id, tenses, ctx (bool : exercices « quel temps convient ? »), identWith } */
export function makeTenseNotion(cfg) {
  const { id, tenses, ctx = false, ctxManualOnly = false, identWith = ['pr', 'imp', 'ps', 'fut', 'pc'] } = cfg;
  const TNAME = tenses.map((t) => TENSES[t]).join(' ou ');

  function conj(A, tense, { mode = 'conj', level = null, rng = Math.random } = {}) {
    const v = A.v, P = v.pers, fem = femOf(A);
    const c = conjugate(v.inf, tense, P, { fem, aux: v.auxv });
    if (!c.form) return null;
    const blank = (f) => `<span class="trou" aria-label="verbe à conjuguer"></span>${mode === 'trans' ? '' : ` <span class="inf">(${esc(v.inf)})</span>`}`;
    const shown = mode === 'trans' || mode === 'ctx' ? render(A, tense, { target: v, targetHtml: () => '', keepOthers: true }) : render(A, tense, { target: v, targetHtml: () => '' });
    const origW = v.aux && v.pp !== undefined ? `${A.L[v.i].w} ${A.L[v.pp].w}` : A.L[v.i].w;
    const qRepl = { ...shown.repl, [v.i]: mode === 'trans' ? `<span class="vb">${esc(origW)}</span>` : blank() };
    if (mode === 'trans' && v.aux && v.pp !== undefined) qRepl[v.pp] = '';
    if (mode === 'trans') delete qRepl[v.i - 1];
    const listQ = mode === 'trans' ? A.L : shown.L;
    const qHtml = renderToks(listQ, { repl: mode === 'trans' ? { [v.i]: qRepl[v.i], ...(v.pp !== undefined && v.aux ? { [v.pp]: '' } : {}) } : qRepl });
    const qPlain = renderToks(listQ, { repl: mode === 'trans' ? { [v.i]: `[${origW}]`, ...(v.pp !== undefined && v.aux ? { [v.pp]: '' } : {}) } : { ...Object.fromEntries(Object.entries(shown.plainRepl).filter(([, x]) => x !== null && x !== undefined)), [v.i]: `…… (${v.inf})` } }).replace(/<[^>]+>/g, '');
    const sol = render(A, tense, { target: v, targetHtml: (f) => `<span class="vbox">${esc(f)}</span>`, keepOthers: mode !== 'conj' });
    const sentHtml = `<span class="sentence-inline">${renderToks(sol.L, { repl: sol.repl, wrap: [[A.a, A.b, 'suj']] })}</span>`;
    const tr = traps(A, tense, P, c.form, c.accepted, mode === 'trans' ? { original: origW, origTense: v.tense } : {});
    const lvl = level ?? (mode === 'trans' || mode === 'ctx' ? 3 : levelFor(A, tense, c));
    const instr = mode === 'trans' ? `Récris le verbe en gras ${TENSE_ART[tense]}.`
      : mode === 'ctx' ? `Conjugue le verbe ${tenses.map((t) => TENSE_ART[t]).join(' ou ')} : choisis le temps qui convient.`
        : `Conjugue le verbe ${TENSE_ART[tense]}.`;
    const why = mode === 'ctx' ? (tense === 'imp' ? 'Ici, le verbe décrit le décor ou une action qui dure (ou qui se répète) : c\'est l\'imparfait.' : `Ici, le verbe raconte une action ponctuelle, souvent soudaine, qui fait avancer le récit : c'est ${tense === 'ps' ? 'le passé simple' : 'le passé composé'}.`) : '';
    const s = steps(A, tense, P, c, sentHtml, { trans: mode === 'trans' });
    if (why) s[0] = `<b>Je repère le moment de l'action.</b> ${why}`;
    return {
      notion: id, sid: A.s.id, src: sourceHtml(A.x.t, A.s), long: true,
      level: lvl, kind: 'input', key: `${id}|${mode}|${tense}|${A.s.id}|${v.i}`,
      instr, q: `<span class="phrase">${qHtml}</span>`, qPlain,
      answer: c.form, accepted: c.accepted, okWords: [], answerHtml: esc(c.form), inputHint: 'le verbe conjugué',
      traps: tr, solution: s, viz: [{ t: 'tense', inf: v.inf, tense, pers: P, fem }],
      hint: COMPOUND.includes(tense) ? `${TENSES[tense]} = auxiliaire (être ou avoir) + participe passé. Quel auxiliaire va avec « ${bare(v.inf)} » ?` : mode === 'ctx' ? 'Le verbe décrit-il le décor (imparfait) ou une action qui fait avancer l\'histoire ?' : `Trouve le sujet, puis pense aux terminaisons ${TENSE_ART[tense]}.`,
      fallback: `Vérifie le sujet, puis la terminaison ${TENSE_ART[tense]}.`,
    };
  }

  function ident(A, { level = null, rng = Math.random } = {}) {
    const v = A.v, T0 = v.tense;
    const same = (t) => !COMPOUND.includes(t) && !COMPOUND.includes(T0) && (conjugate(v.inf, t, v.pers).accepted || []).includes(A.L[v.i].w.toLowerCase());
    const pool = identWith.filter((t) => t !== T0 && !same(t));
    const opts = shuffle(rng, [T0, ...shuffle(rng, [...tenses.filter((t) => t !== T0 && !same(t)), ...pool.filter((t) => !tenses.includes(t))]).slice(0, 3)]);
    const uniq = [...new Set(opts)].slice(0, 4);
    if (!uniq.includes(T0)) uniq[0] = T0;
    const w = A.L[v.i].w.replace(/'/g, '’');
    const full = v.aux ? `${w} ${A.L.find((t, k) => k > v.i && t.tag === 'PPA')?.w || ''}`.trim() : w;
    const clue = {
      pr: 'ce qui se passe maintenant : terminaisons du présent.',
      imp: 'terminaison -ais, -ait, -aient (radical de « nous » + -ais…) : c\'est l\'imparfait.',
      ps: 'terminaisons -a, -èrent, -it, -irent, -ut, -urent : c\'est le passé simple, le temps du récit.',
      fut: 'le -r- avant la terminaison (-rai, -ra, -ront) : c\'est le futur.',
      pc: 'deux mots : l\'auxiliaire au présent + le participe passé : c\'est le passé composé.',
      pqp: 'deux mots : l\'auxiliaire à l\'imparfait + le participe passé : c\'est le plus-que-parfait.',
    }[T0];
    return {
      notion: id, sid: A.s.id, src: sourceHtml(A.x.t, A.s), long: true,
      level: level ?? (T0 === 'ps' || COMPOUND.includes(T0) ? 2 : 1), kind: 'choice', key: `${id}|ident|${A.s.id}|${v.i}`,
      instr: `À quel temps est conjugué le verbe en gras ?`,
      q: `<span class="phrase">${renderToks(A.L, { cls: Object.fromEntries([[v.i, 'vb'], ...(v.aux ? A.L.map((t, k) => (k > v.i && t.tag === 'PPA' ? [k, 'vb'] : null)).filter(Boolean).slice(0, 1) : [])]) })}</span>`,
      qPlain: `Temps de « ${full} » : ${plain(A.L)}`,
      choices: uniq.map((t) => TENSES[t]), correct: [uniq.indexOf(T0)], choiceMsgs: uniq.map((t) => (t === T0 ? null : `${q(full)} : ${clue}`)),
      answer: TENSES[T0], answerHtml: TENSES[T0],
      solution: [
        `<b>Je repère le verbe :</b> ${q(full)} (${esc(v.inf)}).`,
        `<b>Je regarde sa forme :</b> ${clue}`,
        T0 === 'pr' ? `<b>Je change de temps pour comparer :</b> à l'imparfait, on dirait ${q(conjugate(v.inf, 'imp', v.pers).form)} ; ici, c'est bien le présent.` : `<b>Je change de temps pour comparer :</b> au présent, on dirait ${q(conjugate(v.inf, 'pr', v.pers).form)}.`,
        `<b>Réponse :</b> ${TENSES[T0]}.`,
      ],
      viz: [{ t: 'tense', inf: v.inf, tense: T0, pers: v.pers, fem: femOf(A) }],
      hint: 'Regarde la terminaison du verbe, et s\'il est en un ou deux mots.',
      fallback: 'Regarde la terminaison du verbe, et s\'il est en un ou deux mots.',
    };
  }

  let BANK = null;
  function bank() {
    if (BANK) return BANK;
    const B = { 1: {}, 2: {}, 3: {} };
    const push = (lvl, kind, item) => { (B[lvl][kind] ??= []).push(item); };
    for (const x of SENTENCES) for (const v of x.s.verbs) {
      if (v.x || v.rel || v.g < 0 || !USABLE.includes(v.tense)) continue;
      const A = analyse(x, v);
      if (v.aux) A.v = v; // verbe composé du texte
      for (const T of tenses) {
        if (T !== v.tense && x.s.verbs.some((w) => w.tense !== T) && timeClash(x.s, T)) continue;
        if (COMPOUND.includes(T) && !COMPOUND.includes(v.tense) && bare(v.inf) === 'être') continue; // « ont été très anciennes » : à éviter
        // Les autres verbes de la phrase : au même temps, ou au présent hors dialogue (ils sont alors transposés).
        const dialog = /^[–—-]|«/.test(x.s.text.trim());
        const others = x.s.verbs.filter((w) => w !== v && !w.x && w.tense !== 'imper' && w.g >= 0);
        const okConj = others.every((w) => w.tense === T || (w.tense === 'pr' && !dialog));
        const okTrans = others.every((w) => w.tense === T);
        if (COMPOUND.includes(T) && (hasNegation(A) || hasCodPronoun(A) || A.L[v.i + 1]?.w === '-')) continue;
        const ex = conj(A, T);
        if (!ex) continue;
        if (okConj) push(ex.level, 'conj', { A, T, mode: 'conj' });
        if (v.tense !== T && okTrans) push(3, 'trans', { A, T, mode: 'trans' });
      }
      if (identWith.includes(v.tense) && (tenses.includes(v.tense) || v.tense === 'pr')) push(ident(A).level, 'ident', { A, mode: 'ident' });
      if (ctx && tenses.includes(v.tense) && (!ctxManualOnly || x.t.kind === 'manuel') && ctxCue(x.s, v.tense)) push(3, 'ctx', { A, T: v.tense, mode: 'ctx' });
    }
    BANK = B;
    return B;
  }
  const W = { 1: { conj: 5, ident: 3 }, 2: { conj: 5, ident: 2 }, 3: { conj: 3, trans: 3, ctx: 3, ident: 1 } };
  const make = (it, level, rng) => (it.mode === 'ident' ? ident(it.A, { level, rng }) : conj(it.A, it.T, { mode: it.mode, level, rng }));
  function random(level, rng = Math.random) {
    const B = bank()[level];
    const kinds = Object.entries(W[level]).filter(([k]) => B[k]?.length);
    const total = kinds.reduce((a, [, w]) => a + w, 0);
    let r = rng() * total, kind = kinds[0][0];
    for (const [k, w] of kinds) { if ((r -= w) < 0) { kind = k; break; } }
    return make(pick(rng, B[kind]), level, rng);
  }
  function model() {
    const B = bank();
    const pool = [...(B[2].conj || []), ...(B[1].conj || []), ...(B[3].conj || [])];
    const T0 = cfg.modelTense || tenses[0];
    const ok = (i) => i.A.x.t.kind === 'manuel' && group(i.A.v.inf) === 1 && i.T === T0 && /^3[sp]$/.test(i.A.v.pers);
    // Plus-que-parfait : un exemple où l'antériorité se voit (« quand », « déjà », « avant »…).
    const it = (T0 === 'pqp' && pool.find((i) => ok(i) && i.A.v.tense === 'pqp' && /\b(quand|lorsque|déjà|avant)\b/i.test(i.A.s.text))) || pool.find(ok) || pool[0];
    return conj(it.A, it.T, { mode: 'conj', level: 2 });
  }
  function all() {
    const out = [];
    for (const lvl of [1, 2, 3]) for (const items of Object.values(bank()[lvl])) for (const it of items) out.push(make(it, lvl, Math.random));
    return out;
  }
  return { id, random, model, all, bank };
}
