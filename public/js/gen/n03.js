// 03 — Je maîtrise les déterminants.
import { SENTENCES, toks, renderToks, plain, q, esc, shuffle, base, pt, bold, W, detCat, DET_WHY, DET_CAT, isDetTag, tagAt, UN, classOf, choiceFrom, CONTRACTED } from './classes.js';
import { drawFrom, newBank, allFrom } from './common.js';

export const id = '03';
const lw = (t) => t.w.toLowerCase();
const VOWEL = /^[aeiouyàâäéèêëîïôöûùüœæ]/i;
const BASIC = ['article défini', 'article indéfini', 'déterminant possessif', 'déterminant démonstratif'];
const ALL = [...Object.values(DET_CAT), 'article défini contracté'];

// Genre et nombre donnés par la forme du déterminant (null : on ne peut pas savoir).
const GN = {
  le: ['DA', 'm', 's'], la: ['DA', 'f', 's'], les: ['DA', '', 'p'], un: ['DI', 'm', 's'], une: ['DI', 'f', 's'], des: ['DI', '', 'p'],
  ce: ['DDE', 'm', 's'], cet: ['DDE', 'm', 's'], cette: ['DDE', 'f', 's'], ces: ['DDE', '', 'p'],
  mon: ['DPO', 'm', 's'], ton: ['DPO', 'm', 's'], son: ['DPO', 'm', 's'], ma: ['DPO', 'f', 's'], ta: ['DPO', 'f', 's'], sa: ['DPO', 'f', 's'],
  mes: ['DPO', '', 'p'], tes: ['DPO', '', 'p'], ses: ['DPO', '', 'p'], nos: ['DPO', '', 'p'], vos: ['DPO', '', 'p'], leurs: ['DPO', '', 'p'],
};
const TARGET = { DA: 'un article défini', DI: 'un article indéfini', DDE: 'un déterminant démonstratif', DPO: 'un déterminant possessif' };
function forms(cat, g, n, v) {
  if (cat === 'DA') return n === 'p' ? ['les'] : v ? ["l'"] : [g === 'm' ? 'le' : 'la'];
  if (cat === 'DI') return n === 'p' ? ['des'] : [g === 'm' ? 'un' : 'une'];
  if (cat === 'DDE') return n === 'p' ? ['ces'] : g === 'm' ? [v ? 'cet' : 'ce'] : ['cette'];
  if (n === 'p') return ['mes', 'tes', 'ses', 'nos', 'vos', 'leurs'];
  return g === 'm' || v ? ['mon', 'ton', 'son', 'notre', 'votre', 'leur'] : ['ma', 'ta', 'sa', 'notre', 'votre', 'leur'];
}
const GENRE = { m: 'masculin', f: 'féminin' };
function traps(cat, g, n, v) {
  const T = [], acc = forms(cat, g, n, v);
  const add = (f, msg) => { if (!acc.includes(f) && !T.some((t) => t.f === f)) T.push({ f, msg }); };
  const gn = n === 'p' ? 'pluriel' : `${GENRE[g]} singulier`;
  if (cat === 'DA') {
    if (n === 'p') { add('le', 'Le nom est au pluriel : les.'); add('la', 'Le nom est au pluriel : les.'); }
    else if (v) { add('le', 'Devant une voyelle, le et la deviennent l\'.'); add('la', 'Devant une voyelle, le et la deviennent l\'.'); add('les', 'Le nom est au singulier.'); }
    else { add(g === 'm' ? 'la' : 'le', `Le nom est au ${gn}.`); add('les', 'Le nom est au singulier.'); }
  } else if (cat === 'DI') {
    if (n === 'p') { add('un', 'Le nom est au pluriel : des.'); add('une', 'Le nom est au pluriel : des.'); }
    else { add(g === 'm' ? 'une' : 'un', `Le nom est au ${gn}.`); add('des', 'Le nom est au singulier.'); }
  } else if (cat === 'DDE') {
    if (n === 'p') { add('ce', 'Le nom est au pluriel : ces.'); add('cette', 'Le nom est au pluriel : ces.'); }
    else if (g === 'm') { add(v ? 'ce' : 'cet', v ? 'Devant une voyelle, ce devient cet.' : 'On écrit cet seulement devant une voyelle ou un h muet.'); add('cette', `Le nom est au ${gn}.`); add('ces', 'Le nom est au singulier.'); }
    else { add('ce', `Le nom est au ${gn} : cette.`); add('cet', `Le nom est au ${gn} : cette.`); add('ces', 'Le nom est au singulier.'); }
  } else {
    if (n === 'p') { for (const f of ['mon', 'son', 'ma', 'sa']) add(f, 'Le nom est au pluriel : mes, tes, ses, nos, vos, leurs.'); add('leur', 'Au pluriel, leur prend un s : leurs.'); }
    else if (v) { for (const f of ['ma', 'ta', 'sa']) add(f, 'Devant une voyelle, on dit mon, ton, son, même au féminin.'); add('mes', 'Le nom est au singulier.'); add('leurs', 'Le nom est au singulier : leur, sans s.'); }
    else { for (const f of g === 'm' ? ['ma', 'ta', 'sa'] : ['mon', 'ton', 'son']) add(f, `Le nom est au ${gn}.`); add('mes', 'Le nom est au singulier.'); add('leurs', 'Le nom est au singulier : leur, sans s.'); }
  }
  return T;
}
const detsOf = (s, L) => L.map((t, k) => k).filter((k) => isDetTag(tagAt(s, L, k)));

