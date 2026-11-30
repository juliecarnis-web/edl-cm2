// 08 — Je maîtrise la forme interrogative (intonation, est-ce que, inversion du sujet).
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { questionForms, questionKind, typeOf, text, inverted, VOWEL } from '../phrase.js';
import { q, esc, cap } from '../lib.js';
import { drawFrom, newBank, sentenceChoice, allFrom } from './common.js';

export const id = '08';
const KINDS = ['intonation', 'est-ce que', 'inversion'];
const LABEL = { intonation: 'par l\'intonation seule', 'est-ce que': 'avec « est-ce que »', inversion: 'par inversion du sujet' };
const DESC = { intonation: 'la phrase garde l\'ordre normal, seule l\'intonation (et le point d\'interrogation) change', 'est-ce que': 'on ajoute « est-ce que » au début et on garde l\'ordre normal', inversion: 'le sujet est placé après le verbe, relié par un trait d\'union' };
/** Remplace un mot sans tenir compte de la majuscule (et garde la majuscule). */
const rep = (str, w, nw) => str.replace(new RegExp(w.replace(/[-]/g, '\\-'), 'i'), (m) => (m[0] !== m[0].toLowerCase() ? cap(nw) : nw));
const base = (x, extra) => ({ notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true, viz: [], ...extra });

function identKind(x, L, kind, level, key) {
  return base(x, {
    level, kind: 'choice', key,
    instr: 'Comment cette question est-elle construite ?',
    q: `<span class="phrase">${esc(text(L))}</span>`, qPlain: `Forme de la question : ${text(L)}`,
    choices: KINDS.map((k) => LABEL[k]), correct: [KINDS.indexOf(kind)],
    choiceMsgs: KINDS.map((k) => (k === kind ? null : `Ici, ${DESC[kind]}.`)),
    answer: LABEL[kind], answerHtml: LABEL[kind],
    solution: [
      '<b>Je repère le verbe et son sujet.</b>',
      kind === 'inversion' ? '<b>Le sujet est après le verbe</b>, avec un trait d\'union : c\'est une inversion.' : kind === 'est-ce que' ? '<b>La question commence par « est-ce que »</b> et le sujet reste devant le verbe.' : '<b>L\'ordre des mots est celui d\'une phrase déclarative :</b> seule l\'intonation montre la question.',
      `<b>Je conclus :</b> ${DESC[kind]}.`,
      '<b>Je n\'oublie pas</b> le point d\'interrogation (?) à la fin.',
    ],
    hint: 'Regarde où est le sujet : devant ou derrière le verbe ? Y a-t-il « est-ce que » ?', fallback: null,
  });
}

