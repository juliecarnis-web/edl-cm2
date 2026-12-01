// 04 — Je maîtrise le masculin et le féminin des noms et des adjectifs.
import { SENTENCES, toks, renderToks, plain, q, esc, shuffle, base, pt, W, tagAt, classOf, UN } from './classes.js';
import { GENRE } from '../content/lexique.js';
import { drawFrom, newBank, allFrom, sentenceChoice } from './common.js';

export const id = '04';
const TOK = /aujourd['’]hui|[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*['’]|[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*|\S/gu;
const split = (str) => str.replace(/’/g, "'").match(TOK);
const LEX = Object.fromEntries(GENRE.flatMap(([m, f, c]) => [[m, { m, f, c }], [f, { m, f, c }]]));

/** La règle qui fait passer du masculin au féminin (pour les messages). */
export function rule(m, f) {
  if (m === f) return 'Ce mot a la même forme au masculin et au féminin.';
  if (f === m + 'e') return 'Au féminin, on ajoute un -e.';
  if (/eur$/.test(m) && /rice$/.test(f)) return '-teur devient -trice.';
  if (/eur$/.test(m) && /euse$/.test(f)) return '-eur devient -euse.';
  if (/er$/.test(m) && /ère$/.test(f)) return '-er devient -ère (avec un accent grave).';
  if (/(ien|on|en|el)$/.test(m) && f === m + m.slice(-1) + 'e') return `On double la consonne finale : -${m.slice(-2)} devient -${m.slice(-2)}${m.slice(-1)}e.`;
  if (/et$/.test(m) && /ète$/.test(f)) return '-et devient -ète (avec un accent grave).';
  if (/et$/.test(m) && /ette$/.test(f)) return '-et devient -ette.';
  if (/f$/.test(m) && /ve$/.test(f)) return '-f devient -ve.';
  if (/eux$/.test(m) && /euse$/.test(f) || /oux$/.test(m) && /ouse$/.test(f)) return '-x devient -se.';
  if (/esse$/.test(f)) return 'On ajoute -esse.';
  if (f.slice(0, 2) !== m.slice(0, 2)) return 'Le féminin est un mot différent : je l\'apprends par cœur.';
  return 'C\'est une forme particulière : je l\'apprends par cœur.';
}
/** Pièges : formes fautives fréquentes (jamais égales à la bonne réponse). */
export function fautes(m, f) {
  const T = [], add = (x, msg) => { if (x && x !== f && x !== m && !T.some((t) => t.f === x)) T.push({ f: x, msg }); };
  const r = rule(m, f);
  if (m !== f) {
    if (f !== m + 'e' && !m.endsWith('e')) add(m + 'e', r);
    add(f + 's', 'Le mot est au singulier : pas de s.');
    if (/ère$|ète$/.test(f)) add(f.replace(/è(?=[rt]e$)/, 'e'), 'N\'oublie pas l\'accent grave : è.');
    if (/(ienne|onne|enne|elle|ette)$/.test(f)) add(f.slice(0, -3) + f.slice(-2), 'On double la consonne finale.');
    if (/rice$/.test(f)) add(f.replace(/trice$/, 'teuse'), '-teur devient -trice.');
    if (/euse$/.test(f) && /teur$/.test(m)) add(f.replace(/euse$/, 'rice'), '-eur devient ici -euse.');
    if (/ve$/.test(f)) add(m + 'e', '-f devient -ve.');
  }
  return T;
}

// ───── Mots isolés ─────
function wordInput(e, dir, level) {
  const from = dir === 'f' ? e.m : e.f, to = dir === 'f' ? e.f : e.m;
  const nature = e.c === 'N' ? 'le nom' : 'l\'adjectif';
  const traps = dir === 'f' ? fautes(e.m, e.f) : [{ f: e.f, msg: 'Tu as recopié le mot : il faut le transformer.' }].filter((t) => t.f !== to);
  return {
    notion: id, sid: 'lexique', src: '', long: true, viz: [], level, kind: 'input', key: `04|mot|${dir}|${e.m}`,
    instr: `Écris ${nature} au <b>${dir === 'f' ? 'féminin' : 'masculin'}</b>.`,
    q: `<span class="phrase">${e.c === 'N' ? (dir === 'f' ? 'un ' : 'une ') : ''}${esc(from)} → ${e.c === 'N' ? (dir === 'f' ? 'une ' : 'un ') : ''}<span class="trou" aria-label="mot"></span></span>`,
    qPlain: `${from} au ${dir === 'f' ? 'féminin' : 'masculin'}`,
    answer: to, accepted: [to], okWords: dir === 'f' ? ['une'] : ['un'], answerHtml: esc(to), inputHint: dir === 'f' ? 'au féminin' : 'au masculin', traps,
    solution: [
      `<b>Je repère ${nature} :</b> ${q(esc(from))} est ${e.c === 'N' ? 'un nom' : 'un adjectif'} au ${dir === 'f' ? 'masculin' : 'féminin'}.`,
      `<b>Je change le genre :</b> ${esc(rule(e.m, e.f))}`,
      `<b>J'écris :</b> ${q(esc(e.m))} → ${q(esc(e.f))}.`,
      `<b>Réponse :</b> ${esc(to)}.`,
    ],
    hint: e.m === e.f ? 'Certains mots ne changent pas.' : 'Pense à la terminaison : -er, -eur, -teur, -ien, -f, -x…',
    fallback: `Regarde bien la terminaison. ${rule(e.m, e.f)}`,
  };
}
function wordChoice(e, level, rng) {
  const opts = shuffle(rng, [e.f, ...shuffle(rng, fautes(e.m, e.f).map((t) => t.f)).slice(0, 3)]);
  return {
    notion: id, sid: 'lexique', src: '', long: true, viz: [], level, kind: 'choice', key: `04|motc|${e.m}`,
    instr: `Quel est le féminin de ${e.c === 'N' ? 'ce nom' : 'cet adjectif'} ?`,
    q: `<span class="phrase">${e.c === 'N' ? 'un ' : ''}${esc(e.m)} → ${e.c === 'N' ? 'une ' : ''}…</span>`, qPlain: `Féminin de ${e.m}`,
    choices: opts, correct: [opts.indexOf(e.f)], choiceMsgs: opts.map((o) => (o === e.f ? null : rule(e.m, e.f))),
    answer: e.f, answerHtml: esc(e.f),
    solution: [
      `<b>Je repère le mot :</b> ${q(esc(e.m))} (${e.c === 'N' ? 'nom' : 'adjectif'} au masculin).`,
      `<b>Je regarde sa terminaison :</b> ${esc(rule(e.m, e.f))}`,
      `<b>J'écris le féminin :</b> ${q(esc(e.f))}.`,
      '<b>Je vérifie</b> en disant « une » devant (ou « une fille » pour un adjectif).',
    ],
    hint: 'Regarde la fin du mot.', fallback: null,
  };
}

// ───── Phrases du cahier : changer le genre ─────
function diffs(x) {
  const L = toks(x.s), V = split(x.s.vers.phrase);
  if (!V || V.length !== L.length) return null;
  const D = [];
  L.forEach((t, k) => { if (t.w.replace(/’/g, "'") !== V[k]) D.push(k); });
  return D.length ? { L, V, D } : null;
}
const sentence = (L, words) => plain(L.map((t, k) => ({ ...t, w: words[k] })));
function rewriteChoice(x, level, rng) {
  const { L, V, D } = diffs(x);
  const good = x.s.vers.phrase.replace(/'/g, '’');
  const opts = [{ text: good, ok: true }];
  for (const k of shuffle(rng, D).slice(0, 3)) {
    const w = [...V]; w[k] = L[k].w.replace(/^./, (c) => (V[k][0] === V[k][0].toUpperCase() ? c.toUpperCase() : c.toLowerCase()));
    opts.push({ text: sentence(L, w), why: `${q(L[k].w.replace(/'/g, '’'))} n'a pas été accordé au nouveau genre.` });
  }
  return sentenceChoice(base(id, x, {
    level, key: `04|phrc|${x.s.id}`,
    instr: 'Je change le genre des personnes et des animaux : quelle phrase est juste ?',
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Changer le genre : ${plain(L)}`,
    answer: good, answerHtml: esc(good),
    solution: [
      '<b>Je repère les noms et les adjectifs</b> qui désignent ou qualifient la personne.',
      '<b>Je change le genre des noms</b> (et des déterminants).',
      '<b>J\'accorde les adjectifs</b> au nouveau genre.',
      `<b>Réponse :</b> ${esc(good)}`,
    ],
    hint: 'Vérifie chaque déterminant, chaque nom et chaque adjectif.', fallback: null,
  }), opts, rng);
}
function rewriteInput(x, k, level) {
  const { L, V, D } = diffs(x);
  const ans = V[k].toLowerCase().replace(/'/g, '’'), from = L[k].w.toLowerCase();
  const tag = tagAt(x.s, L, k), nature = tag === 'N' ? 'nom' : tag === 'ADJ' ? 'adjectif' : 'déterminant';
  const e = LEX[from] || LEX[ans];
  const traps = [{ f: from, msg: 'Tu as recopié le mot sans changer son genre.' }, ...(e && e.f === ans ? fautes(e.m, e.f) : [])].filter((t, i, A) => t.f !== ans && A.findIndex((u) => u.f === t.f) === i);
  const shown = V.map((w, j) => ({ ...L[j], w: j === k ? '' : w }));
  const inGN = (j) => L[j]?.word && /^(N|ADJ|D)/.test(tagAt(x.s, L, j) || '');
  let a = k, b = k;
  while (inGN(a - 1)) a--;
  while (inGN(b + 1) && !/^D/.test(tagAt(x.s, L, b + 1))) b++;
  const span = []; for (let j = a; j <= b; j++) span.push(j);
  return base(id, x, {
    level, kind: 'input', key: `04|phr|${x.s.id}|${k}`,
    instr: `Réécris la phrase en changeant le genre : complète avec le ${nature}.`,
    q: `<span class="phrase"><small class="from">${renderToks(L, { cls: { [k]: 'vb' } })}</small><br>→ ${renderToks(shown, { repl: { [k]: '<span class="trou" aria-label="mot"></span>' } })}</span>`,
    qPlain: `${plain(L)} → ${nature} « ${L[k].w} » au nouveau genre`,
    answer: ans, accepted: [ans], okWords: [], answerHtml: esc(ans), inputHint: nature, traps,
    solution: [
      `<b>Je repère le nom et l'adjectif :</b> ${span.filter((j) => tagAt(x.s, L, j) === 'N').map((j) => W(L[j])).join(', ')}${span.some((j) => tagAt(x.s, L, j) === 'ADJ') ? ` ; ${span.filter((j) => tagAt(x.s, L, j) === 'ADJ').map((j) => W(L[j])).join(', ')}` : ''}.`,
      `<b>Je change le genre du nom</b>${e ? ` : ${esc(rule(e.m, e.f))}` : '.'}`,
      `<b>J'accorde ${nature === 'adjectif' ? 'l\'adjectif' : 'les mots'}</b> au nouveau genre : ${q(esc(L[k].w))} → ${q(esc(ans))}.`,
      `<b>Réponse :</b> ${esc(x.s.vers.phrase.replace(/'/g, '’'))}`,
    ],
    hint: nature === 'déterminant' ? 'Le déterminant change aussi : ce → cette, le → la, un → une…' : e ? rule(e.m, e.f) : 'Accorde le mot au nouveau genre.',
    fallback: e ? rule(e.m, e.f) : null,
  });
}
function pickNA(x, cls, level) {
  const s = x.s, L = toks(s);
  const correct = L.map((t, k) => k).filter((k) => classOf(tagAt(s, L, k)) === cls);
  const what = {};
  L.forEach((t, k) => { const c = classOf(tagAt(s, L, k)); if (t.word && c && c !== cls) what[k] = UN[c]; });
  const label = cls === 'nom' ? 'les noms' : 'les adjectifs';
  return base(id, x, {
    level, kind: 'pick', key: `04|pick|${cls}|${s.id}`,
    instr: `Clique sur tous ${label} (il y en a ${correct.length}).`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `${label} : ${plain(L)}`,
    pick: { mode: 'classe', label: UN[cls], what, toks: pt(L), bold: [], correct, optional: [], verb: null, ecran: [] },
    answer: correct.join(','), answerHtml: correct.map((k) => W(L[k])).join(', '),
    solution: [
      '<b>Je lis la phrase</b> et je repère chaque groupe nominal.',
      cls === 'nom' ? '<b>Le nom</b> désigne une personne, un animal ou une chose ; il a un déterminant devant lui.' : '<b>L\'adjectif</b> donne une qualité au nom ; je peux dire « très » devant.',
      `<b>Je relève :</b> ${correct.map((k) => W(L[k])).join(', ')}.`,
      '<b>Je vérifie</b> que chaque adjectif est accordé avec son nom.',
    ],
    hint: cls === 'nom' ? 'Cherche les mots précédés d\'un déterminant.' : 'Cherche les mots qui disent comment est le nom.',
    fallback: null,
  });
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank();
  for (const [m, f, c, lv] of GENRE) {
    const e = { m, f, c };
    B.push(lv, 'fem', { e, dir: 'f', kind: 'fem' });
    if (m !== f && lv >= 2) B.push(3, 'masc', { e, dir: 'm', kind: 'masc' });
    // Les féminins qui sont un autre mot (roi / reine) n'ont pas de « faute de règle » crédible : pas de QCM pour eux.
    if (m !== f && f.slice(0, 2) === m.slice(0, 2) && fautes(m, f).length >= 2) B.push(Math.min(lv, 2), 'femc', { e, kind: 'femc' });
  }
  for (const x of SENTENCES) {
    if (x.s.vers?.type !== 'genre') continue;
    const d = diffs(x);
    if (!d) continue;
    if (d.D.length >= 2) B.push(2, 'phrc', { x, kind: 'phrc' }); // au moins 3 propositions
    for (const k of d.D) { const tg = tagAt(x.s, d.L, k); B.push(tg === 'N' ? 2 : 3, 'phr', { x, k, kind: 'phr' }); }
    const has = (c) => d.L.some((t, k) => classOf(tagAt(x.s, d.L, k)) === c);
    if (has('nom')) B.push(1, 'pickN', { x, cls: 'nom', kind: 'pickN' });
    if (has('adjectif')) B.push(1, 'pickA', { x, cls: 'adjectif', kind: 'pickA' });
  }
  BANK = B;
  return B;
}
const WT = { 1: { fem: 2, femc: 2, pickN: 1, pickA: 1 }, 2: { fem: 2, femc: 1, phrc: 2, phr: 2 }, 3: { fem: 2, masc: 1, phr: 3 } };
function make(it, level, rng) {
  if (it.kind === 'fem' || it.kind === 'masc') return wordInput(it.e, it.dir, level);
  if (it.kind === 'femc') return wordChoice(it.e, level, rng);
  if (it.kind === 'phrc') return rewriteChoice(it.x, level, rng);
  if (it.kind === 'phr') return rewriteInput(it.x, it.k, level);
  return pickNA(it.x, it.cls, level);
}
export function random(level, rng = Math.random) { return make(drawFrom(bank(), WT, level, rng), level, rng); }
export function model() {
  const it = bank()[2].phr.find((i) => toks(i.x.s)[i.k].w === 'boulanger') || bank()[2].phr[0];
  return make(it, 2, () => 0.3);
}
export const all = () => allFrom(bank(), make);