// ───── Quelle catégorie ? ─────
function catChoice(x, k, level, rng) {
  const s = x.s, L = toks(s), t = L[k], good = detCat(t);
  let names;
  if (level === 1) names = BASIC.includes(good) ? shuffle(rng, BASIC) : choiceFrom(ALL, good, rng);
  else if (lw(t) === 'des' || lw(t) === 'du') names = shuffle(rng, [...new Set([good, 'article indéfini', 'article défini contracté', 'article partitif'])]);
  else names = choiceFrom(ALL, good, rng);
  const noun = L[k + 1]?.word ? L[k + 1].w : '';
  const contr = CONTRACTED[lw(t)];
  return base(id, x, {
    level, kind: 'choice', key: `03|cat|${s.id}|${k}`,
    instr: 'Quelle est la catégorie du déterminant en gras ?',
    q: `<span class="phrase">${bold(L, [k])}</span>`, qPlain: `Catégorie de « ${t.w} » : ${plain(L)}`,
    choices: names, correct: [names.indexOf(good)],
    choiceMsgs: names.map((n) => (n === good ? null : DET_WHY[good].replace(/<[^>]+>/g, ''))),
    answer: good, answerHtml: esc(good),
    solution: [
      `<b>Je repère le groupe nominal :</b> ${q(esc(`${t.w} ${noun}…`.replace(/'/g, '’').replace('’ ', '’')))}.`,
      `<b>Je reconnais le déterminant :</b> ${DET_WHY[good]}`,
      good === 'article défini contracté' ? `<b>Je vérifie :</b> ${W(t)} = ${contr} ; je peux décomposer.` : lw(t) === 'des' ? '<b>Je vérifie :</b> au singulier, je dirais « un » ou « une » : c\'est un article indéfini.' : lw(t) === 'du' ? '<b>Je vérifie :</b> je ne peux pas dire « de le » : on parle d\'une quantité que l\'on ne compte pas.' : `<b>Je vérifie l'accord :</b> le déterminant a le même genre et le même nombre que le nom.`,
      `<b>Réponse :</b> ${W(t)} est un ${esc(good)}.`,
    ],
    hint: 'Possessif : à qui ? Démonstratif : il montre (ce, cette). Article : le, un, des…', fallback: null,
  });
}

