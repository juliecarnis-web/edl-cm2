// 11 — Je manipule les adjectifs et les compléments du nom.
import { SENTENCES, q, esc, shuffle } from './classes.js';
import { GN11 } from '../content/lexique.js';
import { fnChoice, pickHead, groupsOf } from './fonctions.js';
import { drawFrom, newBank, allFrom } from './common.js';

export const id = '11';
const KIND = { ADJ: 'un adjectif', CDN: 'un complément du nom' };
const lex = (e) => ({ nom: e[0], exp: e[1], type: e[2], vers: e[3], ex: e[4] });
const gn = (e, exp = e.exp) => `${e.nom}${/['’]$/.test(e.nom) ? '' : ' '}${exp}`;
const why = (e) => (e.type === 'ADJ'
  ? `Je peux dire « ${gn(e, 'très ' + e.exp)} » : ${q(esc(e.exp))} est un adjectif, il qualifie le nom.`
  : `Je ne peux pas dire « ${gn(e, 'très ' + e.exp)} » : ${q(esc(e.exp))} commence par une préposition (${esc((e.exp.match(/^(d['’]|\S+)/) || [''])[0])}) et précise le nom.`);
const src = (e) => (e.ex ? `D'après le cahier de la classe (exercice ${e.ex})` : '');
const head = (e, level, kind, key, extra) => ({ notion: id, sid: 'lexique', src: src(e), long: true, viz: [], level, kind, key, ...extra });

