// 01 — Je conjugue les verbes au présent (et j'accorde le verbe avec son sujet).
// Les exercices sont fabriqués à partir des phrases annotées du corpus (content/corpus.js).
// Procédure (slides) : 1. sujet et pronom → 2. groupe et radical → 3. bonne forme → 4. je conjugue et je vérifie.
import { SENTENCES, toks, renderToks, plain, between, sourceHtml, NEG, invRepl, timeClash } from '../textes.js';
import { conjugate, present, presentAccepted, imparfait, participle1, group, groupLabel, split, bare, PERS, PRONOUN } from '../conj.js';
import { shuffle, pick, q, cap, esc, norm } from '../lib.js';

export const id = '01';
const TENSE_NAME = { imp: "l'imparfait", ps: 'au passé simple', fut: 'au futur', pc: 'au passé composé', pqp: 'au plus-que-parfait', subj: 'au subjonctif' };
const atTense = (t) => (t === 'imp' ? "à l'imparfait" : TENSE_NAME[t] || 'à un autre temps');
const LOWER_FIRST = /^(le|la|les|l'|un|une|des|du|ce|cet|cette|ces|son|sa|ses|mon|ma|mes|ton|ta|tes|notre|nos|votre|vos|leur|leurs|il|ils|elle|elles|on|je|j'|tu|nous|vous|deux|trois|quatre|dix|tous|toutes|chaque|tout)$/i;
const STRESSED = { je: 'moi', "j'": 'moi', tu: 'toi', il: 'lui', elle: 'elle', nous: 'nous', vous: 'vous', ils: 'eux', elles: 'elles' };
const ENDINGS = { 1: ['e', 'es', 'e', 'ons', 'ez', 'ent'], 2: ['is', 'is', 'it', 'issons', 'issez', 'issent'] };
const pidx = (p) => PERS.indexOf(p);

