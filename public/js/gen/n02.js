// 02 — Je découvre la phrase impérative.
// Sources : phrases du cahier « Tu ranges… / Vous observez… » (transformation) et verbes à l'impératif des textes.
import { SENTENCES, toks, renderToks, plain, sourceHtml, between } from '../textes.js';
import { imperatif, present, group, groupLabel, bare, isPronominal, participle, PRONOUN } from '../conj.js';
import { shuffle, pick, q, cap, esc, norm } from '../lib.js';

export const id = '02';
const PNAME = { '2s': '2e personne du singulier (tu)', '1p': '1re personne du pluriel (nous)', '2p': '2e personne du pluriel (vous)' };
const IMP_PERS = ['2s', '1p', '2p'];

/** Phrase transformable : tous les verbes ont pour sujet tu / nous / vous placé juste devant, sans pronom complément. */
function transformable(x) {
  if (x.t.kind !== 'manuel') return null; // phrases écrites pour l'exercice (les dialogues des textes donneraient des ordres étranges)
  const s = x.s, L = toks(s);
  const vs = s.verbs.filter((v) => !v.x);
  if (!vs.length || vs.length !== s.verbs.length) return null;
  for (const v of vs) {
    if (v.tense !== 'pr' || !IMP_PERS.includes(v.pers) || v.g < 0 || isPronominal(v.inf)) return null;
    const [a, b] = s.groups[v.g];
    if (a !== b || !/^(tu|nous|vous)$/i.test(L[a].w) || a > v.i) return null;
    const bt = between(L, s, v);
    if (bt.ecran.length || bt.gap.length) return null;
  }
  if (L.some((t) => t.w === '?' || t.w === '!')) return null;
  return vs;
}

/** Phrase à l'impératif : sujets retirés, verbes à l'impératif ; la cible est remplacée par html(form). */
function toImperative(x, target, html) {
  const s = x.s, L = toks(s);
  const drop = new Set(), repl = {};
  for (const v of s.verbs) {
    const [a] = s.groups[v.g];
    drop.add(a);
    const f = imperatif(v.inf, v.pers);
    repl[v.i] = v === target ? html(f) : esc(f);
  }
  const out = [], map = {};
  let capNext = false;
  L.forEach((t, k) => {
    if (drop.has(k)) { if (k === 0) capNext = true; return; }
    map[k] = out.length;
    out.push({ ...t });
  });
  const R = {};
  for (const [k, h] of Object.entries(repl)) R[map[k]] = h;
  if (capNext) { const k0 = 0; if (R[k0] !== undefined) R[k0] = R[k0].replace(/^([^<]|<[^>]+>)/, (m) => (m.startsWith('<') ? m : m.toUpperCase())); else out[0].w = cap(out[0].w); }
  if (out[0]) out[0].sp = false;
  return { list: out, repl: R, map };
}

function trapsImper(v, ans) {
  const inf = bare(v.inf), out = [], seen = new Set([norm(ans)]);
  const add = (f, msg) => { if (!f) return; const k = norm(f); if (seen.has(k)) return; seen.add(k); out.push({ f, msg }); };
  const pres = present(inf, v.pers);
  if (pres !== ans) add(pres, v.pers === '2s' ? `À l'impératif, les verbes en -er (et aller : va) ne prennent pas de -s avec « tu » : ${ans}.` : `C'est le présent. À l'impératif, ce verbe s'écrit ${ans}.`);
  add(`${PRONOUN[v.pers]} ${pres}`, `À l'impératif, il n'y a pas de sujet : on écrit seulement le verbe.`);
  add(`${PRONOUN[v.pers]} ${ans}`, `À l'impératif, il n'y a pas de sujet : on écrit seulement le verbe.`);
  for (const P of IMP_PERS.filter((p) => p !== v.pers)) add(imperatif(inf, P), `Garde la même personne : ${PNAME[v.pers]}.`);
  add(inf, `Tu as écrit l'infinitif. À l'impératif, le verbe est conjugué (${PNAME[v.pers]}).`);
  if (group(inf) === 1) add(participle(inf), `« ${participle(inf)} » est un participe passé, pas l'impératif.`);
  return out;
}

