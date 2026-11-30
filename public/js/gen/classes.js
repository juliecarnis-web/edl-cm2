// Outils partagés par les notions sur les CLASSES DE MOTS (03, 04, 11, 15, 20).
// Les classes sont annotées mot à mot dans le corpus : mot/N, mot/ADJ, mot/DA… (voir corpus/GUIDE.md).
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { q, esc, shuffle } from '../lib.js';

export const DET_CAT = {
  DA: 'article défini', DI: 'article indéfini', DPA: 'article partitif', DPO: 'déterminant possessif',
  DDE: 'déterminant démonstratif', DNU: 'déterminant numéral', DIND: 'déterminant indéfini', DIN: 'déterminant interrogatif ou exclamatif',
};
export const CONTRACTED = { au: 'à + le', aux: 'à + les', du: 'de + le', des: 'de + les' };
const lw = (t) => t.w.toLowerCase();
export const isDetTag = (tag) => !!tag && tag[0] === 'D';
/** Catégorie précise d'un déterminant (article défini contracté compris). */
export function detCat(t) {
  if (t.tag === 'DA' && CONTRACTED[lw(t)]) return 'article défini contracté';
  return DET_CAT[t.tag];
}
export const DET_WHY = {
  'article défini': '<b>le, la, l\', les</b> : article défini. On parle d\'un être ou d\'une chose précis, que l\'on connaît.',
  'article défini contracté': '<b>au, aux, du, des</b> peuvent être des articles définis contractés : <i>au</i> = à + le, <i>aux</i> = à + les, <i>du</i> = de + le, <i>des</i> = de + les.',
  'article indéfini': '<b>un, une, des</b> : article indéfini. On parle d\'un être ou d\'une chose non précisés. <i>des</i> est le pluriel de <i>un / une</i>.',
  'article partitif': '<b>du, de la, de l\'</b> : article partitif. On parle d\'une partie d\'une chose que l\'on ne compte pas (<i>du grain, de l\'eau</i>).',
  'déterminant possessif': '<b>mon, ton, son, ma, ta, sa, mes, tes, ses, notre, votre, leur, nos, vos, leurs</b> : déterminant possessif. Il indique à qui appartient la chose.',
  'déterminant démonstratif': '<b>ce, cet, cette, ces</b> : déterminant démonstratif. Il montre, il désigne.',
  'déterminant numéral': '<b>deux, trois, dix, cent…</b> : déterminant numéral. Il indique le nombre exact.',
  'déterminant indéfini': '<b>chaque, plusieurs, quelques, aucun, tout…</b> : déterminant indéfini. Il indique une quantité imprécise.',
  'déterminant interrogatif ou exclamatif': '<b>quel, quelle, quels, quelles</b> : déterminant interrogatif ou exclamatif.',
};