function inputInversion(x, Q, level) {
  const L = toks(x.s);
  const inv = Q.forms.inversion;
  const k = inv.findIndex((t) => t.w.toLowerCase() === Q.invWord.toLowerCase());
  const ans = Q.invWord.toLowerCase();
  const vw = toks(x.s)[Q.v.i].w;
  const traps = [];
  const add = (f, msg) => { if (f && f.toLowerCase() !== ans && !traps.some((t) => t.f === f)) traps.push({ f, msg }); };
  add(`${vw} ${Q.pro}`, 'Entre le verbe et le pronom inversé, on met un trait d\'union : ' + Q.invWord.toLowerCase() + '.');
  if (Q.invWord.includes('-t-')) { add(`${vw}-${Q.pro}`, 'Entre deux voyelles, on ajoute -t- pour que ce soit plus facile à prononcer : ' + ans + '.'); add(`${vw}-t'${Q.pro}`, 'On écrit -t- avec deux traits d\'union, pas d\'apostrophe.'); }
  else if (/^(il|elle|on)$/.test(Q.pro)) add(`${vw}-t-${Q.pro}`, 'Le verbe se termine déjà par une consonne : pas besoin de -t-.');
  const other = { il: 'ils', ils: 'il', elle: 'elles', elles: 'elle' }[Q.pro];
  if (other) add(inverted(vw, other), `Le pronom reprend le sujet : ${Q.subjPro ? q(Q.pro) : `${q(plain(L.slice(x.s.groups[Q.v.g][0], x.s.groups[Q.v.g][1] + 1)))} → ${Q.pro}`}.`);
  if (!Q.subjPro) add(Q.pro === 'ils' || Q.pro === 'elles' ? `${vw}-${Q.pro === 'ils' ? 'elles' : 'ils'}` : null, `Le pronom doit avoir le même genre que le sujet : ${Q.pro}.`);
  return base(x, {
    level, kind: 'input', key: `08|inv|${x.s.id}`,
    instr: 'Transforme la phrase en question par <b>inversion du sujet</b> : écris le verbe et le pronom.',
    q: `<span class="phrase"><small class="from">${renderToks(L)}</small><br>→ ${renderToks(inv, { repl: { [k]: '<span class="trou" aria-label="verbe et pronom"></span>' } })}</span>`,
    qPlain: `${plain(L)} → ${text(inv).replace(Q.invWord, '……')}`,
    answer: ans, accepted: [ans], okWords: [], answerHtml: esc(Q.invWord), inputHint: 'verbe-pronom', traps,
    solution: [
      '<b>Je choisis le type de question :</b> une question fermée (réponse oui / non) par inversion.',
      `<b>Je transforme la phrase :</b> ${Q.subjPro ? `le pronom sujet ${q(Q.pro)} passe après le verbe` : `je garde le sujet et j'ajoute après le verbe le pronom qui le reprend (${q(Q.pro)})`}, relié par un trait d'union${Q.invWord.includes('-t-') ? ' ; entre deux voyelles, j\'ajoute -t-' : ''}.`,
      '<b>J\'écris avec la bonne ponctuation :</b> un point d\'interrogation.',
      `<b>Réponse :</b> ${esc(text(inv))}`,
    ],
    hint: Q.invWord.includes('-t-') ? 'Le verbe finit par une voyelle et le pronom commence par une voyelle : pense au -t-.' : 'Verbe + trait d\'union + pronom.',
    fallback: 'Écris le verbe, un trait d\'union, puis le pronom sujet.',
  });
}

function chooseForm(x, Q, kind, level, rng) {
  const L = toks(x.s);
  const good = text(Q.forms[kind]);
  const opts = [{ text: good, ok: true }];
  if (kind === 'inversion') {
    opts.push({ text: rep(good, Q.invWord, Q.invWord.replace(/-t-|-/, ' ')), why: 'Il manque le trait d\'union entre le verbe et le pronom.' });
    if (Q.invWord.includes('-t-')) opts.push({ text: rep(good, Q.invWord, Q.invWord.replace('-t-', '-')), why: 'Entre deux voyelles, on ajoute -t-.' });
    else opts.push({ text: good.replace(/\s*\?$/, '.'), why: 'Une question se termine par un point d\'interrogation.' });
    opts.push({ text: rep(text(Q.forms['est-ce que']), toks(x.s)[Q.v.i].w, Q.invWord), why: 'Avec « est-ce que », on n\'inverse pas le sujet.' });
  } else {
    const ecq = text(Q.forms['est-ce que']);
    opts.push({ text: ecq.replace(/(est-ce) qu['’](\S)/i, '$1 que $2'), why: 'Devant une voyelle, « que » devient « qu\' ».' });
    opts.push({ text: ecq.replace(/\s*\?$/, '.'), why: 'Une question se termine par un point d\'interrogation.' });
    opts.push({ text: rep(ecq, toks(x.s)[Q.v.i].w, Q.invWord), why: 'Avec « est-ce que », on n\'inverse pas le sujet.' });
  }
  return sentenceChoice(base(x, {
    level, key: `08|choix|${kind}|${x.s.id}`,
    instr: `Transforme la phrase en question ${kind === 'inversion' ? 'par inversion du sujet' : 'avec « est-ce que »'} : quelle est la bonne réponse ?`,
    q: `<span class="phrase">${renderToks(L)}</span>`, qPlain: `Question (${kind}) : ${plain(L)}`,
    answer: good, answerHtml: esc(good),
    solution: [
      '<b>Je choisis le type de question :</b> réponse oui / non.',
      `<b>Je transforme :</b> ${DESC[kind]}.`,
      '<b>J\'écris avec la bonne ponctuation :</b> ?',
      `<b>Réponse :</b> ${esc(good)}`,
    ],
    hint: kind === 'inversion' ? 'Verbe + trait d\'union + pronom (et -t- entre deux voyelles).' : '« Est-ce que » au début, ordre normal, point d\'interrogation.', fallback: null,
  }), opts, rng);
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = newBank();
  for (const x of SENTENCES) {
    const L = toks(x.s);
    if (typeOf(x.s) === 'interrogative' && x.s.text.length < 110) B.push(1, 'identText', { x, kind: 'identText' });
    const Q = questionForms(x);
    if (!Q) continue;
    // « est-ce que » et l'intonation sont des tournures de l'oral : on ne les fabrique pas sur un passé simple (« Est-ce qu'il apparut ? »).
    const ps = x.s.verbs.some((v) => v.tense === 'ps');
    for (const k of KINDS) if (!ps || k === 'inversion') B.push(1, 'ident', { x, Q, form: k, kind: 'ident' });
    B.push(Q.subjPro || x.t.kind === 'manuel' ? 2 : 3, 'inv', { x, Q, kind: 'inv' });
    B.push(Q.invWord.includes('-t-') || !Q.subjPro ? 3 : 2, 'choixInv', { x, Q, kind: 'choixInv' });
    if (!ps) B.push(2, 'choixEcq', { x, Q, kind: 'choixEcq' });
  }
  BANK = B;
  return B;
}
const W = { 1: { identText: 2, ident: 3 }, 2: { inv: 3, choixInv: 2, choixEcq: 2 }, 3: { inv: 3, choixInv: 3 } };
function make(it, level, rng) {
  if (it.kind === 'identText') { const L = toks(it.x.s); return identKind(it.x, L, questionKind(L), level, `08|identT|${it.x.s.id}`); }
  if (it.kind === 'ident') return identKind(it.x, it.Q.forms[it.form], it.form, level, `08|ident|${it.form}|${it.x.s.id}`);
  if (it.kind === 'inv') return inputInversion(it.x, it.Q, level);
  return chooseForm(it.x, it.Q, it.kind === 'choixInv' ? 'inversion' : 'est-ce que', level, rng);
}
export function random(level, rng = Math.random) { return make(drawFrom(bank(), W, level, rng), level, rng); }
export function model() { const it = bank()[2].inv.find((i) => i.x.t.kind === 'manuel') || bank()[2].inv[0]; return make(it, 2, () => 0.3); }
export const all = () => allFrom(bank(), make);