function rule(v, ans) {
  const inf = bare(v.inf);
  if (['être', 'avoir', 'savoir', 'vouloir'].includes(inf)) return `${inf} est irrégulier à l'impératif : ${['2s', '1p', '2p'].map((p) => imperatif(inf, p)).join(', ')}.`;
  if (v.pers === '2s' && group(inf) === 1) return `Avec « tu », les verbes en -er perdent le -s du présent : tu ${present(inf, '2s')} → <b>${ans}</b> !`;
  return `L'impératif se forme comme le présent, sans sujet : ${PRONOUN[v.pers]} ${present(inf, v.pers)} → <b>${ans}</b> !`;
}

function buildTransfo(x, v, level = null) {
  const ans = imperatif(v.inf, v.pers);
  const L = toks(x.s);
  const T = toImperative(x, v, () => '<span class="trou" aria-label="verbe à l\'impératif"></span>');
  const S = toImperative(x, v, (f) => `<span class="vbox">${esc(f)}</span>`);
  const P = toImperative(x, v, () => '……');
  const g = group(v.inf);
  return {
    notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true,
    level: level ?? (g === 1 && v.pers !== '1p' ? 1 : 2), kind: 'input', key: `02|transfo|${x.s.id}|${v.i}`,
    instr: 'Transforme la phrase à l\'impératif : écris le verbe qui manque.',
    q: `<span class="phrase"><small class="from">${renderToks(L)}</small><br>→ ${renderToks(T.list, { repl: T.repl })}</span>`,
    qPlain: `${plain(L)} → ${renderToks(P.list, { repl: P.repl }).replace(/<[^>]+>/g, '')}`,
    answer: ans, accepted: [ans], okWords: [], answerHtml: esc(cap(ans)), inputHint: 'le verbe',
    traps: trapsImper(v, ans),
    solution: [
      `<b>Je choisis l'ordre à donner :</b> la phrase de départ dit ce que ${v.pers === '2s' ? 'tu fais' : v.pers === '2p' ? 'vous faites' : 'nous faisons'} ; je la transforme en ordre ou en conseil.`,
      `<b>J'écris le verbe à l'impératif :</b> je supprime le sujet « ${PRONOUN[v.pers]} ». ${rule(v, ans)}`,
      `<b>Je finis par le bon signe :</b> un point (.) ou un point d'exclamation (!).`,
      `<b>Je relis :</b> ${renderToks(S.list, { repl: S.repl }).replace(/^((?:<[^>]+>|[–—\s])*)(\p{Ll})/u, (m, a, b) => a + b.toUpperCase())}`,
    ],
    viz: [{ t: 'imper', inf: v.inf, pers: v.pers }],
    hint: `À l'impératif, on enlève le sujet « ${PRONOUN[v.pers]} ». Attention au -s avec les verbes en -er !`,
    fallback: `Enlève le sujet et garde la même personne (${PNAME[v.pers]}).`,
  };
}

