// Fabrique des notions sur les FONCTIONS (07, 10, 13, 17, 18, 21, 22).
// Les groupes sont annotés dans le corpus : [ … ]S, [ … ]COD, [ … ]COI, [ … ]ATT, [ … ]CCL/CCT/CCM, [ … ]CDN, [ … ]EPI.
import { SENTENCES, toks, renderToks, plain, sourceHtml, between } from '../textes.js';
import { conjugate } from '../conj.js';
import { q, esc, shuffle, pick, cap } from '../lib.js';
import { drawFrom, newBank, sentenceChoice, allFrom } from './common.js';

export const FN = {
  S: { short: 'sujet', long: 'groupe sujet (GS)' },
  COD: { short: 'COD', long: 'complément d\'objet direct (COD)' },
  COI: { short: 'COI', long: 'complément d\'objet indirect (COI)' },
  ATT: { short: 'attribut du sujet', long: 'attribut du sujet' },
  CCL: { short: 'CC de lieu', long: 'complément circonstanciel de lieu' },
  CCT: { short: 'CC de temps', long: 'complément circonstanciel de temps' },
  CCM: { short: 'CC de manière', long: 'complément circonstanciel de manière' },
  CDN: { short: 'complément du nom', long: 'complément du nom (CdN)' },
  EPI: { short: 'épithète', long: 'adjectif épithète' },
};
const ETAT = /^(être|paraître|sembler|devenir|rester|demeurer|avoir l'air|passer pour)$/;
const T = (L, a, b) => plain(L.slice(a, b + 1)).replace(/^[,\s]+|[,\s]+$/g, '');
const lowerIfDet = (s) => (/^(Le|La|Les|L’|Un|Une|Des|Ce|Cet|Cette|Ces|Mon|Ma|Mes|Son|Sa|Ses|Notre|Nos|Votre|Vos|Leur|Leurs|Toute|Tous|Toutes|Tout)\b/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s);

/** Tous les groupes d'une phrase : [début, fin, étiquette] (sujets compris). */
export function groupsOf(s) {
  return [...s.groups.map(([a, b]) => [a, b, 'S']), ...(s.marks || [])].sort((x, y) => x[0] - y[0] || y[1] - x[1]);
}
const words = (L, a, b) => { const out = []; for (let k = a; k <= b; k++) if (L[k].word) out.push(k); return out; };

/** Verbe auquel se rattache un groupe (le plus proche, hors du groupe). */
function verbOf(s, a, b) {
  const vs = s.verbs.filter((v) => v.i < a || v.i > b);
  if (!vs.length) return null;
  return vs.reduce((best, v) => (Math.abs(v.i - a) < Math.abs(best.i - a) ? v : best));
}
function subjText(s, L, v) { if (!v || v.g < 0) return ''; const [a, b] = s.groups[v.g]; return lowerIfDet(T(L, a, b)); }
function verbText(s, L, v) {
  if (!v) return '';
  let w = L[v.i].w;
  if (v.aux && v.pp !== undefined) w += ' ' + L[v.pp].w;
  if (/^(s'|se )/.test(v.inf) && L[v.i - 1]) w = L[v.i - 1].w.replace(/'/g, '’') + (L[v.i - 1].w.endsWith("'") ? '' : ' ') + w;
  return w.replace(/'/g, '’');
}
/** Le nom complété par un complément du nom qui commence en a : on saute les épithètes placées entre les deux. */
function nounBefore(s, a) {
  let j = a - 1;
  for (let guard = 0; guard < 4; guard++) { const e = (s.marks || []).find(([, d, l]) => l === 'EPI' && d === j); if (!e) break; j = e[0] - 1; }
  return j;
}
/** La question qui permet de trouver la fonction. */
export function question(s, L, [a, b, lab]) {
  const G = lowerIfDet(T(L, a, b)), v = verbOf(s, a, b), S = subjText(s, L, v), V = verbText(s, L, v);
  const first = L[a].w.toLowerCase();
  // Sujet « qui » (relative) : on pose la question avec le verbe seul.
  const SV = /^qui$/i.test(S) ? `« ${V} »` : `${cap(S)} ${V}`;
  if (lab === 'S') {
    // « Qui est-ce qui » se construit avec le verbe à la 3e personne du singulier.
    let V3 = V;
    if (v && v.pers !== '3s' && !/^(s'|se )/.test(v.inf)) { const c = conjugate(v.inf, v.tense || 'pr', '3s'); if (c?.form) V3 = c.form.replace(/'/g, '’'); }
    return `Qui est-ce qui ${V3} ? → <b>${esc(G)}</b>.`;
  }
  if (lab === 'COD') return `${esc(SV)} quoi (ou qui) ? → <b>${esc(G)}</b>. La réponse vient directement après le verbe, sans préposition.`;
  if (lab === 'COI') { const p = /^(à|au|aux)$/.test(first) ? 'à' : 'de'; return `${esc(SV)} ${p} qui ? ${p} quoi ? → <b>${esc(G)}</b>. Le complément est relié au verbe par une préposition (${esc(first)}).`; }
  if (lab === 'ATT') {
    const gn = /^(un|une|des|le|la|les|l'|mon|ma|son|sa|ce|cet|cette)$/i.test(first);
    return gn ? `${q(V)} est un verbe d'état : ${q(G)} dit qui est (ou ce qu'est) le sujet ${q(S)}. ${esc(cap(S))} ${esc(V)} quoi ? → ${q(G)} : c'est une identité du sujet.`
      : `${q(V)} est un verbe d'état : ${q(G)} donne une qualité au sujet ${q(S)}. ${esc(cap(S))} ${esc(V)} comment ? → ${q(G)}.`;
  }
  if (lab === 'CCL') return `${esc(SV)}… où ? → <b>${esc(G)}</b>. Je peux le déplacer ou le supprimer.`;
  if (lab === 'CCT') return `${esc(SV)}… quand ? → <b>${esc(G)}</b>. Je peux le déplacer ou le supprimer.`;
  if (lab === 'CCM') return `${esc(SV)}… comment ? → <b>${esc(G)}</b>. Je peux le déplacer ou le supprimer.`;
  if (lab === 'CDN') {
    const n = L[nounBefore(s, a)]?.w || '';
    const p = /^(à|au|aux)$/.test(first) ? 'à' : /^(de|d'|du|des)$/.test(first) ? 'de' : first;
    return `${q(n)} ${esc(p)} quoi ? ${esc(p)} qui ? → <b>${esc(G)}</b> complète le nom ${q(n)}. Je ne peux pas dire « très ${esc(G)} ».`;
  }
  if (lab === 'EPI') return `${q(G)} est un adjectif placé à côté du nom, dans le groupe nominal : il est <b>épithète</b>.`;
  return '';
}

/** Groupe verbal : du début du verbe (ne, pronoms) à la fin de la phrase. Phrases à un seul verbe, sujet devant. */
export function gvOf(x) {
  const s = x.s, L = toks(s);
  if (s.verbs.length !== 1 || s.verbs[0].g < 0) return null;
  const v = s.verbs[0], [a, b] = s.groups[v.g];
  if (a > v.i || L[0].w === '–' || L[0].w === '—') return null;
  if (L.some((t) => t.w === '-' || t.w === '?')) return null; // questions (« observe-t-il ») : GS et GV ne se découpent pas simplement
  const bt = between(L, s, v);
  if (bt.gap.length) return null;
  let start = v.i;
  while (start - 1 > b && L[start - 1].word) start--;
  let end = L.length - 1;
  while (end > v.i && !L[end].word) end--;
  if (L.slice(start, end + 1).some((t) => [':', ';', '«', '»', '–', '(', ')'].includes(t.w))) return null;
  return [start, end];
}

const base = (id, x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, viz: [], ...extra });
const hl = (L, a, b, cls = 'vb') => { const c = {}; for (let k = a; k <= b; k++) if (L[k].word) c[k] = cls; return c; };

/** Dernière étape de la correction, adaptée aux fonctions à distinguer. */
function verifyStep(options, lab = null) {
  const has = (...l) => l.every((x) => options.includes(x));
  if (lab === 'S') return '<b>Je vérifie :</b> le sujet répond à « Qui est-ce qui… ? » et commande l\'accord du verbe.';
  if (lab && (lab.startsWith('CC') || lab === 'CP')) return '<b>Je vérifie :</b> je peux déplacer ou supprimer un complément circonstanciel (complément de phrase) ; la phrase garde son sens de base.';
  if (lab === 'COI' && !has('CDN')) return '<b>Je vérifie :</b> le COI est relié au verbe par une préposition (à, de) ; je peux le remplacer par « lui », « leur », « y » ou « en ».';
  if (lab === 'COD' && !has('ATT')) return '<b>Je vérifie :</b> le COD suit le verbe sans préposition ; je peux le remplacer par « le », « la », « les ».';
  if (lab === 'CDN' && !has('COI') && !has('EPI')) return '<b>Je vérifie :</b> le complément du nom reste attaché au nom qu\'il complète ; je ne peux pas le déplacer seul.';
  if (has('EPI', 'CDN')) return '<b>Je vérifie :</b> je peux dire « très » devant un adjectif, pas devant un complément du nom.';
  if (has('EPI', 'ATT')) return '<b>Je vérifie :</b> l\'attribut est relié au sujet par un verbe d\'état ; l\'épithète est dans le groupe nominal, à côté du nom.';
  if (has('ATT', 'COD')) return '<b>Je vérifie :</b> après un verbe d\'état (être, sembler, devenir…), c\'est un attribut ; après un verbe d\'action, c\'est un COD.';
  if (has('COI', 'CDN')) return '<b>Je vérifie :</b> le COI complète le verbe et se remplace par « lui », « leur », « y » ou « en » ; le complément du nom reste attaché au nom.';
  if (options.includes('CP') || options.some((o) => o.startsWith('CC'))) return '<b>Je vérifie :</b> je peux déplacer ou supprimer un complément circonstanciel (complément de phrase) ; pas un complément du verbe ni un complément du nom.';
  return '<b>Je vérifie :</b> je relis la phrase avec la question posée.';
}

/** Choisis la fonction du groupe en gras. options : étiquettes proposées. */
export function fnChoice(id, x, g, options, level, rng, { labels = null, instr = 'Quelle est la fonction du groupe en gras ?' } = {}) {
  const s = x.s, L = toks(s), [a, b, lab] = g;
  const name = (l) => (labels ? labels[l] : FN[l].short);
  const correctName = name(lab);
  let opts = [lab, ...shuffle(rng, options.filter((o) => o !== lab && name(o) !== correctName))].slice(0, 4);
  opts = [...new Map(opts.map((o) => [name(o), o])).values()];
  opts = shuffle(rng, opts);
  const G = T(L, a, b);
  return base(id, x, {
    level, kind: 'choice', key: `${id}|fn|${s.id}|${a}-${b}`,
    instr, q: `<span class="phrase">${renderToks(L, { cls: hl(L, a, b) })}</span>`, qPlain: `Fonction de « ${G} » : ${plain(L)}`,
    choices: opts.map(name), correct: [opts.indexOf(lab)],
    choiceMsgs: opts.map((o) => (o === lab ? null : `Pose la bonne question : ${question(s, L, g).replace(/<[^>]+>/g, '')}`)),
    answer: correctName, answerHtml: esc(correctName),
    solution: [
      `<b>Je repère le groupe en gras :</b> ${q(esc(G))}.`,
      `<b>Je pose la bonne question :</b> ${question(s, L, g)}`,
      `<b>Je nomme la fonction :</b> ${esc(labels ? labels[lab] : FN[lab].long)}.`,
      verifyStep(options, lab),
    ],
    viz: [{ t: 'phrase', html: renderToks(L, { wrap: groupsOf(s).filter((x2) => x2[2] === lab || (x2[0] === a && x2[1] === b)).map(([c, d]) => [c, d, 'suj']) }), caption: `${G} : ${labels ? labels[lab] : FN[lab].long}` }],
    hint: 'Pose une question avec le verbe : qui ? quoi ? à qui ? où ? quand ? comment ?', fallback: null,
  });
}

/** Clique sur le groupe ayant la fonction lab. */
export function pickGroup(id, x, g, level, { name = null, instr = null } = {}) {
  const s = x.s, L = toks(s), [a, b, lab] = g;
  let correct = words(L, a, b);
  // « parfaitement uni », « très sombre » : l'adverbe qui précise l'adjectif peut être pris ou non.
  const INTENS = /^(très|trop|si|assez|plus|moins|bien|vraiment|parfaitement|particulièrement|tellement|beaucoup|extrêmement|toujours)$/i;
  const optional = [];
  if (lab === 'ATT' || lab === 'EPI') while (correct.length > 1 && (L[correct[0]].tag === 'ADV' || INTENS.test(L[correct[0]].w) || /ment$/i.test(L[correct[0]].w))) optional.push(correct.shift());
  const nm = name || FN[lab].long;
  return base(id, x, {
    level, kind: 'pick', key: `${id}|pick|${lab}|${s.id}|${a}`,
    instr: instr || `Clique sur ${/^[aeéiou]/i.test(nm) ? 'l\'' : 'le '}${nm}.`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `${cap(nm)} : ${plain(L)}`,
    pick: { mode: 'groupe', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct, optional, verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: esc(T(L, a, b)),
    solution: pickSteps(s, L, g, nm),
    viz: [{ t: 'phrase', html: renderToks(L, { wrap: [[a, b, 'suj']] }), caption: nm }],
    hint: `Pose la question : ${question(s, L, g).replace(/→.*$/, '').replace(/<[^>]+>/g, '')}`,
    fallback: `Prends tout le groupe, du premier au dernier mot.`,
  });
}

/** Correction en 4 étapes, dans l'ordre de « Ma méthode » de la notion. */
function pickSteps(s, L, g, nm) {
  const [a, b, lab] = g, G = T(L, a, b);
  if (lab === 'ATT') {
    const v = verbOf(s, a, b);
    return [
      `<b>Je repère le sujet :</b> ${q(esc(subjText(s, L, v)))}.`,
      `<b>Je cherche le verbe d'état :</b> ${q(esc(verbText(s, L, v)))}.`,
      `<b>Je repère l'attribut du sujet :</b> ${question(s, L, g)}`,
      `<b>Je vérifie :</b> l'attribut ${q(esc(G))} donne une information sur le sujet ; s'il est un adjectif, il s'accorde avec lui.`,
    ];
  }
  if (lab.startsWith('CC')) {
    const v = verbOf(s, a, b);
    return [
      `<b>Je repère le groupe sujet et le verbe :</b> ${q(esc(subjText(s, L, v)))} → ${q(esc(verbText(s, L, v)))}.`,
      `<b>Je pose la question :</b> ${question(s, L, g).replace(/ Je peux le déplacer ou le supprimer\./, '')}`,
      `<b>Je prends tout le groupe :</b> ${q(esc(G))} : ${esc(nm)}.`,
      `<b>Je vérifie :</b> je peux le déplacer ou le supprimer, la phrase garde son sens de base.`,
    ];
  }
  return [
    `<b>Je repère le verbe conjugué</b> de la phrase.`,
    `<b>Je pose la question :</b> ${question(s, L, g)}`,
    `<b>Je prends tout le groupe :</b> ${q(esc(G))}.`,
    `<b>Je nomme :</b> ${esc(nm)}.`,
  ];
}

/** Clique sur le mot que complète le groupe en gras (nom pour le CdN, verbe pour le COD / COI). */
export function pickHead(id, x, g, level) {
  const s = x.s, L = toks(s), [a, b, lab] = g;
  let head, why;
  if (lab === 'CDN') {
    const n = nounBefore(s, a);
    head = [n]; why = n === a - 1 ? `Le complément du nom complète le nom placé juste avant : ${q(L[n].w)}.` : `Le complément du nom complète le nom ${q(L[n].w)} (l'adjectif placé entre les deux ne compte pas).`;
  }
  else { const v = verbOf(s, a, b); head = [v.i, ...(v.aux && v.pp !== undefined ? [v.pp] : [])]; why = `Le ${FN[lab].short} complète le verbe ${q(verbText(s, L, v))}.`; }
  return base(id, x, {
    level, kind: 'pick', key: `${id}|head|${s.id}|${a}`,
    instr: 'Clique sur le mot que complète le groupe en gras.',
    q: `<span class="phrase">${renderToks(L, { cls: hl(L, a, b) })}</span>`, qPlain: `Mot complété par « ${T(L, a, b)} » : ${plain(L)}`,
    pick: { mode: 'tete', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: words(L, a, b), correct: head.slice(0, 1), optional: head.slice(1), verb: null, ecran: [] },
    answer: String(head[0]), answerHtml: esc(L[head[0]].w),
    solution: [
      `<b>Je repère le groupe en gras :</b> ${q(esc(T(L, a, b)))}.`,
      `<b>Je pose la bonne question :</b> ${question(s, L, g)}`,
      `<b>Je trace la flèche</b> vers le mot complété : ${why}`,
      `<b>Je nomme :</b> ${lab === 'CDN' ? 'complément du nom (CdN)' : 'complément du verbe (CV)'}.`,
    ],
    viz: [], hint: lab === 'CDN' ? 'Regarde le nom juste avant le groupe en gras.' : 'Cherche le verbe de la phrase.', fallback: 'Cherche le nom ou le verbe que le groupe précise.',
  });
}

/** Sans le complément circonstanciel : quelle phrase reste correcte ? */
export function suppressCC(id, x, g, level, rng) {
  const s = x.s, L = toks(s), [a, b] = g;
  const cut = (c, d) => { const out = L.filter((_, k) => k < c || k > d).map((t) => ({ ...t })); if (out[0]?.w === ',') out.shift(); if (out[0]) out[0] = { ...out[0], w: cap(out[0].w), sp: false }; return plain(out).replace(/\s+,/g, ',').replace(/,\s*\./, '.').replace(/,,/g, ','); };
  const withoutCC = cut(a, b + (L[b + 1]?.w === ',' ? 1 : 0));
  const others = groupsOf(s).filter(([c, d, l]) => ['COD', 'COI', 'S', 'ATT'].includes(l));
  const opts = [{ text: withoutCC, ok: true }, ...others.slice(0, 2).map(([c, d, l]) => ({ text: cut(c, d), why: `Sans le ${FN[l].short}, la phrase perd son sens : on ne peut pas le supprimer.` }))];
  if (opts.length < 3) opts.push({ text: plain(L), why: 'C\'est la phrase de départ.' });
  return sentenceChoice(base(id, x, {
    level, key: `${id}|supp|${s.id}|${a}`,
    instr: 'Je supprime le complément circonstanciel : quelle phrase obtiens-je ?',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Sans le CC : ${plain(L)}`,
    answer: withoutCC, answerHtml: esc(withoutCC),
    solution: [
      `<b>Je repère le complément circonstanciel :</b> ${q(esc(T(L, a, b)))} (${FN[g[2]].short}).`,
      '<b>Je le supprime :</b> la phrase garde son sens de base.',
      `<b>Résultat :</b> ${esc(withoutCC)}`,
      '<b>Je retiens :</b> les CC peuvent être déplacés ou supprimés ; le sujet, le COD et le COI non.',
    ],
    hint: 'Le complément circonstanciel répond à où ? quand ? comment ?', fallback: null,
  }), opts, rng);
}

/** Clique sur le verbe d'état. */
export function pickEtat(id, x, level) {
  const s = x.s, L = toks(s), att = (s.marks || []).find((m) => m[2] === 'ATT');
  const v = verbOf(s, att[0], att[1]);
  const correct = [v.i], optional = v.aux && v.pp !== undefined ? [v.pp] : [];
  return base(id, x, {
    level, kind: 'pick', key: `${id}|etat|${s.id}`,
    instr: 'Clique sur le verbe d\'état.',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Verbe d'état : ${plain(L)}`,
    pick: { mode: 'verbe', toks: L.map((t) => ({ w: t.w, sp: t.sp, word: t.word })), bold: [], correct, optional, verb: null, ecran: [] },
    answer: String(v.i), answerHtml: esc(verbText(s, L, v)),
    solution: [
      `<b>Je repère le sujet :</b> ${q(esc(subjText(s, L, v)))}.`,
      `<b>Je cherche le verbe d'état :</b> être, paraître, sembler, devenir, rester, demeurer, avoir l'air… → ${q(esc(verbText(s, L, v)))}.`,
      `<b>Je repère l'attribut du sujet :</b> ${q(esc(T(L, att[0], att[1])))}.`,
      '<b>Astuce :</b> je peux remplacer le verbe d\'état par « être ».',
    ],
    viz: [], hint: 'Être, paraître, sembler, devenir, rester, demeurer… sont des verbes d\'état.', fallback: 'Le verbe d\'état relie le sujet à son attribut.',
  });
}

/** Banque générique : pour chaque phrase, les groupes d'étiquettes voulues. */
export function makeFnNotion(id, cfg) {
  let BANK = null;
  function bank() {
    if (BANK) return BANK;
    const B = newBank();
    for (const x of SENTENCES) cfg.collect(x, B);
    BANK = B;
    return B;
  }
  const random = (level, rng = Math.random) => cfg.make(drawFrom(bank(), cfg.W, level, rng), level, rng);
  const model = () => { const B = bank(); const it = cfg.modelPick ? cfg.modelPick(B) : (B[1][Object.keys(B[1])[0]] || [])[0]; return cfg.make(it, 2, () => 0.3); };
  const all = () => allFrom(bank(), cfg.make);
  return { bank, random, model, all };
}
export { verbOf, T, words, ETAT };
