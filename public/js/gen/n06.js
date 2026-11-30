// 06 — J'analyse des phrases simples et des phrases complexes.
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { q, esc } from '../lib.js';
import { drawFrom, newBank, allFrom } from './common.js';

export const id = '06';
const LINKS = new Set(['mais', 'ou', 'et', 'donc', 'or', 'ni', 'car', 'puis', 'qui', 'que', "qu'", 'quand', 'lorsque', "lorsqu'", 'comme', 'si', "s'", 'où', 'pendant', 'tandis', 'dès', 'parce', 'afin', 'pour', 'avant']);
const base = (x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, ...extra });
const verbsOf = (x) => x.s.verbs.map((v) => v.i).sort((a, b) => a - b);
const vizOf = (L, idx) => [{ t: 'phrase', html: renderToks(L, { cls: Object.fromEntries(idx.map((k) => [k, 'vbox'])) }), caption: 'Les verbes conjugués sont encadrés.' }];

function simpleComplex(x, level) {
  const L = toks(x.s), V = verbsOf(x), n = V.length, ans = n === 1 ? 'simple' : 'complexe';
  const opts = ['simple', 'complexe'];
  return base(x, {
    level, kind: 'choice', key: `06|sc|${x.s.id}`,
    instr: 'Cette phrase est-elle simple ou complexe ?',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Simple ou complexe : ${plain(L)}`,
    choices: opts.map((o) => `phrase ${o}`), correct: [opts.indexOf(ans)],
    choiceMsgs: opts.map((o) => (o === ans ? null : n === 1 ? 'Il n\'y a qu\'un seul verbe conjugué : la phrase est simple.' : `Il y a ${n} verbes conjugués : la phrase est complexe.`)),
    answer: `phrase ${ans}`, answerHtml: `phrase ${ans}`,
    solution: [
      `<b>Je repère les verbes conjugués :</b> ${V.map((k) => q(L[k].w.replace(/'/g, '’'))).join(', ')}.`,
      `<b>Je les compte :</b> ${n} verbe${n > 1 ? 's' : ''} conjugué${n > 1 ? 's' : ''}.`,
      `<b>Je conclus :</b> un seul verbe conjugué → phrase simple ; plusieurs → phrase complexe. Ici : <b>${ans}</b>.`,
      '<b>Attention :</b> les infinitifs (manger, finir, prendre…) et les participes ne comptent pas.',
    ],
    viz: vizOf(L, V), hint: 'Compte les verbes conjugués (ceux qui changent quand on change le temps).', fallback: null,
  });
}
function count(x, level) {
  const L = toks(x.s), V = verbsOf(x), n = V.length;
  const opts = ['1', '2', '3', '4'].filter((o) => Number(o) <= Math.max(4, n));
  return base(x, {
    level, kind: 'choice', key: `06|n|${x.s.id}`,
    instr: 'Combien de propositions (de verbes conjugués) cette phrase contient-elle ?',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Nombre de propositions : ${plain(L)}`,
    choices: opts, correct: [opts.indexOf(String(n))], choiceMsgs: opts.map((o) => (Number(o) === n ? null : Number(o) > n ? 'Tu as compté un mot qui n\'est pas un verbe conjugué (un infinitif ? un participe ?).' : 'Il manque un verbe conjugué : relis toute la phrase.')),
    answer: String(n), answerHtml: String(n),
    solution: [
      '<b>Je change le temps de la phrase :</b> les mots qui changent sont les verbes conjugués.',
      `<b>Je les souligne :</b> ${V.map((k) => q(L[k].w.replace(/'/g, '’'))).join(', ')}.`,
      `<b>Je compte :</b> ${n} verbe${n > 1 ? 's' : ''} conjugué${n > 1 ? 's' : ''} = ${n} proposition${n > 1 ? 's' : ''}.`,
      `<b>Je conclus :</b> la phrase est ${n === 1 ? 'simple' : 'complexe'}.`,
    ],
    viz: vizOf(L, V), hint: 'Une proposition = un verbe conjugué.', fallback: null,
  });
}
function pickVerbs(x, level) {
  const L = toks(x.s), V = verbsOf(x);
  const optional = L.map((t, j) => (t.tag === 'PPA' ? j : -1)).filter((j) => j >= 0);
  return base(x, {
    level, kind: 'pick', key: `06|pick|${x.s.id}`,
    instr: 'Clique sur tous les verbes conjugués.',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Verbes conjugués : ${plain(L)}`,
    pick: { mode: 'verbe', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct: V, optional, verb: null, ecran: [] },
    answer: V.join(','), answerHtml: V.map((k) => q(L[k].w.replace(/'/g, '’'))).join(', '),
    solution: [
      '<b>Je change le temps de la phrase :</b> les verbes conjugués changent, les infinitifs non.',
      `<b>Je trouve :</b> ${V.map((k) => q(L[k].w.replace(/'/g, '’'))).join(', ')}.`,
      `<b>Je compte :</b> ${V.length} verbe${V.length > 1 ? 's' : ''} → phrase ${V.length > 1 ? 'complexe' : 'simple'}.`,
      '<b>Je vérifie :</b> chaque verbe conjugué a un sujet (sauf à l\'impératif).',
    ],
    viz: vizOf(L, V), hint: 'Change le temps de la phrase : les mots qui changent sont les verbes conjugués.', fallback: 'Change le temps de la phrase : seuls les verbes conjugués changent.',
  });
}
function linkWord(x, level) {
  const L = toks(x.s), V = verbsOf(x);
  const cand = L.map((t, k) => k).filter((k) => k > V[0] - 4 && k < V[1] && L[k].word && LINKS.has(L[k].w.toLowerCase()) && !x.s.groups.some(([a, b]) => k >= a && k <= b && !(a === b && /^(qui)$/i.test(L[k].w))));
  const k = cand[cand.length - 1];
  return base(x, {
    level, kind: 'pick', key: `06|lien|${x.s.id}`,
    instr: 'Clique sur le mot qui relie les deux propositions.',
    q: `<span class="phrase">${renderToks(L, { cls: Object.fromEntries(V.map((i) => [i, 'vb'])) })}</span>`, qPlain: `Mot de liaison : ${plain(L)}`,
    pick: { mode: 'classe', label: 'le mot qui relie les deux propositions', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: V, correct: [k], optional: [], verb: null, ecran: [] },
    answer: String(k), answerHtml: q(L[k].w.replace(/'/g, '’')),
    solution: [
      `<b>Je repère les deux verbes conjugués</b> (en gras) : ${V.map((i) => q(L[i].w.replace(/'/g, '’'))).join(' et ')}.`,
      '<b>Je cherche entre les deux propositions</b> le petit mot qui les relie : mais, et, car, puis, qui, que, quand, lorsque, comme, si…',
      `<b>Je le trouve :</b> ${q(L[k].w.replace(/'/g, '’'))}.`,
      '<b>Je retiens :</b> dans une phrase complexe, les propositions peuvent être reliées par un mot de liaison ou séparées par une virgule.',
    ],
    viz: vizOf(L, V), hint: 'Le mot de liaison se trouve entre les deux propositions.', fallback: 'Cherche un petit mot comme mais, et, qui, quand, lorsque… entre les deux verbes.',
  });
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank();
  for (const x of SENTENCES) {
    const V = verbsOf(x);
    if (!V.length) continue;
    B.push(1, 'sc', { x, kind: 'sc' });
    B.push(V.length > 2 ? 3 : 2, 'count', { x, kind: 'count' });
    B.push(V.length > 2 ? 3 : 2, 'pick', { x, kind: 'pick' });
    if (V.length === 2) {
      const L = toks(x.s);
      const cand = L.map((t, k) => k).filter((k) => k > V[0] - 4 && k < V[1] && L[k].word && LINKS.has(L[k].w.toLowerCase()));
      if (cand.length === 1) B.push(3, 'lien', { x, kind: 'lien' });
    }
  }
  BANK = B;
  return B;
}
const W = { 1: { sc: 1 }, 2: { count: 2, pick: 2 }, 3: { count: 1, pick: 2, lien: 2 } };
const make = (it, level) => (it.kind === 'sc' ? simpleComplex(it.x, level) : it.kind === 'count' ? count(it.x, level) : it.kind === 'pick' ? pickVerbs(it.x, level) : linkWord(it.x, level));
export function random(level, rng = Math.random) { return make(drawFrom(bank(), W, level, rng), level); }
export function model() { const it = bank()[1].sc.find((i) => i.x.t.kind === 'manuel' && i.x.s.verbs.length === 2) || bank()[1].sc[0]; return make(it, 1); }
export const all = () => allFrom(bank(), make);
