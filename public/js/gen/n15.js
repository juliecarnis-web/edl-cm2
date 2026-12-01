// 15 — J'utilise les adverbes.
import { SENTENCES, toks, renderToks, plain, q, esc, shuffle, base, pt, bold, W, tagAt, classOf, UN, isFull, without, capFirst, CLASS_WHY } from './classes.js';
import { ADVERBES } from '../content/lexique.js';
import { drawFrom, newBank, allFrom, sentenceChoice } from './common.js';

export const id = '15';
const HEADCLS = { V: 'un verbe', ADJ: 'un adjectif', ADV: 'un autre adverbe' };
const HEADWHY = { V: 'il précise le sens du verbe (comment ? quand ? combien de fois ?)', ADJ: 'il précise l\'adjectif (à quel point ?)', ADV: 'il précise un autre adverbe (à quel point ?)' };

// ───── Placer l'adverbe ─────
function place(x, level, rng) {
  const s = x.s, L = toks(s), [a] = s.adv, adv = L[a].w;
  const B = capFirst(without(L, a));
  const good = plain(L);
  const opts = [{ text: good, ok: true }];
  // Mauvaises places : juste après un déterminant ou une préposition (on coupe un groupe).
  const bad = [];
  B.forEach((t, j) => {
    const tg = t.tag || '';
    // « le très vieux pont » est correct : on n'insère pas l'adverbe devant un adjectif ou un autre adverbe.
    if (t.word && (tg[0] === 'D' || tg === 'PREP') && B[j + 1]?.word && !/^(ADJ|ADV)$/.test(B[j + 1].tag || '') && j + 1 !== a) bad.push(j + 1);
  });
  const htag = tagAt(s, L, s.adv[1]);
  if (htag !== 'V') {
    // adverbe d'intensité : ni après l'adjectif (ou l'adverbe) qu'il précise, ni entre le sujet et le verbe
    const hB = s.adv[1] > a ? s.adv[1] - 1 : s.adv[1];
    if (!bad.includes(hB + 1) && hB + 1 !== a) bad.push(hB + 1);
    const v = s.verbs[0];
    if (v) { const vB = v.i > a ? v.i - 1 : v.i; if (!bad.includes(vB) && vB !== a && vB > 0) bad.push(vB); }
  }
  for (const j of shuffle(rng, [...new Set(bad)]).slice(0, 3)) {
    const ins = [...B.slice(0, j), { w: adv.toLowerCase(), sp: true, word: true }, ...B.slice(j)];
    opts.push({ text: plain(capFirst(ins.map((t, i) => (i === 0 ? { ...t, sp: false } : t)))), why: B[j] && /^(D|PREP)/.test(B[j - 1].tag || '') ? `On ne place pas l'adverbe au milieu d'un groupe, entre ${q(B[j - 1].w.replace(/'/g, '’'))} et ${q(B[j].w.replace(/'/g, '’'))}.` : `L'adverbe se place juste devant le mot qu'il précise : ${q(L[s.adv[1]].w)}.` });
  }
  return sentenceChoice(base(id, x, {
    level, key: `15|place|${s.id}`,
    instr: `Où placer l'adverbe <b>${esc(adv.toLowerCase())}</b> ? Choisis la phrase correcte.`,
    q: `<span class="phrase">${renderToks(B)} <small>(${esc(adv.toLowerCase())})</small></span>`, qPlain: `Placer « ${adv} » : ${plain(B)}`,
    answer: good, answerHtml: esc(good),
    solution: [
      `<b>Je lis la phrase et l'adverbe proposé :</b> ${q(esc(adv.toLowerCase()))}.`,
      `<b>Je le place au bon endroit :</b> près du mot qu'il complète, sans couper un groupe (jamais entre un déterminant et son nom).`,
      `<b>Je montre le mot qu'il complète :</b> ${q(esc(L[s.adv[1]].w))} (${HEADCLS[tagAt(s, L, s.adv[1])]}).`,
      `<b>Réponse :</b> ${esc(good)}`,
    ],
    hint: 'Un adverbe se place près du verbe, de l\'adjectif ou de l\'adverbe qu\'il précise.', fallback: null,
  }), opts, rng);
}
// ───── Le mot complété ─────
function headPick(x, level) {
  const s = x.s, L = toks(s), [a, h] = s.adv, tg = tagAt(s, L, h);
  return base(id, x, {
    level, kind: 'pick', key: `15|head|${s.id}`,
    instr: 'Clique sur le mot que complète l\'adverbe en gras.',
    q: `<span class="phrase">${bold(L, [a])}</span>`, qPlain: `Mot complété par « ${L[a].w} » : ${plain(L)}`,
    pick: { mode: 'tete', toks: pt(L), bold: [a], correct: [h], optional: [], verb: null, ecran: [] },
    answer: String(h), answerHtml: W(L[h]),
    solution: [
      `<b>Je lis la phrase et l'adverbe :</b> ${W(L[a])}.`,
      `<b>Je cherche le mot qu'il précise :</b> ${HEADWHY[tg]}.`,
      `<b>Je trace la flèche :</b> ${W(L[a])} → ${W(L[h])} (${HEADCLS[tg]}).`,
      '<b>Je retiens :</b> l\'adverbe ne complète jamais un nom.',
    ],
    hint: 'Pose la question : il précise un verbe, un adjectif ou un autre adverbe ?', fallback: 'L\'adverbe complète un verbe, un adjectif ou un autre adverbe placé tout près.',
  });
}
function headClass(x, level, rng) {
  const s = x.s, L = toks(s), [a, h] = s.adv, tg = tagAt(s, L, h);
  const opts = shuffle(rng, ['un verbe', 'un adjectif', 'un autre adverbe', 'un nom']);
  const good = HEADCLS[tg];
  return base(id, x, {
    level, kind: 'choice', key: `15|hcls|${s.id}`,
    instr: 'L\'adverbe en gras complète…',
    q: `<span class="phrase">${bold(L, [a])}</span>`, qPlain: `« ${L[a].w} » complète : ${plain(L)}`,
    choices: opts, correct: [opts.indexOf(good)],
    choiceMsgs: opts.map((o) => (o === good ? null : o === 'un nom' ? 'Un adverbe ne complète jamais un nom.' : `Cherche le mot qu'il précise : ${L[h].w}.`)),
    answer: good, answerHtml: `${esc(good)} : ${W(L[h])}`,
    solution: [
      `<b>Je repère l'adverbe :</b> ${W(L[a])}.`,
      `<b>Je cherche le mot qu'il précise :</b> ${W(L[h])}.`,
      `<b>Je trouve sa classe :</b> ${W(L[h])} est ${HEADCLS[tg].replace('un autre ', 'un ')}.`,
      `<b>Réponse :</b> ${W(L[a])} complète ${esc(good)} (${W(L[h])}).`,
    ],
    hint: 'Trace la flèche de l\'adverbe vers le mot qu\'il précise.', fallback: null,
  });
}
// ───── Clique sur les adverbes ─────
function pickAdv(x, level) {
  const s = x.s, L = toks(s);
  const correct = L.map((t, k) => k).filter((k) => tagAt(s, L, k) === 'ADV');
  const what = {};
  L.forEach((t, k) => { const c = classOf(tagAt(s, L, k)); if (t.word && c && c !== 'adverbe') what[k] = UN[c]; });
  return base(id, x, {
    level, kind: 'pick', key: `15|pick|${s.id}`,
    instr: correct.length > 1 ? `Clique sur les ${correct.length} adverbes.` : 'Clique sur l\'adverbe.',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Adverbes : ${plain(L)}`,
    pick: { mode: 'classe', label: 'un adverbe', what, toks: pt(L), bold: [], correct, optional: [], verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: correct.map((k) => W(L[k])).join(', '),
    solution: [
      '<b>Je lis la phrase</b> et je cherche les mots invariables qui précisent le sens.',
      '<b>Je pense aux adverbes :</b> de manière (souvent en -ment), de temps (hier, toujours), de lieu (ici), d\'intensité (très, assez).',
      `<b>Je relève :</b> ${correct.map((k) => W(L[k])).join(', ')}.`,
      '<b>Je vérifie :</b> l\'adverbe ne change jamais de forme.',
    ],
    hint: 'Cherche les mots en -ment, et très, souvent, toujours…', fallback: null,
  });
}
// ───── Classe du mot en gras (textes) ─────
function clsAdv(x, k, level, rng) {
  const s = x.s, L = toks(s);
  const opts = shuffle(rng, ['un adverbe', 'un adjectif', 'un nom', 'un verbe']);
  return base(id, x, {
    level, kind: 'choice', key: `15|cls|${s.id}|${k}`,
    instr: 'Quelle est la classe du mot en gras ?',
    q: `<span class="phrase">${bold(L, [k])}</span>`, qPlain: `Classe de « ${L[k].w} » : ${plain(L)}`,
    choices: opts, correct: [opts.indexOf('un adverbe')],
    choiceMsgs: opts.map((o) => (o === 'un adverbe' ? null : `${L[k].w} est invariable et précise le sens d'un verbe, d'un adjectif ou d'un adverbe.`)),
    answer: 'un adverbe', answerHtml: 'un adverbe',
    solution: [
      `<b>Je repère le mot :</b> ${W(L[k])}.`,
      `<b>Je trouve sa classe :</b> ${CLASS_WHY.adverbe}`,
      '<b>Je vérifie :</b> il ne s\'accorde pas, il reste invariable.',
      `<b>Réponse :</b> ${W(L[k])} est un adverbe.`,
    ],
    hint: 'Ce mot change-t-il de forme ? Que précise-t-il ?', fallback: null,
  });
}
// ───── Former l'adverbe en -ment ─────
function famille(adj, adv) {
  if (/amment$/.test(adv)) return 'Adjectif en -ant → adverbe en -amment (avec deux m).';
  if (/emment$/.test(adv)) return 'Adjectif en -ent → adverbe en -emment (avec deux m).';
  if (adv === adj + 'ment') return /e$/.test(adj) ? 'L\'adjectif se termine par -e : j\'ajoute -ment.' : /[aiouéy]$/.test(adj) ? 'L\'adjectif se termine par une voyelle : j\'ajoute -ment au masculin.' : 'J\'ajoute -ment à l\'adjectif.';
  if (/ément$/.test(adv)) return 'Adverbe particulier : on écrit -ément.';
  if (adj === 'gentil') return 'Adverbe particulier : gentiment.';
  return `Je pars de l'adjectif au féminin (${adv.slice(0, -4)}) et j'ajoute -ment.`;
}
function erreurs(adj, adv) {
  const T = [], add = (f, msg) => { if (f && f !== adv && !T.some((t) => t.f === f)) T.push({ f, msg }); };
  const fam = famille(adj, adv);
  add(adj + 'ment', fam);
  if (/amment$/.test(adv)) { add(adv.replace(/amment$/, 'ament'), 'Avec deux m : -amment.'); add(adj + 'ement', fam); }
  if (/emment$/.test(adv)) { add(adv.replace(/emment$/, 'ement'), 'Avec deux m : -emment.'); add(adv.replace(/emment$/, 'amment'), 'L\'adjectif se termine par -ent : on écrit -emment.'); }
  if (/[aiouéy]$/.test(adj) && adv === adj + 'ment') add(adj + 'ement', 'Après une voyelle, on ajoute seulement -ment.');
  if (/ément$/.test(adv) && adv !== adj + 'ment') add(adv.replace(/ément$/, 'ement'), 'Attention à l\'accent : -ément.');
  return T;
}
function formInput(a, level) {
  const [adj, adv] = a;
  return {
    notion: id, sid: 'lexique', src: '', long: true, viz: [], level, kind: 'input', key: `15|form|${adj}`,
    instr: 'Forme l\'adverbe en <b>-ment</b> à partir de l\'adjectif.',
    q: `<span class="phrase">${esc(adj)} → <span class="trou" aria-label="adverbe"></span></span>`, qPlain: `Adverbe de ${adj}`,
    answer: adv, accepted: [adv], okWords: [], answerHtml: esc(adv), inputHint: 'adverbe', traps: erreurs(adj, adv),
    solution: [
      `<b>Je lis l'adjectif :</b> ${q(esc(adj))}.`,
      `<b>Je choisis la règle :</b> ${esc(famille(adj, adv))}`,
      `<b>J'écris l'adverbe :</b> ${q(esc(adv))}.`,
      '<b>Je vérifie :</b> l\'adverbe est invariable, il ne prend jamais de s.',
    ],
    hint: /amment$|emment$/.test(adv) ? 'Regarde la fin de l\'adjectif : -ant ou -ent ?' : 'Pense à l\'adjectif au féminin.',
    fallback: famille(adj, adv),
  };
}
function formChoice(a, level, rng) {
  const [adj, adv] = a;
  const opts = shuffle(rng, [adv, ...erreurs(adj, adv).map((t) => t.f).slice(0, 3)]);
  return {
    notion: id, sid: 'lexique', src: '', long: true, viz: [], level, kind: 'choice', key: `15|formc|${adj}`,
    instr: 'Quel est l\'adverbe formé à partir de cet adjectif ?',
    q: `<span class="phrase">${esc(adj)} → …</span>`, qPlain: `Adverbe de ${adj}`,
    choices: opts, correct: [opts.indexOf(adv)], choiceMsgs: opts.map((o) => (o === adv ? null : famille(adj, adv))),
    answer: adv, answerHtml: esc(adv),
    solution: [
      `<b>Je lis l'adjectif :</b> ${q(esc(adj))}.`,
      `<b>Je choisis la règle :</b> ${esc(famille(adj, adv))}`,
      `<b>J'écris l'adverbe :</b> ${q(esc(adv))}.`,
      '<b>Je vérifie :</b> l\'adverbe est invariable.',
    ],
    hint: 'Pense à l\'adjectif au féminin.', fallback: null,
  };
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank();
  for (const a of ADVERBES) {
    const lv = a[2];
    if (erreurs(a[0], a[1]).length >= 1) B.push(lv === 3 ? 2 : 1, 'formc', { a, kind: 'formc' });
    B.push(lv === 1 ? 2 : lv, 'form', { a, kind: 'form' });
  }
  for (const x of SENTENCES) {
    const s = x.s, L = toks(s);
    if (s.adv) {
      const tg = tagAt(s, L, s.adv[1]);
      B.push(1, 'place', { x, kind: 'place' });
      // « Quel mot complète l'adverbe ? » : seulement si la classe du mot complété est connue.
      if (HEADCLS[tg]) {
        B.push(tg === 'V' ? 2 : 3, 'head', { x, kind: 'head' });
        B.push(tg === 'V' ? 2 : 3, 'hcls', { x, kind: 'hcls' });
      }
    }
    if (isFull(s) && L.some((t, k) => tagAt(s, L, k) === 'ADV')) B.push(L.filter((t, k) => tagAt(s, L, k) === 'ADV').length > 1 ? 2 : 1, 'pick', { x, kind: 'pick' });
    if (x.t.kind !== 'manuel' && s.text.length <= 140) L.forEach((t, k) => { if (tagAt(s, L, k) === 'ADV' && /ment$/.test(t.w)) B.push(1, 'cls', { x, k, kind: 'cls' }); });
  }
  BANK = B;
  return B;
}
const WT = { 1: { place: 3, pick: 2, cls: 1, formc: 2 }, 2: { place: 1, head: 2, hcls: 2, form: 2, formc: 1, pick: 1 }, 3: { head: 1, hcls: 1, form: 3 } };
function make(it, level, rng) {
  if (it.kind === 'place') return place(it.x, level, rng);
  if (it.kind === 'head') return headPick(it.x, level);
  if (it.kind === 'hcls') return headClass(it.x, level, rng);
  if (it.kind === 'pick') return pickAdv(it.x, level);
  if (it.kind === 'cls') return clsAdv(it.x, it.k, level, rng);
  if (it.kind === 'form') return formInput(it.a, level);
  return formChoice(it.a, level, rng);
}
export function random(level, rng = Math.random) { return make(drawFrom(bank(), WT, level, rng), level, rng); }
export function model() {
  const it = bank()[2].head.find((i) => i.x.s.ex === 152) || bank()[2].head[0];
  return make(it, 2, () => 0.3);
}
export const all = () => allFrom(bank(), make);
