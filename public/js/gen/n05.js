// 05 — Je maîtrise tous les types de phrases (déclarative, interrogative, exclamative, impérative).
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { typeOf } from '../phrase.js';
import { q, esc, shuffle, pick } from '../lib.js';
import { drawFrom, newBank, sentenceChoice, allFrom } from './common.js';

export const id = '05';
const TYPES = ['déclarative', 'interrogative', 'exclamative', 'impérative'];
const BUT = { déclarative: 'informer, raconter', interrogative: 'poser une question', exclamative: 'exprimer un sentiment, une émotion', impérative: 'donner un ordre ou un conseil' };
const SIGN = { déclarative: 'un point (.)', interrogative: 'un point d\'interrogation (?)', exclamative: 'un point d\'exclamation (!)', impérative: 'un point (.) ou un point d\'exclamation (!)' };
const base = (x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, viz: [], ...extra });
const EXCL = /^(comme|quel|quelle|quels|quelles|que|qu'|quelle)$/i;

function why(t) { return `Une phrase ${t} sert à ${BUT[t]} ; elle se termine par ${SIGN[t]}.`; }
function steps(L, t) {
  return [
    `<b>Je lis la phrase et je me demande son but :</b> ${BUT[t]}.`,
    `<b>Je regarde le signe de ponctuation :</b> ${SIGN[t]}.${t === 'impérative' ? ' Le verbe n\'a pas de sujet.' : ''}`,
    `<b>Je conclus :</b> la phrase est <b>${t}</b>.`,
    '<b>Astuce :</b> je lis la phrase à voix haute ; mon intonation m\'aide à trouver le type.',
  ];
}
function ident(x, level) {
  const L = toks(x.s), t = typeOf(x.s);
  return base(x, {
    level, kind: 'choice', key: `05|ident|${x.s.id}`,
    instr: 'Quel est le type de cette phrase ?',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Type : ${plain(L)}`,
    choices: TYPES.map((o) => `phrase ${o}`), correct: [TYPES.indexOf(t)],
    choiceMsgs: TYPES.map((o) => (o === t ? null : why(o) + ' Ce n\'est pas le cas ici.')),
    answer: `phrase ${t}`, answerHtml: `phrase ${t}`, solution: steps(L, t),
    hint: 'Quel est le but de la phrase ? Regarde aussi le dernier signe de ponctuation.', fallback: null,
  });
}
function punct(x, level) {
  const L = toks(x.s), t = typeOf(x.s);
  const last = L.length - 1;
  const opts = ['.', '?', '!'], ans = L[last].w;
  return base(x, {
    level, kind: 'choice', key: `05|punct|${x.s.id}`,
    instr: 'Quel signe de ponctuation termine cette phrase ?',
    q: `<span class="phrase">${renderToks(L, { repl: { [last]: '<span class="trou short" aria-label="ponctuation"></span>' } })}</span>`, qPlain: `Ponctuation : ${plain(L.slice(0, last))} …`,
    raw: true, choices: opts, correct: [opts.indexOf(ans)],
    choiceMsgs: opts.map((o) => (o === ans ? null : `Cette phrase sert à ${BUT[t]} : elle se termine par ${SIGN[t]}.`)),
    answer: ans, answerHtml: esc(plain(L)), solution: steps(L, t),
    hint: L.some((tk) => tk.w === '-' ) || /^est-ce/i.test(L[0].w) ? 'Le verbe et le sujet sont inversés, ou il y a « est-ce que » : c\'est une question.' : 'Comme, quel, que… au début : la phrase exprime souvent une émotion.',
    fallback: null,
  });
}
function transfo(x, level, rng) {
  const L = toks(x.s), from = typeOf(x.s), { type: to, phrase: target } = x.s.vers;
  const wrongPunct = target.replace(/\s*[.?!]$/, to === 'interrogative' ? '.' : ' ?');
  const options = [
    { text: target, ok: true },
    { text: plain(L), why: 'C\'est la phrase de départ : elle n\'a pas changé de type.' },
    { text: wrongPunct, why: `Regarde le signe de ponctuation : une phrase ${to} se termine par ${SIGN[to]}.` },
  ];
  return sentenceChoice(base(x, {
    level, key: `05|transfo|${x.s.id}`,
    instr: `Transforme cette phrase ${from} en phrase <b>${to}</b> : quelle est la bonne réponse ?`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Vers le type ${to} : ${plain(L)}`,
    answer: target, answerHtml: esc(target),
    solution: [
      `<b>Je repère le type de la phrase :</b> elle est ${from}.`,
      `<b>Je la transforme :</b> une phrase ${to} sert à ${BUT[to]}${to === 'impérative' ? ' (le verbe à l\'impératif, sans sujet)' : to === 'interrogative' ? ' (j\'inverse le sujet ou j\'ajoute « est-ce que »)' : to === 'exclamative' ? ' (j\'ajoute comme, quel… )' : ''}.`,
      `<b>J'écris avec le bon signe :</b> ${SIGN[to]}.`,
      `<b>Réponse :</b> ${esc(target)}`,
    ],
    hint: `Une phrase ${to} sert à ${BUT[to]}.`, fallback: null,
  }), options, rng);
}
function findType(good, pool, rng, level) {
  const t = good.t;
  const others = TYPES.filter((o) => o !== t).map((o) => pick(rng, pool[o] || [])).filter(Boolean);
  const opts = [{ text: good.x.s.text, ok: true }, ...others.map((o) => ({ text: o.x.s.text, why: `Cette phrase est ${o.t} : elle sert à ${BUT[o.t]}.` }))];
  return sentenceChoice({ notion: id, sid: good.x.s.id, src: '', long: true, viz: [], level, key: `05|find|${good.x.s.id}`,
    instr: `Quelle phrase est <b>${t}</b> ?`, q: '', qPlain: `Phrase ${t} ?`, answer: good.x.s.text, answerHtml: esc(good.x.s.text),
    solution: [`<b>Je cherche le but de chaque phrase.</b>`, `<b>Une phrase ${t}</b> sert à ${BUT[t]}.`, `<b>Je vérifie le signe :</b> ${SIGN[t]}.`, `<b>Réponse :</b> ${esc(good.x.s.text)}`],
    hint: `Une phrase ${t} sert à ${BUT[t]}.`, fallback: null }, opts, rng);
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank(), pool = {};
  for (const x of SENTENCES) {
    const t = typeOf(x.s);
    if (!t || x.s.text.length > 120 || !x.s.verbs.length) continue;
    // Phrases au type indiscutable seulement : pas de « ? » ni de « ! » au milieu (incises de dialogue),
    // pas d'impératif terminé par « ! » (il serait aussi exclamatif), pas d'exclamative avec un verbe à l'impératif.
    const body = x.s.text.trim().replace(/[\s»"]*[.?!…]+[\s»"]*$/, '');
    if (/[?!]/.test(body)) continue;
    if (t === 'impérative' && /!\s*»?$/.test(x.s.text.trim())) continue;
    if (t !== 'impérative' && x.s.verbs.some((v) => v.tense === 'imper')) continue;
    (pool[t] ??= []).push({ x, t });
    B.push(t === 'déclarative' ? 1 : 2, 'ident', { x, kind: 'ident' });
    const L = toks(x.s);
    const marked = (t === 'interrogative' && (L.some((k) => k.w === '-') || /^est-ce$/i.test(L[0].w) || /^(pourquoi|comment|quand|où|combien|que|qu')$/i.test(L[0].w))) || (t === 'exclamative' && EXCL.test(L[0].w));
    if (marked && L[L.length - 1].w !== '»') B.push(2, 'punct', { x, kind: 'punct' });
    if (x.s.vers && x.s.vers.type !== 'genre') B.push(3, 'transfo', { x, kind: 'transfo' });
  }
  for (const t of TYPES) for (const g of (pool[t] || []).filter((g) => g.x.s.text.length < 90)) B.push(t === 'déclarative' ? 2 : 3, 'find', { good: g, kind: 'find' });
  B.pool = pool;
  BANK = B;
  return B;
}
const W = { 1: { ident: 1 }, 2: { ident: 3, punct: 2, find: 2 }, 3: { transfo: 4, find: 2, ident: 1 } };
const make = (it, level, rng) => (it.kind === 'ident' ? ident(it.x, level) : it.kind === 'punct' ? punct(it.x, level) : it.kind === 'transfo' ? transfo(it.x, level, rng) : findType(it.good, bank().pool, rng, level));
export function random(level, rng = Math.random) { return make(drawFrom(bank(), W, level, rng), level, rng); }
export function model() { const it = bank()[3].transfo[0]; return make(it, 3, () => 0.4); }
export const all = () => allFrom(bank(), make);
