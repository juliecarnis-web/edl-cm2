// 20 — Je révise toutes les classes grammaticales.
import { SENTENCES, toks, renderToks, plain, q, esc, shuffle, base, pt, bold, W, tagAt, classOf, UN, PLUR, isFull, CLASS_WHY, preciseOf, isDetTag, DET_WHY, detCat } from './classes.js';
import { drawFrom, newBank, allFrom } from './common.js';

export const id = '20';
const MAIN = ['nom', 'déterminant', 'adjectif', 'verbe', 'pronom', 'adverbe', 'préposition'];
const DETS = ['article défini', 'article indéfini', 'article défini contracté', 'article partitif', 'déterminant possessif', 'déterminant démonstratif', 'déterminant numéral', 'déterminant indéfini'];

function clsChoice(x, k, level, rng) {
  const s = x.s, L = toks(s), c = classOf(tagAt(s, L, k));
  const near = { nom: ['adjectif', 'verbe', 'déterminant'], adjectif: ['nom', 'adverbe', 'verbe'], verbe: ['nom', 'adjectif', 'adverbe'], déterminant: ['pronom', 'adjectif', 'préposition'], pronom: ['déterminant', 'nom', 'préposition'], adverbe: ['adjectif', 'préposition', 'nom'], préposition: ['adverbe', 'déterminant', 'conjonction'] }[c];
  const opts = shuffle(rng, [c, ...near]);
  return base(id, x, {
    level, kind: 'choice', key: `20|cls|${s.id}|${k}`,
    instr: 'Quelle est la classe grammaticale du mot en gras ?',
    q: `<span class="phrase">${bold(L, [k])}</span>`, qPlain: `Classe de « ${L[k].w} » : ${plain(L)}`,
    choices: opts, correct: [opts.indexOf(c)],
    choiceMsgs: opts.map((o) => (o === c ? null : CLASS_WHY[c].replace(/<[^>]+>/g, ''))),
    answer: c, answerHtml: esc(c),
    solution: [
      `<b>Je repère le mot dans la phrase :</b> ${W(L[k])}.`,
      `<b>Je trouve sa classe :</b> ${CLASS_WHY[c]}`,
      `<b>Je vérifie son rôle et son sens</b> dans la phrase : ${W(L[k])} est ${UN[c]}.`,
      `<b>Réponse :</b> ${esc(c)}.`,
    ],
    hint: 'Est-ce un nom, un déterminant, un adjectif, un verbe, un pronom, un adverbe… ?', fallback: null,
  });
}
function pickCls(x, c, level) {
  const s = x.s, L = toks(s);
  const correct = L.map((t, k) => k).filter((k) => classOf(tagAt(s, L, k)) === c);
  const what = {};
  L.forEach((t, k) => { const c2 = classOf(tagAt(s, L, k)); if (t.word && c2 && c2 !== c) what[k] = UN[c2]; });
  const n = correct.length;
  const label = c === 'verbe' ? 'les verbes' : `les ${PLUR[c]}`;
  return base(id, x, {
    level, kind: 'pick', key: `20|pick|${c}|${s.id}`,
    instr: n > 1 ? `Clique sur tous ${label} (il y en a ${n}).` : `Clique sur ${{ nom: 'le nom', déterminant: 'le déterminant', adjectif: 'l\'adjectif', verbe: 'le verbe', pronom: 'le pronom', adverbe: 'l\'adverbe', préposition: 'la préposition' }[c]}.`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `${label} : ${plain(L)}`,
    pick: { mode: 'classe', label: UN[c], what, toks: pt(L), bold: [], correct, optional: [], verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: correct.map((k) => W(L[k])).join(', '),
    solution: [
      '<b>Je lis la phrase</b> et je prends les mots un par un.',
      `<b>Je cherche la classe :</b> ${CLASS_WHY[c]}`,
      `<b>Je relève :</b> ${correct.map((k) => W(L[k])).join(', ')}.`,
      '<b>Je vérifie le rôle</b> de chaque mot dans la phrase.',
    ],
    hint: CLASS_WHY[c].replace(/<[^>]+>/g, ''), fallback: null,
  });
}
function precise(x, k, level, rng) {
  const s = x.s, L = toks(s), t = L[k], tg = tagAt(s, L, k), good = preciseOf({ ...t, tag: tg });
  let pool;
  if (isDetTag(tg)) pool = DETS;
  else if (tg === 'N' || tg === 'NP') pool = ['nom commun', 'nom propre', 'adjectif', 'verbe conjugué'];
  else pool = ['pronom personnel', 'déterminant possessif', 'article défini', 'nom commun'];
  const opts = shuffle(rng, [good, ...shuffle(rng, pool.filter((p) => p !== good)).slice(0, 3)]);
  const why = isDetTag(tg) ? DET_WHY[detCat({ ...t, tag: tg })] : tg === 'NP' ? 'Le <b>nom propre</b> commence par une majuscule : il désigne une personne, un lieu… unique.' : tg === 'N' ? 'Le <b>nom commun</b> désigne une personne, un animal, une chose ; il a un déterminant.' : 'Le <b>pronom personnel</b> remplace un nom ou désigne une personne (je, tu, il, nous, le, lui…).';
  return base(id, x, {
    level, kind: 'choice', key: `20|prec|${s.id}|${k}`,
    instr: 'Indique précisément la classe du mot en gras.',
    q: `<span class="phrase">${bold(L, [k])}</span>`, qPlain: `Classe précise de « ${t.w} » : ${plain(L)}`,
    choices: opts, correct: [opts.indexOf(good)], choiceMsgs: opts.map((o) => (o === good ? null : why.replace(/<[^>]+>/g, ''))),
    answer: good, answerHtml: esc(good),
    solution: [
      `<b>Je repère le mot :</b> ${W(t)}.`,
      `<b>Je trouve sa classe :</b> ${esc(classOf(tg))}.`,
      `<b>Je précise :</b> ${why}`,
      `<b>Réponse :</b> ${esc(good)}.`,
    ],
    hint: 'Trouve d\'abord la classe, puis précise : article ou déterminant ? nom commun ou nom propre ?', fallback: null,
  });
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank();
  for (const x of SENTENCES) {
    const s = x.s, L = toks(s), full = isFull(s);
    if (full) {
      const present = new Set(L.map((t, k) => classOf(tagAt(s, L, k))).filter(Boolean));
      for (const c of MAIN) if (present.has(c)) B.push(['nom', 'verbe', 'adjectif'].includes(c) ? 2 : 3, 'pick', { x, c, kind: 'pick' });
    }
    if (s.text.length > 150) continue;
    L.forEach((t, k) => {
      const tg = tagAt(s, L, k), c = classOf(tg);
      if (!c || !MAIN.includes(c)) return;
      if (!full && !['déterminant', 'adverbe', 'verbe', 'pronom'].includes(c)) return;
      if (full || (k + s.text.length) % 3 === 0) B.push(['nom', 'verbe', 'déterminant', 'adjectif'].includes(c) ? 1 : 2, 'cls', { x, k, kind: 'cls' });
      if (full && (isDetTag(tg) || tg === 'N' || tg === 'NP' || tg === 'PRP')) B.push(3, 'prec', { x, k, kind: 'prec' });
    });
  }
  BANK = B;
  return B;
}
const WT = { 1: { cls: 1 }, 2: { cls: 1, pick: 2 }, 3: { prec: 2, pick: 1 } };
function make(it, level, rng) {
  if (it.kind === 'cls') return clsChoice(it.x, it.k, level, rng);
  if (it.kind === 'pick') return pickCls(it.x, it.c, level);
  return precise(it.x, it.k, level, rng);
}
export function random(level, rng = Math.random) { return make(drawFrom(bank(), WT, level, rng), level, rng); }
export function model() {
  const it = bank()[2].pick.find((i) => i.c === 'adjectif' && i.x.s.ex === 200) || bank()[2].pick[0];
  return make(it, 2, () => 0.3);
}
export const all = () => allFrom(bank(), make);
