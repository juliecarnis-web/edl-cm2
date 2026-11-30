// 12 — Je choisis l'infinitif en -er, le participe passé en -é ou l'imparfait en -ais, -ait, -aient.
// Sources : mots marqués /INF et /PPA, et verbes à l'imparfait, dans le cahier et les textes.
import { SENTENCES, toks, renderToks, plain, sourceHtml } from '../textes.js';
import { group, bare, PRONOUN } from '../conj.js';
import { shuffle, pick, q, esc } from '../lib.js';

export const id = '12';
const PREP = /^(à|de|d'|pour|sans|par|en|avant|après|au|aux)$/i;
const AUX = /^(a|ai|as|avons|avez|ont|avait|avais|avaient|avions|aviez|est|es|suis|sont|sommes|êtes|était|étais|étaient|été|eu)$/i;

function targets(x) {
  const L = toks(x.s), out = [];
  L.forEach((t, k) => {
    if (t.tag === 'INF' && /er$/.test(t.w)) out.push({ k, kind: 'inf', stem: t.w.slice(0, -2), end: 'er' });
    if (t.tag === 'PPA' && /(é|ée|és|ées)$/.test(t.w)) { const m = t.w.match(/^(.*?)(é|ée|és|ées)$/); out.push({ k, kind: 'pp', stem: m[1], end: m[2] }); }
  });
  for (const v of x.s.verbs) {
    if (v.tense !== 'imp' || v.x) continue;
    const w = L[v.i].w, m = w.match(/^(.*?)(ais|ait|aient)$/);
    if (m) out.push({ k: v.i, kind: 'imp', stem: m[1], end: m[2], v, g1: group(v.inf) === 1 });
  }
  return out;
}

function options(T, rng) {
  if (T.kind === 'imp' && !T.g1) return ['ais', 'ait', 'aient'];
  const base = T.kind === 'inf' ? ['er', 'é', 'ait', 'ez'] : T.kind === 'pp' ? [T.end, 'er', 'ait', T.end === 'é' ? 'ée' : 'é'] : [T.end, 'er', 'é', T.end === 'ait' ? 'aient' : 'ait'];
  return [...new Set(base)];
}

const WHY = {
  inf: (prev) => `${prev ? `Après ${q(prev)}, ` : ''}on peut dire « mordre » (ou « mordre ») : c'est un <b>infinitif</b> → <b>-er</b>.`,
  pp: (prev, T) => `${prev && AUX.test(prev) ? `Après l'auxiliaire ${q(prev)}, ` : ''}on peut dire « mordu » : c'est un <b>participe passé</b> → <b>-é</b>${T.end !== 'é' ? ` (accordé : ${T.end})` : ''}.`,
  imp: (prev, T) => `Le verbe est conjugué avec son sujet ; on peut dire « mordait » : c'est l'<b>imparfait</b> → <b>-${T.end}</b> (je, tu -ais ; il, elle -ait ; ils, elles -aient).`,
};
const MSG = (T, opt, subj) => {
  if (opt === 'er') return 'Remplace par « mordre » : est-ce que ça marche ? Non. Ce n\'est pas un infinitif.';
  if (/^é/.test(opt)) return T.kind === 'pp' ? 'C\'est bien un participe passé, mais regarde l\'accord avec le sujet (avec être) ou le nom qu\'il complète.' : 'Remplace par « mordu » : est-ce que ça marche ? Non. Ce n\'est pas un participe passé.';
  if (opt === 'ez') return '-ez va avec « vous ». Ici, il n\'y a pas de « vous ».';
  if (/^ai/.test(opt)) return T.kind === 'imp' ? `Regarde le sujet ${subj ? q(subj) : ''} : je / tu → -ais ; il / elle → -ait ; ils / elles → -aient.` : 'Remplace par « mordait » : est-ce que ça marche ? Non. Ce n\'est pas un verbe conjugué à l\'imparfait.';
  return null;
};

function build(x, T, level = null, rng = Math.random) {
  const L = toks(x.s);
  const prevTok = [...L.slice(0, T.k)].reverse().find((t) => t.word);
  const prev = prevTok?.w;
  const opts = shuffle(rng, options(T, rng));
  const subj = T.v && T.v.g >= 0 ? plain(L.slice(x.s.groups[T.v.g][0], x.s.groups[T.v.g][1] + 1)) : null;
  const lvl = level ?? (T.kind === 'inf' && prev && PREP.test(prev) ? 1 : T.kind === 'pp' && T.end === 'é' ? 1 : 2);
  const shown = (e) => `${esc(T.stem)}<span class="trou short" aria-label="terminaison"></span>`;
  return {
    notion: id, sid: x.s.id, src: sourceHtml(x.t, x.s), long: true,
    level: lvl, kind: 'choice', key: `12|${x.s.id}|${T.k}`,
    instr: 'Choisis la bonne terminaison.',
    q: `<span class="phrase">${renderToks(L, { repl: { [T.k]: shown() } })}</span>`,
    qPlain: renderToks(L, { repl: { [T.k]: `${T.stem}…` } }).replace(/<[^>]+>/g, ''),
    choices: opts.map((o) => `-${o}`), correct: [opts.indexOf(T.end)], choiceMsgs: opts.map((o) => (o === T.end ? null : MSG(T, o, subj))),
    answer: T.end, answerHtml: esc(L[T.k].w),
    solution: [
      `<b>Je repère le mot :</b> ${q(T.stem + '…')}. Il se termine par le son [é].`,
      `<b>Je le remplace par un verbe du 3e groupe</b> (mordre, mordu, mordait) pour entendre la différence.`,
      `<b>Je décide :</b> ${WHY[T.kind](prev, T)}`,
      `<b>J'écris :</b> ${renderToks(L, { cls: { [T.k]: 'vbox' } })}`,
    ],
    viz: [{ t: 'html', html: '<table class="ctab"><tbody><tr><td>infinitif</td><td>mang<span class="ter">er</span> → <i>mordre</i></td></tr><tr><td>participe passé</td><td>mang<span class="ter">é</span> → <i>mordu</i></td></tr><tr><td>imparfait</td><td>mange<span class="ter">ait</span> → <i>mordait</i></td></tr></tbody></table>' }],
    hint: 'Remplace le mot par « mordre », « mordu » ou « mordait » : lequel convient ?',
    fallback: 'Remplace par « mordre », « mordu » ou « mordait » pour choisir.',
  };
}

let BANK = null;
export function bank() {
  if (BANK) return BANK;
  const B = { 1: [], 2: [], 3: [] };
  for (const x of SENTENCES) for (const T of targets(x)) {
    const ex = build(x, T);
    B[ex.level].push({ x, T });
    if (ex.level === 2 && targets(x).length > 1) B[3].push({ x, T });
  }
  if (!B[3].length) B[3] = B[2];
  BANK = B;
  return B;
}
export function random(level, rng = Math.random) { const it = pick(rng, bank()[level]); return build(it.x, it.T, level, rng); }
export function model() { const it = bank()[1][0]; return build(it.x, it.T, 1, () => 0.5); }
export function all() { const out = []; for (const l of [1, 2, 3]) for (const it of bank()[l]) out.push(build(it.x, it.T, l)); return out; }