// ───────────────────────── Analyse d'un couple (phrase, verbe) ─────────────────────────
function analyse(x, v) {
  const s = x.s, L = toks(s);
  const [a, b, fem] = s.groups[v.g];
  const subj = L.slice(a, b + 1);
  const words = subj.filter((t) => t.word);
  let S = plain(subj).replace(/^[,\s]+|[,\s]+$/g, '');
  if (a === 0 || /^[–«"]/.test(L[a - 1]?.w || '')) { if (LOWER_FIRST.test(words[0].w)) S = S.charAt(0).toLowerCase() + S.slice(1); }
  const single = words.length === 1 ? words[0].w.toLowerCase() : null;
  const pro = single && PRONOUN_SET.has(single) ? (single === "j'" ? 'je' : single)
    : v.pers === '3s' ? (fem ? 'elle' : 'il') : v.pers === '3p' ? (fem ? 'elles' : 'ils') : PRONOUN[v.pers];
  const bt = between(L, s, v);
  const sameSubj = s.verbs.filter((w) => w.g === v.g && !w.x);
  return {
    x, s, v, L, a, b, S, pro, isPronoun: !!(single && PRONOUN_SET.has(single)),
    multi: subj.some((t) => t.w === ',' || t.w.toLowerCase() === 'et') && words.length > 1,
    inverted: bt.inverted, ecran: bt.ecran, gap: bt.gap.filter((k) => L[k].word),
    coordLater: sameSubj.length > 1 && sameSubj[0] !== v,
    nWords: words.length,
    g: group(v.inf),
  };
}
const CLITIC = new Set(['ne', "n'", 'se', "s'", 'me', "m'", 'te', "t'", 'nous', 'vous', 'le', 'la', "l'", 'les', 'lui', 'leur', 'y', 'en']);
const DETS = /^(le|la|les|l'|un|une|des|son|sa|ses|mon|ma|mes|ton|ta|tes|leur|leurs|notre|nos|votre|vos|ce|cet|cette|ces)$/i;
const PRONOUN_SET = new Set(['je', "j'", 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles']);

/** Forme « naïve » (sans changement d'orthographe du radical) : sert à repérer les pièges d'accent, de ç, de -ge. */
function naive(inf, pers) {
  const v = bare(inf), g = group(v);
  if (g === 1) return v.slice(0, -2) + ENDINGS[1][pidx(pers)];
  if (g === 3 && !['être', 'avoir', 'aller', 'faire', 'dire'].includes(v)) return v.replace(/(re|ir|oir)$/, '') + ['s', 's', 't', 'ons', 'ez', 'ent'][pidx(pers)];
  return null;
}
function spellNote(inf, pers, ans) {
  const v = bare(inf);
  if (group(v) !== 1) return '';
  const nv = naive(v, pers);
  if (!nv || nv === ans) return '';
  if (ans.includes('ç')) return `Devant -ons, le c prend une cédille pour garder le son [s] : nous ${present(v, '1p')}.`;
  if (/geons$/.test(ans)) return `Devant -ons, je garde le e pour garder le son [ʒ] : nous ${present(v, '1p')}.`;
  if (/è/.test(ans)) return `Attention à l'accent : devant une terminaison muette, ${v} s'écrit avec <b>è</b> (${/^[aeiouyéèêh]/.test(present(v, '1s')) ? 'j\'' : 'je '}${present(v, '1s')}, nous ${present(v, '1p')}).`;
  if (/[oua]i(e|es|ent)$/.test(ans)) return `Les verbes en -${v.slice(-4)} changent le y en i devant un e muet : il ${present(v, '3s')}, nous ${present(v, '1p')}.`;
  return `Ce verbe double sa consonne devant un e muet : il ${present(v, '3s')}, nous ${present(v, '1p')}.`;
}
const levelOf = (A, ans) => {
  const hard = (A.g === 3 && !['être', 'avoir'].includes(bare(A.v.inf))) || A.inverted || A.ecran.length > 0 || A.multi;
  const mid = A.g === 2 || !!spellNote(A.v.inf, A.v.pers, ans) || !['3s', '3p'].includes(A.v.pers) || A.gap.length > 0 || A.coordLater || A.nWords >= 4;
  return hard ? 3 : mid ? 2 : 1;
};

// ───────────────────────── Rendu des phrases ─────────────────────────
const blankHtml = (inf) => `<span class="trou" aria-label="verbe à conjuguer"></span>${inf ? ` <span class="inf">(${esc(inf)})</span>` : ''}`;

/** Remplace les autres verbes par leur forme au présent (phrase « transposée »). */
function presentRepl(A, except) {
  const repl = {};
  for (const w of A.s.verbs) {
    if (w === except || w.x || !w.pres || w.pres === A.L[w.i].w.toLowerCase()) continue;
    const orig = A.L[w.i].w;
    let f = w.pres;
    if (w.aux) {
      // temps composé : on garde le participe ; le plus-que-parfait devient passé composé (auxiliaire au présent)
      if (w.tense !== 'pqp') continue;
      f = present(conjugate(w.inf, 'pc', w.pers, { aux: w.auxv }).aux, w.pers);
    }
    if (/^j'$/i.test(A.L[w.i - 1]?.w || '') && !/^[aeiouyéèêh]/i.test(f)) continue; // « j' » + consonne : on garde la forme du texte
    repl[w.i] = esc(orig[0] === orig[0].toUpperCase() ? cap(f) : f);
    Object.assign(repl, invRepl(A.L, w.i, f));
  }
  return repl;
}

/** Version de la phrase avec un nouveau sujet (pronom) : retourne la nouvelle liste et l'indice du verbe. */
function withPronoun(A, pers) {
  const { L, a, b, v } = A;
  const start = a === 0 || /^[–«"]$/.test(L[a - 1].w);
  let p = PRONOUN[pers];
  const after = L[b + 1];
  const nl = [...L.slice(0, a), { w: start ? cap(p) : p, sp: L[a].sp, word: true }, ...L.slice(b + 1).map((t) => ({ ...t }))];
  const vi = v.i - (b - a);
  // je → j' devant une voyelle (la forme du verbe compte : j'élève, mais je ne…)
  const nextWord = after === L[v.i] ? present(v.inf, pers) : after?.w;
  if (p === 'je' && /^[aeiouyéèêàâîïôûh]/i.test(nextWord || '')) { nl[a].w = start ? "J'" : "j'"; nl[a + 1].sp = false; }
  return { nl, vi };
}

// ───────────────────────── Pièges (formes fausses fréquentes) ─────────────────────────
function trapsFor(A, pers, ans, { original = null, tense = null } = {}) {
  const inf = A.v.inf, v = bare(inf), out = [], seen = new Set(presentAccepted(inf, pers).map(norm));
  const add = (f, msg) => { if (!f) return; const k = norm(f); if (seen.has(k)) return; seen.add(k); out.push({ f, msg }); };
  const S = A.S, pro = pers === A.v.pers ? A.pro : PRONOUN[pers];
  const ecranW = A.ecran.map((k) => A.L[k].w.replace(/'/g, '’'));
  const ecranNote = ecranW.length ? `${q(ecranW.join(' '))} n'est pas le sujet : c'est un pronom complément placé devant le verbe (un pronom écran). ` : '';
  const invNote = A.inverted ? 'Ici, le sujet est placé après le verbe. ' : '';
  if (original && original.toLowerCase() !== ans) add(original.toLowerCase(), `Tu as recopié le verbe du texte, qui est ${atTense(tense)}. Écris-le au présent.`);
  // Erreurs d'accord : le singulier / pluriel d'abord, puis les autres personnes
  const order = pers === '3s' ? ['3p', '2s', '1s', '1p', '2p'] : pers === '3p' ? ['3s', '2s', '1p', '2p', '1s'] : PERS.filter((p) => p !== pers);
  for (const Q of order) {
    const f = present(inf, Q);
    let msg;
    if (pers === '3s' && Q === '3p') msg = `${invNote}${ecranNote}Le sujet ${q(S)} est au singulier : il se remplace par ${q(pro)}. La terminaison -nt, c'est pour ils / elles.`;
    else if (pers === '3p' && Q === '3s') msg = A.multi && pers === A.v.pers ? `Il y a plusieurs sujets : ${q(S)}. Ensemble, ils font l'action : le verbe se met au pluriel (${pro}).` : `${invNote}${ecranNote}Le sujet ${q(S)} est au pluriel : il se remplace par ${q(pro)}. Il faut la terminaison du pluriel.`;
    else msg = pers !== A.v.pers || A.isPronoun ? `${invNote}Cette forme va avec ${q(PRONOUN[Q])}. Ici, le sujet est ${q(pro)}.` : `${invNote}Cette forme va avec ${q(PRONOUN[Q])}. Ici, le sujet ${q(S)} se remplace par ${q(pro)}.`;
    add(f, msg);
  }
  add(v, `Tu as écrit l'infinitif (${v}). Il faut conjuguer le verbe avec son sujet ${q(pers === A.v.pers ? S : pro)}.`);
  const pp = participle1(v);
  if (pp) add(pp, `${q(pp)} se termine par -é : c'est un participe passé (comme dans « il a ${pp} »), pas le présent.`);
  if (group(v) === 2) add(v.slice(0, -1), `${q(v.slice(0, -1))} est un participe passé. Au présent, avec ${q(pro)}, la terminaison est -${ENDINGS[2][pidx(pers)]}.`);
  const nv = naive(v, pers);
  if (nv) add(nv, group(v) === 1 ? spellNote(v, pers, ans) : `Les verbes du 3e groupe ont des formes à connaître : le radical change (${v} → ${pro} ${ans}).`);
  add(imparfait(v, pers), `C'est l'imparfait (un temps du passé). La consigne demande le présent : ce qui se passe maintenant.`);
  return out;
}

// ───────────────────────── Solution (procédure en 4 étapes) ─────────────────────────
function colored(form, inf, pers) {
  const [r, t] = split(form, inf, pers);
  return `${r ? `<span class="rad">${esc(r)}</span>` : ''}<span class="ter">${esc(t)}</span>`;
}
function solutionConj(A, pers, ans, { trans = false, sub = false, sentHtml }) {
  const inf = A.v.inf, v = bare(inf), g = group(v);
  const pro = sub ? PRONOUN[pers] : A.pro;
  const ecranW = A.ecran.map((k) => A.L[k].w.replace(/'/g, '’'));
  const notes = [];
  if (!sub) {
    if (A.inverted) notes.push('Le sujet est placé <b>après</b> le verbe.');
    if (A.gap.length) notes.push('Le sujet est éloigné du verbe : des mots les séparent.');
    if (ecranW.length) notes.push(`${q(ecranW.join(' '))} n'est pas le sujet : c'est un pronom écran.`);
    if (A.multi) notes.push('Il y a plusieurs sujets : ensemble, ils valent un pluriel.');
    if (A.coordLater) notes.push('Ce sujet commande plusieurs verbes.');
  }
  const s1 = sub
    ? `<b>Je trouve le sujet et le pronom.</b> Le nouveau sujet est le pronom <span class="pro">${pro}</span>.`
    : `<b>Je trouve le sujet et le pronom.</b> Qui fait l'action ? C'est ${q(esc(/^j'$/i.test(A.S) ? 'je (j’)' : A.S))}${A.isPronoun ? '' : ` → <span class="pro">${pro}</span>`}. ${notes.join(' ')}`;
  const ends = ENDINGS[g];
  const rad = ends ? present(v, '1p').replace(new RegExp(`${ends[3]}$`), '') : '';
  const origW = A.L[A.v.i].w.replace(/'/g, '’');
  const s2 = `<b>Je repère le groupe et le radical.</b> ${trans ? `${q(origW)} est le verbe <b>${esc(inf)}</b> ${atTense(A.v.tense)}. ` : ''}`
    + (g === 1 ? `${esc(v)} se termine par -er : <b>1er groupe</b>. Radical : <span class="rad">${esc(rad)}</span>. ${spellNote(v, pers, ans)}`
      : g === 2 ? `${esc(v)} se termine par -ir et fait « nous ${present(v, '1p')} » : <b>2e groupe</b>. Radical : <span class="rad">${esc(rad)}</span>.`
        : `${esc(v)} est un verbe du <b>3e groupe</b> : ses formes sont à connaître (voir le tableau).`);
  const s3 = `<b>Je choisis la bonne forme.</b> Avec <span class="pro">${pro}</span>, ${ends ? `la terminaison est <span class="ter">-${ends[pidx(pers)]}</span>` : `le verbe s'écrit <b>${esc(ans)}</b>`} : ${pro === 'je' && /^[aeiouyéèh]/.test(ans) ? 'j’' : pro + ' '}${colored(ans, inf, pers)}.`;
  const s4 = `<b>Je conjugue et je vérifie.</b> ${sentHtml}${A.coordLater ? ' Un sujet peut commander plusieurs verbes.' : ''} Je vérifie la forme entière, pas seulement la terminaison.`;
  return [s1, s2, s3, s4];
}

// ───────────────────────── Fabrication des exercices ─────────────────────────
function base(A, extra) {
  return {
    notion: '01', sid: A.s.id, src: sourceHtml(A.x.t, A.s), long: true, viz: [], ...extra,
  };
}

/** Conjuguer un verbe au présent : mode 'input' | 'choice' | 'sub' (nouveau sujet) | 'trans' (verbe en gras du texte). */
export function buildConj(A, { mode = 'input', pers = null, level = null, rng = Math.random } = {}) {
  const v = A.v, inf = v.inf;
  const P = mode === 'sub' ? pers : v.pers;
  const ans = mode === 'sub' ? present(inf, P) : v.pres;
  const accepted = presentAccepted(inf, P);
  let list = A.L, vi = v.i, repl = mode === 'trans' ? {} : presentRepl(A, v);
  if (mode === 'sub') ({ nl: list, vi } = withPronoun(A, P));
  const inv = mode === 'sub' ? {} : invRepl(A.L, v.i, ans);
  if (mode !== 'trans') Object.assign(repl, inv);
  if (mode === 'sub') { const shift = A.b - A.a; repl = Object.fromEntries(Object.entries(repl).map(([k, h]) => [Number(k) > A.b ? Number(k) - shift : Number(k), h])); }
  const qRepl = { ...repl, [vi]: mode === 'trans' ? `<span class="vb">${esc(A.L[v.i].w)}</span>` : blankHtml(inf) };
  const qHtml = renderToks(list, { repl: qRepl });
  const qPlain = renderToks(list, { repl: { ...repl, [vi]: mode === 'trans' ? `[${A.L[v.i].w}]` : `…… (${inf})` } }).replace(/<[^>]+>/g, '');
  // phrase corrigée : sujet souligné, verbe en couleur
  const sa = mode === 'sub' ? A.a : A.a, sb = mode === 'sub' ? A.a : A.b;
  const capAns = A.L[v.i].w[0] !== A.L[v.i].w[0].toLowerCase() ? cap(ans) : ans;
  const solRepl = { ...repl, ...inv, [vi]: `<span class="vbox">${colored(capAns, inf, P)}</span>` };
  const sentHtml = `<span class="sentence-inline">${renderToks(list, { repl: solRepl, wrap: [[sa, sb, 'suj']] })}</span>`;
  const traps = trapsFor(A, P, ans, mode === 'trans' ? { original: A.L[v.i].w, tense: v.tense } : {});
  // Mots déjà écrits devant le trou (s', n', les…, ou le pronom sujet) : l'élève peut les recopier dans sa réponse.
  const okWords = [];
  let k = vi - 1;
  while (k >= 0 && list[k].word && CLITIC.has(list[k].w.toLowerCase())) okWords.push(norm(list[k].w)), k--;
  if (k >= 0 && list[k].word && PRONOUN_SET.has(list[k].w.toLowerCase())) okWords.push(norm(list[k].w));
  const lvl = level ?? (mode === 'trans' ? 3 : levelOf(A, ans));
  const ex = base(A, {
    level: lvl, kind: mode === 'choice' ? 'choice' : 'input',
    key: `01|${mode}|${A.s.id}|${v.i}|${P}`,
    instr: mode === 'trans' ? 'Écris le verbe en gras au présent.' : mode === 'sub' ? `Le sujet a changé : conjugue le verbe au présent avec ${q(PRONOUN[P])}.` : mode === 'choice' ? 'Choisis la bonne forme du verbe au présent.' : 'Conjugue le verbe au présent.',
    q: `<span class="phrase">${qHtml}</span>`, qPlain,
    answer: ans, accepted, okWords, answerHtml: esc(ans), inputHint: 'le verbe conjugué',
    traps,
    solution: solutionConj(A, P, ans, { trans: mode === 'trans', sub: mode === 'sub', sentHtml }),
    viz: [{ t: 'conj', inf, pers: P }],
    hint: A.ecran.length && mode !== 'sub' ? 'Attention au petit mot juste devant le verbe : ce n\'est pas toujours le sujet !'
      : A.inverted ? 'Le sujet n\'est pas toujours devant le verbe : pose la question « Qui est-ce qui… ? ».'
        : mode === 'trans' ? 'Retrouve d\'abord l\'infinitif du verbe en gras, puis cherche son sujet.'
          : 'Qui fait l\'action ? Remplace le sujet par un pronom (il, elle, ils…), puis choisis la terminaison.',
    fallback: 'Vérifie les deux étapes : le sujet (qui fait l\'action ?) et le groupe du verbe.',
  });
  if (mode === 'choice') {
    const first = traps[0];
    const others = shuffle(rng, traps.slice(1)).slice(0, 2);
    const opts = shuffle(rng, [{ f: ans, msg: null }, first, ...others].filter(Boolean));
    ex.choices = opts.map((o) => esc(o.f));
    ex.correct = [opts.findIndex((o) => o.f === ans)];
    ex.choiceMsgs = opts.map((o) => o.msg);
  }
  return ex;
}

/** Cliquer sur le sujet d'un verbe. */
export function buildSubject(A, level = null) {
  const v = A.v, L = A.L;
  const vw = L[v.i].w.replace(/'/g, '’');
  // Pour la question « Qui est-ce qui… ? », le verbe est au singulier et garde son pronom réfléchi (se, s').
  const pron = /^(se |s')/.test(v.inf);
  const reflTxt = pron && /^(se|s'|me|m'|te|t'|nous|vous)$/i.test(L[v.i - 1]?.w || '') ? L[v.i - 1].w.toLowerCase().replace(/'/g, '’') : '';
  let f3 = L[v.i].w.toLowerCase();
  try { const c = conjugate(bare(v.inf), v.tense, '3s'); if (c?.form) f3 = c.form; } catch { /* forme du texte */ }
  const qv = `${pron ? (/^[aeiouyéèêh]/.test(f3) ? 's’' : 'se ') : ''}${f3}`;
  const cv = `${reflTxt ? (reflTxt.endsWith('’') ? reflTxt : reflTxt + ' ') : ''}${L[v.i].w.toLowerCase().replace(/'/g, '’')}`;
  const correct = [];
  for (let k = A.a; k <= A.b; k++) if (L[k].word) correct.push(k);
  const sentHtml = renderToks(L, { cls: { [v.i]: 'vbox' }, wrap: [[A.a, A.b, 'suj']] });
  const plural = A.v.pers === '3p' || A.v.pers === '1p' || A.v.pers === '2p';
  const subjWords = correct.map((k) => L[k].w.toLowerCase());
  const stressed = subjWords.length === 1 ? STRESSED[subjWords[0]] : null;
  const cest = `${plural && !stressed ? 'Ce sont' : 'C\'est'} ${stressed || A.S} qui ${cv}.`;
  const lvl = level ?? (A.inverted || A.multi || A.gap.length ? 3 : A.ecran.length || A.nWords >= 4 || A.coordLater ? 2 : 1);
  // Apposition (« Lu, le fils aîné de Li, se met… ») : l'inclure dans le sujet est accepté.
  const optional = L[A.b + 1]?.w === ',' && A.gap.length && DETS.test(L[A.gap[0]].w) ? A.gap.filter((j) => L[j].word) : [];
  return base(A, {
    level: lvl, kind: 'pick', key: `01|sujet|${A.s.id}|${v.i}`,
    instr: `Clique sur le sujet du verbe ${q(vw)}.`,
    q: `<span class="phrase">${renderToks(L, { cls: { [v.i]: 'vb' } })}</span>`,
    qPlain: `Sujet de « ${vw} » : ${plain(L)}`,
    pick: { mode: 'sujet', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [v.i], correct, optional, verb: v.i, ecran: A.ecran },
    answer: correct.join(','), answerHtml: esc(A.S),
    solution: [
      `<b>Je repère le verbe conjugué :</b> ${q(vw)}.`,
      `<b>Je pose la question</b> « Qui est-ce qui ${qv} ? » → ${q(esc(A.S))}.${A.inverted ? ' Ici, le sujet est placé <b>après</b> le verbe.' : ''}${A.gap.length ? ' Des mots séparent le sujet du verbe.' : ''}`,
      `<b>Je vérifie avec « C'est… qui » :</b> <i>${esc(cest)}</i>${A.ecran.length ? ` ${q(A.ecran.map((k) => L[k].w.replace(/'/g, '’')).join(' '))} est un pronom écran, pas le sujet.` : ''}`,
      `<b>Je remplace le sujet par un pronom :</b> ${A.isPronoun ? `c'est déjà un pronom (${A.pro}).` : `${q(esc(A.S))} → <span class="pro">${A.pro}</span>.`} Le sujet, c'est tout le groupe.`,
    ],
    viz: [{ t: 'phrase', html: sentHtml, caption: 'Le sujet est souligné, le verbe est encadré.' }],
    hint: `Pose la question « Qui est-ce qui ${qv} ? ».`,
    fallback: `Pose la question « Qui est-ce qui ${qv} ? » : la réponse est le sujet.`,
  });
}

/** Cliquer sur tous les verbes conjugués d'une phrase. */
export function buildVerbs(x, level = null) {
  const s = x.s, L = toks(s);
  const vs = s.verbs;
  const correct = vs.map((v) => v.i).sort((a, b) => a - b);
  // Temps composé ou être + participe (« est arrivé », « était perché ») : le participe peut être cliqué avec le verbe.
  const optional = [...new Set([...vs.filter((v) => v.aux || v.inf === 'être').map((v) => v.i + 1)
    .filter((j) => L[j]?.word && /(é|ée|és|ées|i|ie|is|ies|u|ue|us|ues)$/.test(L[j].w)), ...L.map((t, j) => (t.tag === 'PPA' ? j : -1)).filter((j) => j >= 0)])].filter((j) => !correct.includes(j));
  const past = vs.some((v) => ['imp', 'ps', 'pqp', 'pc'].includes(v.tense));
  const changed = {};
  for (const v of vs) {
    const f = v.x || v.aux || v.tense === 'imper' ? null : past ? (v.tense !== 'pr' ? v.pres : null) : imparfait(v.inf, v.pers);
    if (!f) continue;
    const prev = L[v.i - 1]?.w || '', V = /^[aeiouyéèêh]/i.test(f);
    if (/^je$/i.test(prev) && V) { changed[v.i - 1] = ''; changed[v.i] = `${prev[0] === 'J' ? 'J' : 'j'}’<span class="vbox">${esc(f)}</span>`; }
    else if (/^j'$/i.test(prev) && !V) { changed[v.i - 1] = ''; changed[v.i] = `${v.i > 1 ? ' ' : ''}${prev[0] === 'J' ? 'Je' : 'je'} <span class="vbox">${esc(f)}</span>`; }
    else changed[v.i] = `<span class="vbox">${esc(f)}</span>`;
  }
  const n = vs.length;
  const lvl = level ?? (n === 1 ? 1 : n === 2 ? 2 : 3);
  const names = vs.map((v) => q(L[v.i].w.replace(/'/g, '’')));
  const subjects = vs.filter((v) => v.g >= 0).map((v) => { const [a, b] = s.groups[v.g]; return `${L[v.i].w.replace(/'/g, '’')} ← ${plain(L.slice(a, b + 1)).replace(/^[,\s]+|[,\s]+$/g, '')}`; });
  return {
    notion: '01', sid: s.id, src: sourceHtml(x.t, s), long: true,
    level: lvl, kind: 'pick', key: `01|verbes|${s.id}`,
    instr: n === 1 ? 'Clique sur le verbe conjugué.' : lvl < 3 ? `Clique sur les ${n} verbes conjugués.` : 'Clique sur tous les verbes conjugués.',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Verbes conjugués : ${plain(L)}`,
    pick: { mode: 'verbe', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct, optional, verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: names.join(', '),
    solution: [
      `<b>Je change le temps de la phrase</b> (${past ? 'maintenant' : 'hier'}…) : les mots qui changent sont les verbes conjugués.<br><span class="sentence-inline">${renderToks(L, { repl: changed })}</span>`,
      `<b>Les verbes conjugués sont :</b> ${names.join(', ')}.`,
      `<b>Chaque verbe a un sujet :</b> ${subjects.map(esc).join(' ; ')}.`,
      `<b>Je vérifie :</b> je peux encadrer le verbe conjugué avec « ne… pas ». Les infinitifs (en -er, -ir, -re) ne changent pas avec le temps.`,
    ],
    viz: [{ t: 'phrase', html: renderToks(L, { cls: Object.fromEntries(correct.map((k) => [k, 'vbox'])), wrap: s.groups.map(([a, b]) => [a, b, 'suj']) }), caption: 'Verbes conjugués encadrés, sujets soulignés.' }],
    hint: 'Change le temps de la phrase (hier… demain…) : les mots qui changent sont les verbes conjugués.',
    fallback: 'Change le temps de la phrase : seuls les verbes conjugués changent.',
  };
}

// ───────────────────────── Banque d'exercices (calculée une fois) ─────────────────────────
let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = { 1: {}, 2: {}, 3: {} };
  const push = (lvl, kind, item) => { (B[lvl][kind] ??= []).push(item); };
  for (const x of SENTENCES) {
    const vs = x.s.verbs;
    if (vs.length) push(buildVerbs(x).level, 'verbe', { x, kind: 'verbe' });
    for (const v of vs) {
      if (v.x || v.aux || v.rel || !v.pres || v.g < 0 || !['pr', 'imp', 'ps', 'fut', 'pqp', 'pc'].includes(v.tense)) continue;
      if (x.s.verbs.some((w) => w.tense !== 'pr') && timeClash(x.s, 'pr')) { const A0 = analyse(x, v); push(buildSubject(A0).level, 'sujet', { A: A0, kind: 'sujet' }); continue; }
      const A = analyse(x, v);
      const lc = levelOf(A, v.pres);
      push(lc, 'conj', { A, kind: 'conj' });
      push(Math.max(1, lc - 1), 'choix', { A, kind: 'choix' });
      if (v.tense !== 'pr') push(3, 'trans', { A, kind: 'trans' });
      if (v.sub) push(A.g === 3 && !['être', 'avoir'].includes(bare(v.inf)) ? 3 : 2, 'sub', { A, kind: 'sub' });
      const sl = buildSubject(A).level;
      push(sl, 'sujet', { A, kind: 'sujet' });
    }
  }
  BANK = B;
  return B;
}
const WEIGHTS = {
  1: { conj: 3, choix: 3, sujet: 2, verbe: 2 },
  2: { conj: 4, choix: 1, sub: 3, sujet: 2, verbe: 1 },
  3: { conj: 3, trans: 4, sub: 1, sujet: 2, verbe: 1 },
};
function make(item, level, rng) {
  if (item.kind === 'verbe') return buildVerbs(item.x, level);
  if (item.kind === 'sujet') return buildSubject(item.A, level);
  if (item.kind === 'trans') return buildConj(item.A, { mode: 'trans', level, rng });
  if (item.kind === 'choix') return buildConj(item.A, { mode: 'choice', level, rng });
  if (item.kind === 'sub') {
    const orig = item.A.v.pers;
    const pool = ['1s', '2s', '1p', '2p', '1p', '2p', orig === '3s' ? '3p' : '3s'].filter((p) => p !== orig);
    return buildConj(item.A, { mode: 'sub', pers: pick(rng, pool), level, rng });
  }
  return buildConj(item.A, { mode: 'input', level, rng });
}

export function random(level, rng = Math.random) {
  const B = bank()[level];
  const kinds = Object.entries(WEIGHTS[level]).filter(([k]) => B[k]?.length);
  const total = kinds.reduce((a, [, w]) => a + w, 0);
  let r = rng() * total, kind = kinds[0][0];
  for (const [k, w] of kinds) { if ((r -= w) < 0) { kind = k; break; } }
  return make(pick(rng, B[kind]), level, rng);
}

/** Exemple guidé : « Dix soleils, les dix fils de l'Empereur céleste et de l'Impératrice, (habiter) là. » */
export function model() {
  const x = SENTENCES.find((y) => y.s.id === 'dix-soleils-1#1') || SENTENCES.find((y) => y.s.verbs.some((v) => !v.x && !v.rel && !v.aux));
  const v = x.s.verbs.find((w) => !w.x && !w.rel && !w.aux);
  return buildConj(analyse(x, v), { mode: 'input', level: 2 });
}

/** Tous les exercices possibles (pour les tests : chaque phrase annotée doit produire une consigne valide). */
export function all() {
  const out = [];
  for (const lvl of [1, 2, 3]) for (const [kind, items] of Object.entries(bank()[lvl])) for (const it of items) {
    if (kind === 'sub') { for (const p of PERS.filter((p) => p !== it.A.v.pers)) out.push(buildConj(it.A, { mode: 'sub', pers: p, level: lvl })); }
    else out.push(make(it, lvl, Math.random));
  }
  return out;
}
export { analyse, PRONOUN_SET, CLITIC, STRESSED, levelOf, spellNote };
