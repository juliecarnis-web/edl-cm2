// Outils sur la phrase : forme (affirmative / négative), type, transformations (négation, question).
// Les transformations travaillent sur la liste des mots annotés et sont vérifiées par les tests.
import { toks, plain, between } from './textes.js';
import { cap } from './lib.js';

export const NEG_WORDS = new Set(['pas', 'plus', 'jamais', 'rien', 'personne', 'aucun', 'aucune', 'ni', 'guère', 'point', 'nullement']);
const CLITICS = new Set(['me', 'te', 'se', 'le', 'la', 'les', 'lui', 'leur', 'y', 'en', 'nous', 'vous', "m'", "t'", "s'", "l'"]);
const ELIDE = { je: "j'", me: "m'", te: "t'", se: "s'", le: "l'", la: "l'", ne: "n'", de: "d'", que: "qu'" };
const UNELIDE = { "j'": 'je', "m'": 'me', "t'": 'te', "s'": 'se', "n'": 'ne', "d'": 'de', "qu'": 'que' };
export const VOWEL = /^([aeiouyéèêëàâîïôûœæ]|h(abit|ésit|érit|umi|onor|eur|ist|iv|ui|ôt))/i;
const ADV = /^(enfin|encore|souvent|toujours|bien|déjà|aussitôt|ensuite|alors|beaucoup|vite|longtemps|soudain|parfois|ici|là|aussi|même|trop|très|peu)$|ment$/i;
const NO_ARTICLE_CHANGE = new Set(['être', 'devenir', 'sembler', 'paraître', 'rester', 'demeurer']);
const W = (w, sp = true) => ({ w, sp, word: true });