function buildConjText(x, v, level = null) {
  const L = toks(x.s), ans = L[v.i].w.toLowerCase();
  const capA = L[v.i].w[0] !== L[v.i].w[0].toLowerCase();
  return {
    notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true,
    level: level ?? (group(v.inf) === 1 && !isPronominal(v.inf) ? 2 : 3), kind: 'input', key: `02|conj|${x.s.id}|${v.i}`,
    instr: `Écris le verbe à l'impératif, ${PNAME[v.pers]}.`,
    q: `<span class="phrase">${renderToks(L, { repl: { [v.i]: `<span class="trou" aria-label="verbe à l'impératif"></span> <span class="inf">(${esc(v.inf)})</span>` } })}</span>`,
    qPlain: renderToks(L, { repl: { [v.i]: `…… (${v.inf})` } }).replace(/<[^>]+>/g, ''),
    answer: ans, accepted: [ans], okWords: [], answerHtml: esc(capA ? cap(ans) : ans), inputHint: 'le verbe',
    traps: trapsImper(v, ans),
    solution: [
      `<b>Je repère l'ordre ou le conseil :</b> la phrase s'adresse à ${v.pers === '2s' ? 'une personne (tu)' : v.pers === '2p' ? 'plusieurs personnes ou à « vous »' : 'un groupe dont je fais partie (nous)'}.`,
      `<b>J'écris le verbe à l'impératif :</b> pas de sujet. ${rule(v, ans)}`,
      `<b>Je regarde la ponctuation :</b> la phrase se termine par un point ou un point d'exclamation.`,
      `<b>Je relis :</b> ${renderToks(L, { cls: { [v.i]: 'vbox' } })}`,
    ],
    viz: [{ t: 'imper', inf: v.inf, pers: v.pers }],
    hint: `L'impératif n'a pas de sujet. ${PNAME[v.pers]} : regarde les mots « ton, ta, toi » ou « vous, votre ».`,
    fallback: `Pense au présent sans sujet, et au -s des verbes en -er avec « tu ».`,
  };
}

function buildPick(x, level = null) {
  const L = toks(x.s), s = x.s;
  const correct = s.verbs.filter((v) => v.tense === 'imper').map((v) => v.i).sort((a, b) => a - b);
  const others = s.verbs.filter((v) => v.tense !== 'imper');
  return {
    notion: id, sid: s.id, src: sourceHtml(x.t, s), long: true,
    level: level ?? (others.length ? 3 : 2), kind: 'pick', key: `02|pick|${s.id}`,
    instr: correct.length > 1 ? `Clique sur les ${correct.length} verbes à l'impératif.` : 'Clique sur le verbe à l\'impératif.',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Impératif : ${plain(L)}`,
    pick: { mode: 'classe', label: 'un verbe à l\'impératif', what: Object.fromEntries(others.map((v) => [v.i, 'un verbe conjugué avec un sujet : il n\'est pas à l\'impératif'])), toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct, optional: [], verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: correct.map((k) => q(L[k].w)).join(', '),
    solution: [
      `<b>Je cherche les verbes conjugués</b> de la phrase.`,
      `<b>Je cherche ceux qui n'ont pas de sujet :</b> un verbe à l'impératif donne un ordre ou un conseil, sans sujet.`,
      others.length ? `<b>${others.length > 1 ? 'Les autres verbes ont un sujet' : 'L\'autre verbe a un sujet'} :</b> ${others.map((v) => q(L[v.i].w)).join(', ')} ${others.length > 1 ? 'ne sont pas' : 'n\'est pas'} à l'impératif.` : '<b>Je vérifie :</b> le verbe est au début de la phrase ou après « ne ».',
      `<b>Réponse :</b> ${correct.map((k) => q(L[k].w)).join(', ')}.`,
    ],
    viz: [{ t: 'phrase', html: renderToks(L, { cls: Object.fromEntries(correct.map((k) => [k, 'vbox'])) }), caption: 'Verbes à l\'impératif encadrés.' }],
    hint: 'Un verbe à l\'impératif n\'a pas de sujet : il donne un ordre ou un conseil.',
    fallback: 'Le verbe à l\'impératif n\'a pas de sujet.',
  };
}

