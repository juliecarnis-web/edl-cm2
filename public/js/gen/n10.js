// 10 — Je repère le groupe sujet et le groupe verbal de la phrase.
import { toks, renderToks, plain, sourceHtml } from '../textes.js';
import { makeFnNotion, pickGroup, gvOf, T } from './fonctions.js';
import { q, esc } from '../lib.js';
import { conjugate, bare } from '../conj.js';
export const id = '10';
// Verbe à la 3e personne du singulier pour la question « Qui est-ce qui… ? » (avec se / s' si besoin).
function q3(s, L, v) {
  let f = L[v.i].w.toLowerCase();
  try { const c = conjugate(bare(v.inf), v.tense, '3s'); if (c?.form) f = c.form; } catch { /* forme du texte */ }
  return /^(se |s')/.test(v.inf) ? (/^[aeiouyéèêh]/.test(f) ? `s'${f}` : `se ${f}`) : f;
}
function pickGV(x, level) {
  const L = toks(x.s), [a, b] = gvOf(x), v = x.s.verbs[0];
  const correct = []; for (let k = a; k <= b; k++) if (L[k].word) correct.push(k);
  const [sa, sb] = x.s.groups[v.g];
  return {
    notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, level, kind: 'pick', key: `10|gv|${x.s.id}`,
    instr: 'Clique sur tous les mots du groupe verbal (GV).',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Groupe verbal : ${plain(L)}`,
    pick: { mode: 'groupe', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct, optional: [], verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: esc(T(L, a, b)),
    solution: [
      `<b>Je cherche le groupe sujet :</b> Qui est-ce qui ${esc(q3(x.s, L, v))} ? → ${q(esc(T(L, sa, sb)))}.`,
      `<b>Je repère le verbe conjugué :</b> ${q(L[v.i].w)}.`,
      `<b>Le groupe verbal</b> contient le verbe et tous les mots qui l'accompagnent : ${q(esc(T(L, a, b)))}.`,
      '<b>Astuce :</b> le GS peut être un seul mot ou plusieurs ; le GV contient toujours un verbe conjugué.',
    ],
    viz: [{ t: 'phrase', html: renderToks(L, { wrap: [[sa, sb, 'gs'], [a, b, 'gv']] }), caption: 'GS souligné en vert, GV en bleu.' }],
    hint: 'Le GV commence au verbe conjugué (ou à « ne », « le », « se »… juste avant) et va jusqu\'à la fin de la phrase.',
    fallback: 'Le groupe verbal contient le verbe conjugué et tous les mots qui l\'accompagnent.',
  };
}
const N = makeFnNotion(id, {
  collect(x, B) {
    const gv = gvOf(x);
    if (!gv) return;
    const v = x.s.verbs[0], [a, b] = x.s.groups[v.g];
    const short = x.s.text.length < 80;
    B.push(b - a < 2 && short ? 1 : 2, 'gs', { x, g: [a, b, 'S'], kind: 'gs' });
    B.push(short ? 2 : 3, 'gv', { x, kind: 'gv' });
  },
  W: { 1: { gs: 1 }, 2: { gs: 1, gv: 2 }, 3: { gs: 1, gv: 2 } },
  make: (it, level) => (it.kind === 'gs' ? pickGroup(id, it.x, it.g, level, { name: 'groupe sujet (GS)' }) : pickGV(it.x, level)),
  modelPick: (B) => B[2].gv.find((i) => i.x.t.kind === 'manuel' && /^3/.test(i.x.s.verbs[0].pers)) || B[2].gv[0],
});
export const { bank, random, model, all } = N;