/** Indices des mots de la négation : ne / n' + pas, plus, jamais… */
export function negation(L) {
  const ne = [], words = [];
  L.forEach((t, k) => { if (t.word && /^(ne|n')$/i.test(t.w)) ne.push(k); });
  // chaque « ne » va avec le premier mot de négation qui suit de près le verbe (« faire les cent pas » n'est pas une négation)
  for (const n of ne) {
    for (let j = n + 1; j < Math.min(L.length, n + 7); j++) {
      const w = L[j].w.toLowerCase();
      if (L[j].word && NEG_WORDS.has(w) && !(w === 'personne' && /^(la|une|cette|chaque)$/i.test(L[j - 1]?.w || ''))) { words.push(j); if (w !== 'ni') break; }
      if (!L[j].word && L[j].w !== ',' ) break;
    }
  }
  // « personne ne », « rien ne » : le mot de négation est placé avant ne
  L.forEach((t, k) => { const w = t.w.toLowerCase(); if ((w === 'personne' || w === 'rien') && L[k + 1] && /^(ne|n')$/i.test(L[k + 1].w) && !words.includes(k)) words.push(k); });
  return { ne, words: words.sort((a, b) => a - b) };
}
/** 'négative', 'affirmative' ou null (« ne… que » seul : restriction, on écarte). */
export function formOf(L) {
  const { ne, words } = negation(L);
  if (!ne.length) return 'affirmative';
  return words.length ? 'négative' : null;
}

/** Corrige les élisions après une transformation (je aime → j'aime, n' + consonne → ne…). */
export function fixElision(L) {
  for (let k = 0; k < L.length - 1; k++) {
    const t = L[k], n = L.slice(k + 1).find((x) => x.w !== '');
    if (!t.word || !n || !n.word) continue;
    const lw = t.w.toLowerCase();
    if (ELIDE[lw] && VOWEL.test(n.w)) { t.w = t.w[0] === t.w[0].toUpperCase() ? cap(ELIDE[lw]) : ELIDE[lw]; n.sp = false; }
    else if (UNELIDE[lw] && !VOWEL.test(n.w)) { t.w = t.w[0] === t.w[0].toUpperCase() ? cap(UNELIDE[lw]) : UNELIDE[lw]; n.sp = true; }
  }
  return L;
}
export const text = (L) => plain(L.filter((t) => t.w !== '')).replace(/\s+([,.])/g, '$1');

/** Début du verbe (ses pronoms compléments compris) : là où se place « ne ». */
function clitStart(L, s, v) {
  const [, b] = s.groups[v.g] || [-1, -1];
  let k = v.i;
  while (k - 1 > b && L[k - 1].word && CLITICS.has(L[k - 1].w.toLowerCase())) k--;
  return k;
}

/** Verbes à transformer : tous les verbes conjugués d'une phrase simple (pas d'impératif, de « qui », de verbe signalé). */
export function simpleVerbs(s) {
  const vs = s.verbs;
  if (!vs.length || vs.some((v) => v.x || v.rel || v.tense === 'imper' || v.g < 0 || ['subj', 'cond'].includes(v.tense))) return null;
  const L = toks(s);
  if (vs.some((v) => s.groups[v.g][0] > v.i || L[v.i + 1]?.w === '-')) return null; // pas d'inversion
  return vs;
}

/**
 * Phrase négative (ne… pas) : variante 'ok' et pièges.
 * opts.only : ne transformer que le 1er verbe ; opts.noNe ; opts.before (pas avant le verbe) ; opts.keepArticle ; opts.noElide
 */
export function toNegative(x, opts = {}) {
  const s = x.s, vs = simpleVerbs(s);
  if (!vs || formOf(toks(s)) !== 'affirmative') return null;
  // « ne… pas enfin », « ne… pas déjà », « ne… pas encore » : négations maladroites, on écarte ces phrases.
  if (/\b(enfin|déjà|encore|aussi|quelque chose|quelqu['’]un)\b/i.test(s.text)) return null;
  let L = toks(s).map((t) => ({ ...t }));
  const ins = []; // [index avant lequel insérer, token]
  const repl = {};
  let changedArticle = false;
  for (const [n, v] of vs.entries()) {
    if (opts.only && n > 0) break;
    const start = clitStart(L, s, v);
    if (!opts.noNe) ins.push([opts.before ? start : start, W('ne')]);
    if (opts.before) ins.push([start, W('pas')]); // « ne pas l'attend » : faute typique (pas devant le verbe)
    else ins.push([v.i + 1, W('pas')]);
    if (!NO_ARTICLE_CHANGE.has(v.inf.replace(/^(s'|se )/, '')) && !opts.keepArticle) {
      let k = v.i + 1;
      if (v.aux && v.pp !== undefined) k = v.pp + 1;
      while (L[k] && L[k].word && ADV.test(L[k].w)) k++;
      const w = L[k]?.w.toLowerCase();
      if (['un', 'une', 'des', 'du'].includes(w)) { repl[k] = 'de'; changedArticle = true; }
      else if (w === 'de' && /^(la|l')$/i.test(L[k + 1]?.w || '')) { repl[k] = 'de'; repl[k + 1] = ''; changedArticle = true; }
    }
  }
  for (const [k, w] of Object.entries(repl)) L[k] = { ...L[k], w };
  const out = [];
  L.forEach((t, k) => { for (const [i, tok] of ins) if (i === k) out.push({ ...tok }); out.push(t); });
  if (!opts.noElide) fixElision(out);
  return { L: out, changedArticle, nVerbs: vs.length };
}

/** Phrase affirmative (on enlève ne / n' et pas). Seulement pour « ne… pas » sans « de » qui suit. */
export function toAffirmative(x, opts = {}) {
  const L0 = toks(x.s), neg = negation(L0);
  if (formOf(L0) !== 'négative') return null;
  if (neg.words.some((k) => L0[k].w.toLowerCase() !== 'pas')) return null;
  if (neg.words.some((k) => /^(de|d')$/i.test(L0[k + 1]?.w || ''))) return null;
  if (L0.some((t, k) => t.w === 'non' && L0[k + 1]?.w === 'plus')) return null;
  if (L0.some((t, k) => t.w.toLowerCase() === 'pas' && /^(encore|du tout)$/i.test(L0[k + 1]?.w || ''))) return null; // « pas encore » → « déjà » : hors règle
  const drop = new Set();
  const pairs = neg.ne.map((n, i) => [n, neg.words[i]]);
  pairs.forEach(([n, w], i) => { if (opts.only && i > 0) return; if (!opts.keepNe) drop.add(n); if (!opts.keepPas) drop.add(w); });
  const L = [];
  L0.forEach((t, k) => { if (drop.has(k)) return; const c = { ...t }; if (drop.has(k - 1) && /'$/.test(L0[k - 1].w)) c.sp = true; L.push(c); });
  fixElision(L);
  return { L, nNeg: pairs.length };
}

/** Type de la phrase d'après la ponctuation finale et les verbes ; null si la phrase est ambiguë. */
export function typeOf(s) {
  const L = toks(s).filter((t) => !['»', '«', '"'].includes(t.w));
  const marks = L.filter((t) => ['?', '!'].includes(t.w));
  const last = [...L].reverse().find((t) => !t.word)?.w;
  if (marks.length > 1 || (marks.length === 1 && marks[0] !== L[L.length - 1])) return null;
  if (s.verbs.some((v) => v.tense === 'imper' && !v.x)) return last === '?' ? null : 'impérative';
  if (last === '?') return 'interrogative';
  if (last === '!') return 'exclamative';
  if (last === '.') return 'déclarative';
  return null;
}

// ───────── Questions ─────────
const PRO_SUBJ = new Set(['il', 'elle', 'on', 'ils', 'elles', 'nous', 'vous', 'tu']);
const LOWER_FIRST = /^(le|la|les|l'|un|une|des|du|ce|cet|cette|ces|son|sa|ses|mon|ma|mes|ton|ta|tes|notre|nos|votre|vos|leur|leurs|il|ils|elle|elles|on|tu|nous|vous|deux|trois|tous|toutes|chaque|tout|depuis|dès|pendant|après|avant|malgré|dans|chez|au|aux|à|en|pour|une|demain|hier|ce)$/i;
/** Phrase déclarative à un seul verbe simple, sujet devant, terminée par un point. */
export function questionable(x) {
  const s = x.s, vs = simpleVerbs(s);
  if (!vs || vs.length !== 1 || vs[0].aux || !['pr', 'imp', 'ps', 'fut'].includes(vs[0].tense)) return null;
  const L = toks(s);
  if (typeOf(s) !== 'déclarative' || formOf(L) !== 'affirmative') return null;
  if (L[0].w === '–' || L[0].w === '—' || L.some((t) => t.w === '«' || t.w === ':' || t.w === ';')) return null;
  if (/^(et|mais|puis|car|or|donc|ni|ou)$/i.test(L[0].w)) return null;
  const v = vs[0], [a, b] = s.groups[v.g];
  if (L.slice(a, b + 1).some((t) => t.w === ',')) return null;
  if (v.pers === '1s' || L.slice(a, b + 1).some((t) => t.word && /^(je|j')$/i.test(t.w))) return null;
  return v;
}
const lowerFirst = (L) => { if (L[0] && LOWER_FIRST.test(L[0].w)) L[0] = { ...L[0], w: L[0].w.toLowerCase() }; return L; };
const endQ = (L) => { const k = L.length - 1; return [...L.slice(0, k), { w: '?', sp: true, word: false }]; };

/** Pronom de reprise pour l'inversion complexe. */
export function repriseOf(s, v) {
  const [a, b, fem] = s.groups[v.g];
  return v.pers === '3p' ? (fem ? 'elles' : 'ils') : v.pers === '3s' ? (fem ? 'elle' : 'il') : { '1p': 'nous', '2p': 'vous', '2s': 'tu' }[v.pers];
}
/** Verbe + pronom inversé : « accordent-ils », « accorde-t-il », « prend-il ». */
export function inverted(verb, pro) {
  const t = /[ae]$/i.test(verb) && /^(il|elle|on)$/.test(pro) ? '-t-' : '-';
  return `${verb}${t}${pro}`;
}

export function questionForms(x) {
  const v = questionable(x);
  if (!v) return null;
  const s = x.s, L = toks(s), [a, b] = s.groups[v.g];
  const subjPro = a === b && PRO_SUBJ.has(L[a].w.toLowerCase());
  // intonation
  const into = endQ(L.map((t) => ({ ...t })));
  // est-ce que
  let ecqL;
  if (a > 0 && L[a - 1].w === ',') {
    // « Pierre après pierre, est-ce qu'ils bâtirent… ? » : est-ce que se place devant le sujet
    const e = endQ(L.map((t) => ({ ...t })));
    const subj = { ...e[a], w: LOWER_FIRST.test(e[a].w) ? e[a].w.toLowerCase() : e[a].w, sp: !VOWEL.test(e[a].w) };
    ecqL = [...e.slice(0, a), W('est-ce'), W(VOWEL.test(e[a].w) ? "qu'" : 'que'), subj, ...e.slice(a + 1)];
  } else {
    const ecq = lowerFirst(endQ(L.map((t) => ({ ...t }))));
    ecqL = [W('Est-ce', false), W(VOWEL.test(ecq[0].w) ? "qu'" : 'que'), { ...ecq[0], sp: !VOWEL.test(ecq[0].w) }, ...ecq.slice(1)];
  }
  // inversion
  const pro = subjPro ? L[a].w.toLowerCase() : repriseOf(s, v);
  const vw = L[v.i].w;
  const invWord = inverted(vw, pro);
  let inv = L.map((t, k) => (k === v.i ? { ...t, w: invWord } : { ...t }));
  if (subjPro) { inv = inv.filter((_, k) => k !== a); if (a === 0) inv[0] = { ...inv[0], w: cap(inv[0].w), sp: false }; }
  inv = endQ(inv);
  return { v, pro, subjPro, invWord, forms: { intonation: into, 'est-ce que': ecqL, inversion: inv }, vi: subjPro && a < v.i ? v.i - 1 : v.i };
}
/** Forme d'une question existante : 'inversion', 'est-ce que' ou 'intonation'. */
export function questionKind(L) {
  if (L.some((t) => /^est-ce$/i.test(t.w))) return 'est-ce que';
  if (L.some((t, k) => t.w === '-' && L[k - 1]?.word && L[k + 1]?.word)) return 'inversion';
  return 'intonation';
}