// ───── Clique sur tous les déterminants ─────
function pickDets(x, level) {
  const s = x.s, L = toks(s), correct = detsOf(s, L);
  const optional = L.map((t, k) => k).filter((k) => L[k].opt);
  const what = {};
  L.forEach((t, k) => {
    const tg = tagAt(s, L, k);
    if (!t.word || correct.includes(k) || !tg) return;
    if (tg === 'PRP' && /^(le|la|les|l'|leur)$/.test(lw(t))) what[k] = 'un pronom (il est devant un verbe et remplace un nom)';
    else if (classOf(tg)) what[k] = UN[classOf(tg)];
  });
  return base(id, x, {
    level, kind: 'pick', key: `03|pick|${s.id}`,
    instr: `Clique sur tous les déterminants (il y en a ${correct.length}).`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Déterminants : ${plain(L)}`,
    pick: { mode: 'classe', label: 'un déterminant', what, toks: pt(L), bold: [], correct, optional, verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: correct.map((k) => W(L[k])).join(', '),
    solution: [
      '<b>Je repère les noms</b> de la phrase.',
      '<b>Je cherche le petit mot placé devant chaque nom</b> (parfois avant un adjectif) : c\'est le déterminant.',
      `<b>Je les relève :</b> ${correct.map((k) => W(L[k])).join(', ')}.`,
      '<b>Attention :</b> le, la, les, l\', leur devant un verbe sont des pronoms, pas des déterminants.',
    ],
    hint: 'Un déterminant se place toujours devant un nom.', fallback: 'Cherche le petit mot placé devant chaque nom.',
  });
}

// ───── Remplace le déterminant ─────
function replaceDet(x, k, target, level) {
  const s = x.s, L = toks(s), t = L[k], [cat, g, n] = GN[lw(t)];
  const nextW = L[k + 1].w, v = VOWEL.test(nextW);
  const acc = forms(target, g, n, v);
  const show = acc[0];
  const gnTxt = n === 'p' ? 'pluriel' : `${GENRE[g]} singulier`;
  return base(id, x, {
    level, kind: 'input', key: `03|rep|${s.id}|${k}`,
    instr: `Remplace le déterminant en gras par <b>${TARGET[target]}</b>.`,
    q: `<span class="phrase"><small class="from">${bold(L, [k])}</small><br>→ ${renderToks(L, { repl: { [k]: '<span class="trou" aria-label="déterminant"></span>' } })}</span>`,
    qPlain: `${plain(L)} → ${TARGET[target]} à la place de « ${t.w} »`,
    answer: show, accepted: acc, okWords: [], answerHtml: esc(acc.join(' / ').replace(/'/g, '’')), inputHint: 'déterminant', traps: traps(target, g, n, v),
    solution: [
      `<b>Je repère le groupe nominal :</b> ${q(esc(`${t.w} ${nextW}…`.replace(/'/g, '’').replace('’ ', '’')))}. Il est au <b>${gnTxt}</b> (je le vois grâce à ${W(t)}).`,
      `<b>Je choisis le déterminant :</b> ${DET_WHY[DET_CAT[target]]}`,
      `<b>Je vérifie l'accord</b> en genre et en nombre${v ? ' ; devant une voyelle, j\'adapte la forme (l\', cet, mon…)' : ''}.`,
      `<b>Réponse :</b> ${esc(acc.join(', ').replace(/'/g, '’'))} ${esc(nextW)}…`,
    ],
    hint: `Le nom est au ${gnTxt}${v ? ' et commence par une voyelle' : ''}.`,
    fallback: `Il faut ${TARGET[target]} au ${gnTxt} : ${acc.join(', ')}.`,
  });
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank();
  for (const x of SENTENCES) {
    const s = x.s, L = toks(s), D = detsOf(s, L);
    if (!D.length) continue;
    const manual = x.t.kind === 'manuel' && s.id.startsWith('cahier-03');
    for (const k of D) {
      const t = L[k], c = detCat(t), w = lw(t);
      if (s.text.length <= 170 && L[k + 1]?.word && !(t.tag === 'DPA' && (L[k + 1].tag === 'DPA' || L[k - 1]?.tag === 'DPA'))) {
        if (BASIC.includes(c) && !CONTRACTED[w]) B.push(1, 'cat', { x, k, kind: 'cat' });
        else if (w === 'des' || w === 'du') B.push(3, 'cat', { x, k, kind: 'cat' });
        else B.push(2, 'cat', { x, k, kind: 'cat' });
      }
      const info = GN[w];
      // Remplacer un déterminant change parfois le sens d'une expression (« faire la morale », « le lendemain ») :
      // on ne le fait que sur les phrases du cahier, écrites pour l'exercice.
      if (x.t.kind === 'manuel' && info && info[0] === t.tag && L[k + 1]?.word && !/^h/i.test(L[k + 1].w) && !L[k].opt) {
        const vowel = VOWEL.test(L[k + 1].w);
        if (!info[1] && info[2] === 's') continue;
        if (info[0] === 'DPO' && info[2] === 's' && vowel) continue;
        const targets = ['DA', 'DI', 'DDE', 'DPO'].filter((c2) => c2 !== info[0]);
        const target = targets[(k + s.text.length) % targets.length];
        B.push(target === 'DPO' || vowel ? 3 : 2, 'rep', { x, k, target, kind: 'rep' });
      }
    }
    const nOpt = L.filter((t) => t.opt).length;
    if (D.length >= 2 && D.length <= 7 && s.text.length <= 160 && L[0].w !== '–') B.push(D.length <= 3 && !nOpt && s.text.length <= 110 ? 1 : 2, 'pick', { x, kind: 'pick' });
    else if (manual && D.length >= 2) B.push(2, 'pick', { x, kind: 'pick' });
  }
  BANK = B;
  return B;
}
const WT = { 1: { cat: 3, pick: 2 }, 2: { cat: 2, pick: 2, rep: 3 }, 3: { cat: 2, rep: 3 } };
function make(it, level, rng) {
  if (it.kind === 'cat') return catChoice(it.x, it.k, level, rng);
  if (it.kind === 'pick') return pickDets(it.x, level);
  return replaceDet(it.x, it.k, it.target, level);
}
export function random(level, rng = Math.random) { return make(drawFrom(bank(), WT, level, rng), level, rng); }
export function model() {
  const B = bank(), it = B[2].rep.find((i) => i.x.s.id.startsWith('cahier-03') && i.target === 'DDE') || B[2].rep[0];
  return make(it, 2, () => 0.3);
}
export const all = () => allFrom(bank(), make);