function ident(e, level) {
  const opts = ['un adjectif', 'un complément du nom'];
  return head(e, level, 'choice', `11|ident|${gn(e)}`, {
    instr: `Dans ce groupe nominal, le mot (ou groupe) en gras est-il un adjectif ou un complément du nom ?`,
    q: `<span class="phrase">${esc(e.nom)}${/['’]$/.test(e.nom) ? '' : ' '}<span class="vb">${esc(e.exp)}</span></span>`, qPlain: `${gn(e)} : adjectif ou complément du nom ?`,
    choices: opts, correct: [opts.indexOf(KIND[e.type])], choiceMsgs: opts.map((o) => (o === KIND[e.type] ? null : why(e))),
    answer: KIND[e.type], answerHtml: KIND[e.type],
    solution: [
      `<b>Je repère le nom principal :</b> ${q(esc(e.nom.replace(/^(un|une|le|la|l’)\s?/, '')))}.`,
      `<b>Je fais la différence :</b> ${why(e)}`,
      e.vers ? `<b>Je peux transformer :</b> ${q(esc(gn(e)))} → ${q(esc(gn(e, e.vers[0])))}.` : '<b>Je retiens :</b> l\'adjectif qualifie le nom ; le complément du nom le précise.',
      `<b>Réponse :</b> ${q(esc(e.exp))} est ${KIND[e.type]}.`,
    ],
    hint: 'Essaie de mettre « très » devant.', fallback: null,
  });
}
function transInput(e, level) {
  const acc = [...e.vers];
  for (const v of e.vers) if (e.type === 'ADJ' && !/s$/.test(v)) acc.push(v + 's');
  const to = e.type === 'ADJ' ? 'un complément du nom' : 'un adjectif';
  const traps = [{ f: e.exp, msg: 'Tu as recopié le groupe : il faut le transformer.' }];
  if (e.type === 'ADJ') { const bare = e.vers[0].replace(/^(de la|de l’|des|du|de|d’|en|au|aux|à)\s?/, ''); if (bare !== e.vers[0] && !acc.includes(bare)) traps.push({ f: bare, msg: 'Le complément du nom commence par une préposition : de, à, en…' }); }
  return head(e, level, 'input', `11|transf|${gn(e)}`, {
    instr: `Remplace ${e.type === 'ADJ' ? 'l\'adjectif par un complément du nom' : 'le complément du nom par un adjectif'}.`,
    q: `<span class="phrase"><small class="from">${esc(e.nom)}${/['’]$/.test(e.nom) ? '' : ' '}<span class="vb">${esc(e.exp)}</span></small><br>→ ${esc(e.nom)} <span class="trou" aria-label="${to}"></span></span>`,
    qPlain: `${gn(e)} → ${e.nom} + ${to}`,
    answer: e.vers[0], accepted: acc, okWords: [], answerHtml: esc(e.vers.join(' / ')), inputHint: to, traps,
    solution: [
      `<b>Je repère le nom principal :</b> ${q(esc(e.nom))}.`,
      `<b>Je fais la différence :</b> ${why(e)}`,
      `<b>Je transforme :</b> je cherche ${to} qui garde le même sens${e.type === 'ADJ' ? ' (avec une préposition : de, à, en…)' : ''}.`,
      `<b>Réponse :</b> ${esc(gn(e, e.vers[0]))}.`,
    ],
    hint: e.type === 'ADJ' ? 'Commence par « de », « à » ou « en ».' : 'Cherche un adjectif de la même famille.',
    fallback: `Pense au sens : ${gn(e)} = ${gn(e, e.vers[0])}.`,
  });
}
function transChoice(e, level, rng) {
  const FAM = [['de la mer', 'des mers', 'de la côte', 'de côte', 'marin', 'côtière'], ['pleine de courage', 'de courage', 'pleine de chaleur'], ['de pluie', 'pluvieux', 'pluvieuse'], ['de fleurs', 'de fleur', 'fleuri', 'florale'], ['de montagne', 'montagneux', 'montagneuse', 'de rochers', 'de roches'], ['de soleil', 'solaire', 'estival', 'ensoleillée']];
  const fam = (v) => FAM.findIndex((f) => f.includes(v));
  // Genre du nom (un / une) : un adjectif proposé doit être accordé, sinon le piège se voit trop.
  const gOf = (nom) => (/^(une|la)\b/.test(nom) ? 'f' : /^(un|le)\b/.test(nom) ? 'm' : '?');
  const cands = [];
  for (const o of GN11.map(lex)) {
    if (e.type === 'ADJ' && o.type === 'ADJ' && o.vers) cands.push(o.vers[0]); // un complément du nom : pas d'accord
    if (e.type === 'CDN') {
      if (o.type === 'CDN' && o.vers && gOf(o.nom) === gOf(e.nom)) cands.push(o.vers[0]);
      if (o.type === 'ADJ' && gOf(o.nom) === gOf(e.nom)) cands.push(o.exp);
    }
  }
  const others = [...new Set(cands)].filter((v) => !e.vers.includes(v) && v !== e.exp && (fam(v) < 0 || fam(v) !== fam(e.vers[0])));
  const wrong = shuffle(rng, others).slice(0, 2).map((v) => gn(e, v));
  const good = gn(e, e.vers[0]);
  const optsRaw = [...new Set([good, gn(e), ...wrong])];
  const opts = shuffle(rng, optsRaw);
  return head(e, level, 'choice', `11|transc|${gn(e)}`, {
    instr: `Remplace ${e.type === 'ADJ' ? 'l\'adjectif par un complément du nom' : 'le complément du nom par un adjectif'} : quel groupe garde le même sens ?`,
    q: `<span class="phrase">${esc(e.nom)}${/['’]$/.test(e.nom) ? '' : ' '}<span class="vb">${esc(e.exp)}</span></span>`, qPlain: `Transformer ${gn(e)}`,
    choices: opts.map(esc), correct: [opts.indexOf(good)], raw: true,
    choiceMsgs: opts.map((o) => (o === good ? null : o === gn(e) ? 'C\'est le groupe de départ : il faut le transformer.' : 'Ce groupe ne garde pas le même sens.')),
    answer: good, answerHtml: esc(good),
    solution: [
      `<b>Je repère le nom principal :</b> ${q(esc(e.nom))}.`,
      `<b>Je fais la différence :</b> ${why(e)}`,
      `<b>Je transforme</b> en gardant le sens : ${q(esc(gn(e)))} → ${q(esc(good))}.`,
      `<b>Je vérifie :</b> ${e.type === 'ADJ' ? 'le complément du nom commence par une préposition' : 'l\'adjectif s\'accorde avec le nom'}.`,
    ],
    hint: 'Les deux groupes doivent vouloir dire la même chose.', fallback: null,
  });
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank();
  for (const e of GN11.map(lex)) {
    B.push(1, 'ident', { e, kind: 'ident' });
    if (e.vers) { B.push(2, 'transc', { e, kind: 'transc' }); B.push(3, 'trans', { e, kind: 'trans' }); }
  }
  for (const x of SENTENCES) {
    for (const g of groupsOf(x.s).filter((g) => g[2] === 'EPI' || g[2] === 'CDN')) {
      B.push(g[2] === 'EPI' ? 1 : 2, 'fn', { x, g, kind: 'fn' });
      if (g[2] === 'CDN') B.push(3, 'head', { x, g, kind: 'head' });
    }
  }
  BANK = B;
  return B;
}
const WT = { 1: { ident: 3, fn: 1 }, 2: { ident: 1, transc: 3, fn: 1 }, 3: { trans: 3, transc: 1, head: 1 } };
const LBL = { EPI: 'adjectif', CDN: 'complément du nom' };
function make(it, level, rng) {
  if (it.kind === 'ident') return ident(it.e, level);
  if (it.kind === 'trans') return transInput(it.e, level);
  if (it.kind === 'transc') return transChoice(it.e, level, rng);
  if (it.kind === 'head') return pickHead(id, it.x, it.g, level);
  return fnChoice(id, it.x, it.g, ['EPI', 'CDN'], level, rng, { labels: LBL, instr: 'Le groupe en gras est-il un adjectif ou un complément du nom ?' });
}
export function random(level, rng = Math.random) { return make(drawFrom(bank(), WT, level, rng), level, rng); }
export function model() {
  const it = bank()[2].transc.find((i) => i.e.nom === 'un livre') || bank()[2].transc[0];
  return make(it, 2, () => 0.3);
}
export const all = () => allFrom(bank(), make);