// ───── Les 9 classes (mémo de la notion 20) ─────
export const CLASS9 = ['nom', 'déterminant', 'adjectif', 'verbe', 'pronom', 'préposition', 'conjonction', 'adverbe', 'interjection'];
export function classOf(tag) {
  if (!tag) return null;
  if (tag === 'N' || tag === 'NP') return 'nom';
  if (tag === 'ADJ') return 'adjectif';
  if (tag === 'V' || tag === 'INF' || tag === 'PPA') return 'verbe';
  if (isDetTag(tag)) return 'déterminant';
  if (tag === 'PRO' || tag === 'PRP' || tag === 'PRR') return 'pronom';
  if (tag === 'ADV') return 'adverbe';
  if (tag === 'PREP') return 'préposition';
  if (tag === 'CCO' || tag === 'CSU') return 'conjonction';
  if (tag === 'INT') return 'interjection';
  return null;
}
export const UN = { nom: 'un nom', déterminant: 'un déterminant', adjectif: 'un adjectif', verbe: 'un verbe', pronom: 'un pronom', préposition: 'une préposition', conjonction: 'une conjonction', adverbe: 'un adverbe', interjection: 'une interjection' };
export const PLUR = { nom: 'noms', déterminant: 'déterminants', adjectif: 'adjectifs', verbe: 'verbes conjugués', pronom: 'pronoms', préposition: 'prépositions', conjonction: 'conjonctions', adverbe: 'adverbes', interjection: 'interjections' };
export const CLASS_WHY = {
  nom: 'Le <b>nom</b> désigne une personne, un animal, une chose ou une idée. On peut mettre un déterminant devant (<i>le, un…</i>).',
  déterminant: 'Le <b>déterminant</b> se place devant le nom. Il indique son genre et son nombre.',
  adjectif: 'L\'<b>adjectif</b> donne une qualité au nom. Il s\'accorde avec lui. Je peux dire « très » devant.',
  verbe: 'Le <b>verbe</b> exprime une action ou un état. Il change quand on change le temps de la phrase.',
  pronom: 'Le <b>pronom</b> remplace un nom ou un groupe nominal (<i>il, elle, nous, le, lui, qui…</i>).',
  préposition: 'La <b>préposition</b> est un petit mot invariable qui introduit un complément (<i>à, de, dans, pour, avec, sous…</i>).',
  conjonction: 'La <b>conjonction</b> relie des mots ou des propositions (<i>et, mais, ou, donc, quand…</i>).',
  adverbe: 'L\'<b>adverbe</b> est invariable. Il précise le sens d\'un verbe, d\'un adjectif ou d\'un autre adverbe (<i>très, souvent, lentement…</i>).',
  interjection: 'L\'<b>interjection</b> exprime une émotion (<i>Oh ! Hélas ! Aïe !</i>).',
};
export const PRECISE = { N: 'nom commun', NP: 'nom propre', ADJ: 'adjectif', V: 'verbe conjugué', INF: 'verbe à l\'infinitif', PPA: 'participe passé', PRP: 'pronom personnel', PRO: 'pronom', PRR: 'pronom relatif', ADV: 'adverbe', PREP: 'préposition', CCO: 'conjonction de coordination', CSU: 'conjonction de subordination', INT: 'interjection' };
export const preciseOf = (t) => (isDetTag(t.tag) ? detCat(t) : PRECISE[t.tag]);

const SUBJ_PRO = new Set(['je', "j'", 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles']);
/** Étiquette d'un mot ; les pronoms sujets seuls (annotés [il]S) comptent comme pronoms personnels. */
export function tagAt(s, L, k) {
  const t = L[k];
  if (t.tag) return t.opt ? null : t.tag;
  if (t.word && SUBJ_PRO.has(lw(t)) && s.groups.some(([a, b]) => a === k && b === k)) return 'PRP';
  return null;
}
/** Phrase entièrement étiquetée (chaque mot a sa classe) : on peut demander « tous les … ». */
export const isFull = (s) => toks(s).every((t, k, L) => !t.word || tagAt(s, L, k));

export const base = (id, x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, viz: [], ...extra });
export const pt = (L) => L.map((t) => ({ w: t.w, sp: t.sp, word: t.word }));
export const bold = (L, ks) => renderToks(L, { cls: Object.fromEntries(ks.map((k) => [k, 'vb'])) });
export const W = (t) => q(esc(t.w.replace(/'/g, '’')));

/** « Clique sur tous les … » : cls = classe (parmi CLASS9) ou test(tag, t). */
export function pickClass(id, x, level, { test, label, labelPl, key, what = null, optional = [] }) {
  const s = x.s, L = toks(s);
  const correct = L.map((t, k) => k).filter((k) => L[k].word && !optional.includes(k) && test(tagAt(s, L, k), L[k]));
  const wh = what || Object.fromEntries(L.map((t, k) => [k, classOf(tagAt(s, L, k))]).filter(([k, c]) => c && !correct.includes(Number(k))).map(([k, c]) => [k, UN[c]]));
  const n = correct.length;
  return base(id, x, {
    level, kind: 'pick', key,
    instr: n > 1 ? `Clique sur les ${n} ${labelPl}.` : `Clique sur ${label}.`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `${labelPl} : ${plain(L)}`,
    pick: { mode: 'classe', label, what: wh, toks: pt(L), bold: [], correct, optional, verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: correct.map((k) => W(L[k])).join(', '),
  });
}

/** Mots d'une phrase sans un mot (pour replacer un adverbe, par ex.). */
export const without = (L, k) => L.filter((_, j) => j !== k).map((t, j, A) => ({ ...t, sp: j === 0 ? false : t.sp }));
export const capFirst = (L) => L.map((t, j) => (j === 0 && t.word ? { ...t, w: t.w.charAt(0).toUpperCase() + t.w.slice(1) } : t));
export function choiceFrom(names, correct, rng, n = 4) {
  return shuffle(rng, [correct, ...shuffle(rng, names.filter((x) => x !== correct)).slice(0, n - 1)]);
}
export { SENTENCES, toks, renderToks, plain, q, esc, shuffle };
