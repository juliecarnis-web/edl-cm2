// 00 — Je manipule les phrases affirmatives et négatives.
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { negation, formOf, toNegative, toAffirmative, text } from '../phrase.js';
import { q, esc } from '../lib.js';
import { drawFrom, newBank, sentenceChoice, allFrom } from './common.js';

export const id = '00';
const base = (x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, viz: [], ...extra });

function ident(x, level) {
  const L = toks(x.s), f = formOf(L), neg = negation(L);
  const marks = [...neg.ne, ...neg.words].sort((a, b) => a - b);
  const opts = ['affirmative', 'négative'];
  return base(x, {
    level, kind: 'choice', key: `00|ident|${x.s.id}`,
    instr: 'Cette phrase est-elle affirmative ou négative ?',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Forme : ${plain(L)}`,
    choices: opts.map((o) => `forme ${o}`), correct: [opts.indexOf(f)],
    choiceMsgs: opts.map((o) => (o === f ? null : f === 'négative' ? `Regarde bien : ${marks.map((k) => q(L[k].w.replace(/'/g, '’'))).join(' … ')} encadrent le verbe : c'est une négation.` : 'Il n\'y a pas de « ne… pas » (ni ne… plus, ne… jamais…) : la phrase est affirmative.')),
    answer: `forme ${f}`, answerHtml: `forme ${f}`,
    solution: [
      '<b>Je lis toute la phrase</b> et je cherche les mots de la négation : ne… pas, ne… plus, ne… jamais, ne… rien, ne… personne.',
      f === 'négative' ? `<b>J'en trouve :</b> ${marks.map((k) => q(L[k].w.replace(/'/g, '’'))).join(' + ')}.` : '<b>Je n\'en trouve pas.</b>',
      `<b>Je conclus :</b> la phrase est à la forme <b>${f}</b>.`,
      '<b>Attention :</b> je regarde la construction, pas si l\'idée est agréable ou désagréable.',
    ],
    viz: f === 'négative' ? [{ t: 'phrase', html: renderToks(L, { cls: Object.fromEntries(marks.map((k) => [k, 'vbox'])) }), caption: 'Les mots de la négation sont encadrés.' }] : [],
    hint: 'Cherche « ne » ou « n\' » avec pas, plus, jamais, rien, personne…',
    fallback: null,
  });
}

function pickNeg(x, level) {
  const L = toks(x.s), neg = negation(L);
  const correct = [...neg.ne, ...neg.words].sort((a, b) => a - b);
  return base(x, {
    level, kind: 'pick', key: `00|pick|${x.s.id}`,
    instr: 'Clique sur les mots de la négation.',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Négation : ${plain(L)}`,
    pick: { mode: 'classe', label: 'un mot de la négation', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct, optional: [], verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: correct.map((k) => q(L[k].w.replace(/'/g, '’'))).join(' … '),
    solution: [
      '<b>Je repère le verbe conjugué.</b>',
      '<b>Je cherche les mots qui l\'encadrent :</b> ne (ou n\' devant une voyelle) avant, pas / plus / jamais / rien / personne / aucun après.',
      `<b>Je les trouve :</b> ${correct.map((k) => q(L[k].w.replace(/'/g, '’'))).join(' + ')}.`,
      '<b>Je vérifie :</b> une négation a toujours deux mots ; à l\'écrit, on n\'oublie jamais « ne ».',
    ],
    viz: [{ t: 'phrase', html: renderToks(L, { cls: Object.fromEntries(correct.map((k) => [k, 'vbox'])) }), caption: 'Les mots de la négation sont encadrés.' }],
    hint: 'La négation a deux morceaux : « ne » (ou « n\' ») et un deuxième mot après le verbe.',
    fallback: 'La négation a deux morceaux : « ne » (ou « n\' ») et pas, plus, jamais, rien, personne…',
  });
}

function toNeg(x, level, rng) {
  const ok = toNegative(x);
  const opts = [{ text: text(ok.L), ok: true }];
  const noNe = toNegative(x, { noNe: true });
  opts.push({ text: text(noNe.L), why: 'Il manque « ne » (ou « n\' ») : à l\'écrit, la négation a toujours deux mots.' });
  const before = toNegative(x, { before: true });
  opts.push({ text: text(before.L), why: 'Le verbe conjugué doit être <b>encadré</b> : ne + verbe + pas.' });
  if (ok.changedArticle) opts.push({ text: text(toNegative(x, { keepArticle: true }).L), why: 'Après une négation, « un, une, des » deviennent souvent « de » ou « d\' ».' });
  else if (ok.nVerbs > 1) opts.push({ text: text(toNegative(x, { only: true }).L), why: 'Il y a plusieurs verbes conjugués : il faut les mettre tous à la forme négative.' });
  else if (text(toNegative(x, { noElide: true }).L) !== text(ok.L)) opts.push({ text: text(toNegative(x, { noElide: true }).L), why: 'Devant une voyelle, « ne » devient « n\' ».' });
  const L = toks(x.s);
  return sentenceChoice(base(x, {
    level, key: `00|neg|${x.s.id}`,
    instr: ok.nVerbs > 1 ? 'Mets <b>tous les verbes conjugués</b> à la forme négative : quelle phrase est juste ?' : 'Quelle est la bonne transformation à la forme négative ?',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Forme négative : ${plain(L)}`,
    answer: text(ok.L), answerHtml: esc(text(ok.L)),
    solution: [
      '<b>Je reconnais la forme :</b> pas de négation, la phrase est affirmative.',
      '<b>Je construis la négation :</b> je repère le verbe conjugué et je l\'encadre avec « ne… pas » (« n\' » devant une voyelle). À un temps composé, ne… pas encadre l\'auxiliaire.',
      ok.changedArticle ? '<b>J\'adapte les mots :</b> après une négation, un, une, des deviennent de ou d\'.' : '<b>Je garde</b> le sujet et le temps du verbe.',
      `<b>Je relis :</b> ${esc(text(ok.L))}`,
    ],
    hint: 'Encadre chaque verbe conjugué avec « ne… pas ».', fallback: null,
  }), opts, rng);
}

function toAff(x, level, rng) {
  const ok = toAffirmative(x);
  const opts = [{ text: text(ok.L), ok: true }];
  opts.push({ text: text(toAffirmative(x, { keepNe: true }).L), why: 'Il reste « ne » : la phrase n\'est pas encore affirmative.' });
  opts.push({ text: text(toAffirmative(x, { keepPas: true }).L), why: 'Il reste « pas » : il faut retirer les deux mots de la négation.' });
  if (ok.nNeg > 1) opts.push({ text: text(toAffirmative(x, { only: true }).L), why: 'Il reste une négation : retire-les toutes.' });
  else opts.push({ text: plain(toks(x.s)).replace(/\bpas\b/, 'jamais'), why: 'Ne… jamais est encore une négation.' });
  const L = toks(x.s);
  return sentenceChoice(base(x, {
    level, key: `00|aff|${x.s.id}`,
    instr: ok.nNeg > 1 ? 'Mets <b>toute la phrase</b> à la forme affirmative (tous les verbes) : quelle phrase est juste ?' : 'Quelle est la bonne transformation à la forme affirmative ?',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Forme affirmative : ${plain(L)}`,
    answer: text(ok.L), answerHtml: esc(text(ok.L)),
    solution: [
      '<b>Je reconnais la forme :</b> « ne… pas » encadre le verbe, la phrase est négative.',
      '<b>Je change de forme :</b> je retire les deux mots de la négation.',
      '<b>J\'adapte les mots si nécessaire</b> (n\' disparaît, je redevient j\' devant une voyelle…).',
      `<b>Je relis :</b> ${esc(text(ok.L))}`,
    ],
    hint: 'Retire « ne » (ou « n\' ») et « pas ».', fallback: null,
  }), opts, rng);
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank();
  for (const x of SENTENCES) {
    const L = toks(x.s), f = formOf(L);
    if (!f || !x.s.verbs.length) continue;
    const len = x.s.text.length;
    B.push(len < 90 ? 1 : 2, 'ident', { x, kind: 'ident' });
    if (f === 'négative') B.push(negation(L).words.length > 1 || len > 90 ? 3 : 2, 'pick', { x, kind: 'pick' });
    if (toNegative(x)) B.push(x.t.kind === 'manuel' || toNegative(x).nVerbs === 1 ? 2 : 3, 'neg', { x, kind: 'neg' });
    if (toAffirmative(x)) B.push(x.t.kind === 'manuel' ? 2 : 3, 'aff', { x, kind: 'aff' });
  }
  B[1].pick = (B[2].pick || []).slice(0, 40);
  BANK = B;
  return B;
}
const W = { 1: { ident: 3, pick: 2 }, 2: { ident: 1, pick: 2, neg: 3, aff: 2 }, 3: { pick: 1, neg: 3, aff: 2 } };
const make = (it, level, rng) => (it.kind === 'ident' ? ident(it.x, level) : it.kind === 'pick' ? pickNeg(it.x, level) : it.kind === 'neg' ? toNeg(it.x, level, rng) : toAff(it.x, level, rng));
export function random(level, rng = Math.random) { const it = drawFrom(bank(), W, level, rng); return make(it, level, rng); }
export function model() { const it = bank()[2].neg.find((i) => i.x.t.kind === 'manuel') || bank()[2].neg[0]; return make(it, 2, () => 0.3); }
export const all = () => allFrom(bank(), make);