function buildIdent(good, bads, rng, level = 1) {
  const opts = shuffle(rng, [good, ...bads]);
  return {
    notion: id, sid: good.sid, src: '', long: true, stack: true,
    level, kind: 'choice', key: `02|ident|${good.sid}|${bads.map((b) => b.sid).join('+')}`,
    instr: 'Quelle phrase est à l\'impératif ?', q: '', qPlain: 'Quelle phrase est à l\'impératif ?',
    choices: opts.map((o) => esc(o.text)), correct: [opts.indexOf(good)],
    choiceMsgs: opts.map((o) => (o === good ? null : o.why)),
    answer: good.text, answerHtml: esc(good.text),
    solution: [
      '<b>Je cherche le verbe de chaque phrase.</b>',
      '<b>Je regarde s\'il a un sujet :</b> à l\'impératif, le verbe n\'a pas de sujet.',
      '<b>Je regarde le sens :</b> la phrase donne un ordre, un conseil ou une interdiction.',
      `<b>Réponse :</b> ${esc(good.text)}`,
    ],
    viz: [], hint: 'Cherche la phrase dont le verbe n\'a pas de sujet.', fallback: null,
  };
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = { 1: {}, 2: {}, 3: {} };
  const push = (lvl, kind, item) => { (B[lvl][kind] ??= []).push(item); };
  const imperSentences = [], declar = [];
  for (const x of SENTENCES) {
    const vs = transformable(x);
    if (vs) for (const v of vs) { const ex = buildTransfo(x, v); push(ex.level, 'transfo', { x, v, kind: 'transfo' }); }
    if (vs) declar.push({ text: x.s.text, sid: x.s.id, why: 'Ce verbe a un sujet (tu, vous…) : la phrase n\'est pas à l\'impératif.' });
    const imp = x.s.verbs.filter((v) => v.tense === 'imper' && !v.x);
    for (const v of imp) { const ex = buildConjText(x, v); push(ex.level, 'conj', { x, v, kind: 'conj' }); }
    if (imp.length) { push(buildPick(x).level, 'pick', { x, kind: 'pick' }); if (x.s.text.length < 110) imperSentences.push({ text: x.s.text, sid: x.s.id }); }
    else if (x.s.text.endsWith('?') && x.s.text.length < 110) declar.push({ text: x.s.text, sid: x.s.id, why: 'Cette phrase pose une question : elle est interrogative.' });
  }
  // phrases transformées du cahier : aussi de bonnes réponses
  for (const it of [...(B[1].transfo || []), ...(B[2].transfo || [])]) {
    const T = toImperative(it.x, it.v, (f) => esc(f));
    const text = renderToks(T.list, { repl: T.repl }).replace(/<[^>]+>/g, '').replace(/&#39;|&amp;/g, (m) => ({ '&#39;': "'", '&amp;': '&' }[m])).replace(/\.$/, ' !');
    if (!imperSentences.some((s) => s.sid === it.x.s.id)) imperSentences.push({ text, sid: it.x.s.id + '*' });
  }
  for (const good of imperSentences) push(1, 'ident', { good, kind: 'ident' });
  B.pools = { declar };
  BANK = B;
  return B;
}
const W = { 1: { transfo: 4, ident: 3 }, 2: { transfo: 3, conj: 3, pick: 1 }, 3: { conj: 3, pick: 2, transfo: 1 } };
function make(it, level, rng) {
  if (it.kind === 'transfo') return buildTransfo(it.x, it.v, level);
  if (it.kind === 'conj') return buildConjText(it.x, it.v, level);
  if (it.kind === 'pick') return buildPick(it.x, level);
  const bads = shuffle(rng, bank().pools.declar.filter((d) => d.sid !== it.good.sid)).slice(0, 3);
  return buildIdent(it.good, bads, rng, level);
}
export function random(level, rng = Math.random) {
  const B = bank()[level];
  const kinds = Object.entries(W[level]).filter(([k]) => B[k]?.length);
  const total = kinds.reduce((a, [, w]) => a + w, 0);
  let r = rng() * total, kind = kinds[0][0];
  for (const [k, w] of kinds) { if ((r -= w) < 0) { kind = k; break; } }
  return make(pick(rng, B[kind]), level, rng);
}
export function model() { const it = bank()[1].transfo[0]; return buildTransfo(it.x, it.v, 1); }
export function all() {
  const out = [];
  for (const lvl of [1, 2, 3]) for (const [k, items] of Object.entries(bank()[lvl])) for (const it of items) out.push(make(it, lvl, Math.random));
  return out;
}
