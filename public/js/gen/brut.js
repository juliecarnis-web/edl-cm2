// Conjugaison « brute » : sans phrase, sans s'attarder sur le sens.
// Les verbes sont ceux du livret de conjugaison de la classe (échelle Dubois-Buyse).
//  - flash   : un pronom au hasard + un verbe au hasard + le temps travaillé → une forme à écrire ;
//  - tableau : le verbe complet, à toutes les personnes (comme une fiche du livret).
// Chaque notion de conjugaison ne travaille que ses temps (01 présent, 02 impératif, 09 imparfait et
// passé composé, 14 imparfait et passé simple, 16 futur, 19 plus-que-parfait et passé composé).
import { conjugate, present, imparfait, participle, participleAgreed, auxOf, group, groupLabel, PERS, TENSES, TENSE_ART } from '../conj.js';
import { pick, q, esc, norm } from '../lib.js';

// Ordre du livret (fiches des pages 4 à 11).
export const LIVRET = ['chanter', 'être', 'avoir', 'faire', 'dire', 'pouvoir', 'aller', 'voir', 'vouloir', 'venir', 'devoir',
  'prendre', 'trouver', 'donner', 'falloir', 'parler', 'mettre', 'savoir', 'passer', 'regarder', 'aimer', 'croire', 'demander',
  'rester', 'répondre', 'entendre', 'penser', 'arriver', 'connaître', 'devenir', 'sentir', 'sembler', 'tenir', 'comprendre',
  'rendre', 'attendre', 'sortir'];
// Niveau 1 : les verbes du 1er groupe du livret. Niveau 2 : être, avoir et les verbes irréguliers les plus fréquents.
// Niveau 3 : tous les verbes du livret.
export const POOLS = {
  1: LIVRET.filter((v) => group(v) === 1),
  2: ['être', 'avoir', 'aller', 'faire', 'dire', 'pouvoir', 'voir', 'vouloir', 'venir', 'devoir', 'prendre'],
  3: LIVRET,
};
export const BRUT_TENSES = { '01': ['pr'], '02': ['imper'], '09': ['imp', 'pc'], '14': ['imp', 'ps'], '16': ['fut'], '19': ['pqp', 'pc'] };
// Verbes sans impératif en usage courant.
const NO_IMPER = new Set(['pouvoir', 'falloir', 'devoir', 'sembler', 'vouloir']);
const IMPER_PERS = ['2s', '1p', '2p'];
const VOWEL = /^([aeiouyéèêëàâîïôûœæ]|h(abit|ésit|érit|umi|onor))/i;
const COMPOUND = ['pc', 'pqp'];
const ALL_T = ['pr', 'imp', 'ps', 'fut', 'pc', 'pqp'];
const ENDS = { imp: ['ais', 'ais', 'ait', 'ions', 'iez', 'aient'], fut: ['ai', 'as', 'a', 'ons', 'ez', 'ont'] };
const idx = (p) => PERS.indexOf(p);
const TNAME = (t) => (t === 'imp' ? "l'imparfait" : t === 'imper' ? "l'impératif" : 'le ' + TENSES[t]);

const verbsFor = (T, level) => POOLS[level].filter((v) => (T === 'imper' ? !NO_IMPER.has(v) : true));
const persFor = (v, T) => (v === 'falloir' ? ['3s'] : T === 'imper' ? IMPER_PERS : PERS);

/** Pronoun affiché + accord (elle, elles). */
const PRO_CHOICES = { '1s': ['je'], '2s': ['tu'], '3s': ['il', 'elle', 'on'], '1p': ['nous'], '2p': ['vous'], '3p': ['ils', 'elles'] };
const withPro = (pro, form) => (pro === 'je' && VOWEL.test(form) ? `j’${form}` : `${pro} ${form}`);

function forms(v, T, pers, pro = null) {
  const fem = pro === 'elle' || pro === 'elles';
  const c = conjugate(v, T, pers, { fem });
  if (!c.form) return null;
  const acc = new Set(c.accepted);
  // Tableau : « il / elle / on », « ils / elles » → les deux accords sont admis avec être.
  if (pro === null && COMPOUND.includes(T) && c.aux === 'être' && ['3s', '3p'].includes(pers)) for (const a of conjugate(v, T, pers, { fem: true }).accepted) acc.add(a);
  return { ...c, accepted: [...acc], fem };
}

/** Réponses fausses fréquentes, avec un message ciblé. */
function trapsFor(v, T, pers, pro, c) {
  const out = [], seen = new Set(c.accepted.map(norm));
  const add = (f, msg) => { if (!f) return; const k = norm(f); if (seen.has(k)) return; seen.add(k); out.push({ f, msg }); };
  const g = group(v), shown = pro ?? { '2s': 'tu', '1p': 'nous', '2p': 'vous' }[pers];
  if (T === 'imper') {
    if (pers === '2s' && g === 1) add(present(v, '2s'), `À l'impératif, les verbes en -er n'ont pas de s avec « tu » : ${c.form} !`);
    for (const P of IMPER_PERS.filter((p) => p !== pers)) add(conjugate(v, 'imper', P).form, `Cette forme va avec « ${{ '2s': 'tu', '1p': 'nous', '2p': 'vous' }[P]} ». Ici, c'est « ${shown} ».`);
    if (['être', 'avoir', 'savoir'].includes(v)) add(present(v, pers), `${q(v)} a une forme spéciale à l'impératif : ${c.form} !`);
    add(v, `Tu as écrit l'infinitif. Il faut conjuguer le verbe à l'impératif.`);
    return out;
  }
  for (const P of PERS.filter((p) => p !== pers)) {
    const f = conjugate(v, T, P, { fem: c.fem }).form;
    add(f, `Cette forme va avec ${q(PRO_CHOICES[P].join(' / '))}. Ici, le pronom est ${q(shown)}.`);
  }
  for (const T2 of ALL_T.filter((t) => t !== T)) add(conjugate(v, T2, pers, { fem: c.fem }).form, `C'est ${TNAME(T2)}. La consigne demande ${TNAME(T)}.`);
  add(v, `Tu as écrit l'infinitif. Il faut conjuguer le verbe ${TENSE_ART[T]}.`);
  if (T === 'pr' && g === 1 && pers === '2s') add(present(v, '3s'), `Avec « tu », la terminaison est -es : tu ${c.form}.`);
  if (T === 'pr' && g === 1 && pers === '3p') add(present(v, '1p').replace(/ons$/, 'es'), `Avec « ils / elles », la terminaison est -ent (on ne l'entend pas) : ${c.form}.`);
  if (T === 'fut') {
    if (g === 3 && !['être', 'avoir'].includes(v)) add(v.replace(/e$/, '') + ENDS.fut[idx(pers)], `${q(v)} a un radical spécial au futur : ${c.form}.`);
    if (pers === '1s') add(c.form + 's', '-rais, c\'est le conditionnel. Au futur, avec « je », la terminaison est -rai.');
    if (g === 1) add(v.slice(0, -2) + 'r' + ENDS.fut[idx(pers)], `Au futur, un verbe en -er garde son e : ${c.form}.`);
  }
  if (T === 'ps') {
    const R = v.slice(0, -2);
    if (g === 1) add(R + ['is', 'is', 'it', 'îmes', 'îtes', 'irent'][idx(pers)], `Les verbes en -er font -ai, -as, -a, -âmes, -âtes, -èrent au passé simple : ${c.form}.`);
    if (g === 1 && pers === '3p') add(R + 'arent', `Avec « ils / elles », les verbes en -er font -èrent : ${c.form}.`);
    if (g === 1 && pers === '1s') add(R + 'ais', `-ais, c'est l'imparfait. Au passé simple, avec « je », les verbes en -er font -ai : ${c.form}.`);
  }
  if (T === 'imp' && ['1s', '2s', '3s'].includes(pers)) add(c.form.replace(/ait$/, 'ais').replace(/ais$/, pers === '3s' ? 'ais' : 'ait'), 'À l\'imparfait : je / tu -ais, il / elle / on -ait.');
  if (COMPOUND.includes(T)) {
    const other = c.aux === 'être' ? 'avoir' : 'être';
    const af2 = T === 'pc' ? present(other, pers) : imparfait(other, pers);
    add(`${af2} ${c.aux === 'être' ? participle(v) : participleAgreed(v, c.fem, pers.endsWith('p'))}`, `${q(v)} se conjugue avec l'auxiliaire <b>${c.aux}</b> ${TENSE_ART[T]}.`);
    if (c.aux === 'être') {
      if (c.fem || pers.endsWith('p')) add(`${c.af} ${participle(v)}`, `Avec l'auxiliaire être, le participe passé s'accorde avec le sujet ${q(shown)} (${c.fem ? 'féminin' : 'masculin'}, ${pers.endsWith('p') ? 'pluriel' : 'singulier'}).`);
    } else {
      add(`${c.af} ${participle(v)}s`, 'Avec l\'auxiliaire avoir, le participe passé ne s\'accorde pas avec le sujet.');
      add(`${c.af} ${participle(v)}e`, 'Avec l\'auxiliaire avoir, le participe passé ne s\'accorde pas avec le sujet.');
    }
    if (g === 1) add(`${c.af} ${v}`, 'Après l\'auxiliaire, on écrit le participe passé en -é, pas l\'infinitif en -er.');
    add(c.af, `Il manque le participe passé : ${TENSES[T]} = auxiliaire + participe passé.`);
    add(c.pp, `Il manque l'auxiliaire (${c.aux}) : ${TENSES[T]} = auxiliaire + participe passé.`);
  }
  return out;
}

const SPECIAL_FUT = ['être', 'avoir', 'aller', 'faire', 'pouvoir', 'vouloir', 'savoir', 'voir', 'devoir', 'venir', 'tenir', 'devenir', 'falloir'];
/** La règle du temps, appliquée au verbe. */
function rule(v, T) {
  const g = group(v), f = (p, t = T) => conjugate(v, t, p).form;
  if (v === 'falloir') return `${q('falloir')} ne se conjugue qu'avec « il » : il ${f('3s')}.`;
  if (T === 'pr') return g === 1 ? 'Au présent, les verbes en -er font : -e, -es, -e, -ons, -ez, -ent.' : `${q(v)} est un verbe ${['être', 'avoir'].includes(v) ? 'auxiliaire' : 'du 3e groupe'}, irrégulier : je le connais par cœur : ${withPro('je', f('1s'))}, nous ${f('1p')}, ils ${f('3p')}.`;
  if (T === 'imp') return v === 'être' ? 'À l\'imparfait, « être » a un radical spécial : ét- + -ais, -ais, -ait, -ions, -iez, -aient.' : `À l'imparfait : je pars du radical de « nous » au présent (nous ${f('1p', 'pr')}) et j'ajoute -ais, -ais, -ait, -ions, -iez, -aient.`;
  if (T === 'fut') return `Au futur : ${SPECIAL_FUT.includes(v) ? `${q(v)} a un radical spécial (${f('1s').replace(/ai$/, '')}-)` : `je garde l'infinitif${v.endsWith('e') ? ' sans le e final' : ''}`} et j'ajoute -ai, -as, -a, -ons, -ez, -ont.`;
  if (T === 'ps') return g === 1 || v === 'aller' ? 'Au passé simple, les verbes en -er font : -ai, -as, -a, -âmes, -âtes, -èrent.' : `Au passé simple, ${q(v)} fait : ${withPro('je', f('1s'))}, il ${f('3s')}, ils ${f('3p')}.`;
  if (T === 'imper') return `L'impératif se conjugue sans sujet, avec tu, nous et vous seulement${g === 1 ? ' ; les verbes en -er n\'ont pas de s avec tu' : ''}${['être', 'avoir', 'savoir'].includes(v) ? ` ; ${q(v)} a des formes spéciales` : ''}.`;
  const c = conjugate(v, T, '3s');
  return `${TENSES[T][0].toUpperCase() + TENSES[T].slice(1)} : auxiliaire <b>${c.aux}</b> ${T === 'pc' ? 'au présent' : 'à l\'imparfait'} + participe passé (${participle(v)}).${c.aux === 'être' ? ' Avec être, le participe passé s\'accorde avec le sujet.' : ''}`;
}
const GL = (v) => (['être', 'avoir'].includes(v) ? 'verbe auxiliaire (il n’appartient à aucun groupe)' : groupLabel(v));
const viz = (v, T, pers, fem = false) => [T === 'imper' ? { t: 'imper', inf: v, pers } : { t: 'tense', inf: v, tense: T, pers, fem }];
const OK_WORDS = { je: ['je', "j'"], tu: ['tu'], il: ['il'], elle: ['elle'], on: ['on'], nous: ['nous'], vous: ['vous'], ils: ['ils'], elles: ['elles'] };

/** Flash : pronom + verbe + temps → une forme. */
export function flash(id, level, T, v, pers, pro) {
  const c = forms(v, T, pers, pro);
  if (!c) return null;
  const imper = T === 'imper';
  const label = imper ? `(${{ '2s': 'tu', '1p': 'nous', '2p': 'vous' }[pers]})` : pro === 'je' && VOWEL.test(c.form) ? 'j’' : pro;
  const ans = imper ? `${c.form} !` : withPro(pro, c.form);
  return {
    notion: id, brut: true, level, kind: 'input', key: `${id}|brut|f|${T}|${v}|${pers}|${pro ?? ''}`,
    instr: `Conjugue le verbe ${TENSE_ART[T]}.`,
    q: `<span class="cjf"><span class="nw"><span class="pro">${esc(label)}</span>${label.endsWith('’') ? '' : ' '}<span class="trou" aria-label="verbe à conjuguer"></span>${imper ? '&nbsp;!' : ''}</span> <span class="inf">(${esc(v)})</span></span>`,
    qPlain: `${label}${label.endsWith('’') ? '' : ' '}…… (${v}) ${TENSE_ART[T]}`,
    answer: c.form, accepted: c.accepted, okWords: imper ? [] : OK_WORDS[pro], answerHtml: esc(ans), inputHint: 'le verbe conjugué',
    traps: trapsFor(v, T, pers, pro, c),
    solution: [
      `<b>Je lis la consigne.</b> Verbe ${q(v)}, ${imper ? 'personne' : 'pronom'} ${q(imper ? label : pro)}, ${TENSE_ART[T]}.`,
      `<b>Je cherche l'infinitif et son groupe.</b> ${esc(v)} : ${GL(v)}.`,
      `<b>J'applique la règle.</b> ${rule(v, T)}`,
      `<b>Je vérifie.</b> ${esc(ans)}`,
    ],
    viz: viz(v, T, pers, c.fem),
    hint: COMPOUND.includes(T) ? `${TENSES[T]} = auxiliaire + participe passé. Quel auxiliaire va avec ${q(v)} ?` : `Pense aux terminaisons ${TENSE_ART[T]} avec ${q(imper ? label : pro)}.`,
    fallback: `Vérifie la terminaison ${TENSE_ART[T]} avec ${q(imper ? label : pro)}.`,
  };
}

const ROW_LABEL = { '1s': 'je (j’)', '2s': 'tu', '3s': 'il / elle / on', '1p': 'nous', '2p': 'vous', '3p': 'ils / elles' };
/** Tableau : le verbe complet. */
export function table(id, level, T, v) {
  const imper = T === 'imper';
  const rows = persFor(v, T).map((p) => {
    const c = forms(v, T, p, null);
    const lab = imper ? `(${{ '2s': 'tu', '1p': 'nous', '2p': 'vous' }[p]})` : ROW_LABEL[p];
    const shown = imper ? c.form + ' !' : p === '1s' ? withPro('je', c.form) : `${lab.split(' / ')[0]} ${c.form}`;
    return { p, label: lab, answer: c.form, accepted: c.accepted, okWords: imper ? [] : p === '1s' ? ['je', "j'"] : lab.split(' / '), traps: trapsFor(v, T, p, imper ? null : lab.split(' / ')[0], c), shown };
  });
  if (rows.length < 3) return null;
  const grid = (cells) => `<table class="cjgrid"><caption>${esc(v)} · ${TENSES[T]}</caption><tbody>${rows.map((r, k) => `<tr><th scope="row">${esc(r.label)}</th><td>${cells(r, k)}</td></tr>`).join('')}</tbody></table>`;
  return {
    notion: id, brut: true, level, kind: 'table', key: `${id}|brut|t|${T}|${v}`,
    instr: `Conjugue le verbe ${q(v)} ${TENSE_ART[T]} ${imper ? 'aux trois personnes' : 'à toutes les personnes'}.`,
    q: grid(() => '<span class="trou"></span>'),
    qPlain: `${v} ${TENSE_ART[T]} (${imper ? 'tu, nous, vous' : 'toutes les personnes'})`,
    rows, answer: rows.map((r) => r.answer).join(' / '), answerLine: rows.map((r) => r.shown).join(', '), cap: `${v} · ${TENSES[T]}`, answerHtml: grid((r) => `<b>${esc(r.answer)}</b>`),
    solution: [
      `<b>Je lis la consigne.</b> Verbe ${q(v)}, ${TENSE_ART[T]}, ${imper ? 'avec tu, nous et vous' : 'aux six personnes'}.`,
      `<b>Je cherche l'infinitif et son groupe.</b> ${esc(v)} : ${GL(v)}.`,
      `<b>J'applique la règle.</b> ${rule(v, T)}`,
      `<b>Je relis mon tableau.</b> ${rows.map((r) => esc(r.shown)).join(', ')}.`,
    ],
    viz: viz(v, T, imper ? '2s' : '3s'),
    hint: `${rule(v, T).replace(/<[^>]+>/g, '').split(':')[0]} : pense aux terminaisons de chaque personne.`,
    fallback: null,
  };
}

/** Un exercice brut au hasard pour la notion id, au niveau donné. */
export function random(id, level, rng = Math.random) {
  const T = pick(rng, BRUT_TENSES[id]);
  for (let t = 0; t < 20; t++) {
    const v = pick(rng, verbsFor(T, level));
    if (rng() < 0.4 && v !== 'falloir') { const ex = table(id, level, T, v); if (ex) return ex; }
    const pers = pick(rng, persFor(v, T));
    const ex = flash(id, level, T, v, pers, T === 'imper' ? null : v === 'falloir' ? 'il' : pick(rng, PRO_CHOICES[pers]));
    if (ex) return ex;
  }
  return null;
}

/** Tous les exercices bruts possibles d'une notion (pour les tests). */
export function all(id) {
  const out = [];
  for (const level of [1, 2, 3]) for (const T of BRUT_TENSES[id]) for (const v of verbsFor(T, level)) {
    const tb = v === 'falloir' ? null : table(id, level, T, v);
    if (tb) out.push(tb);
    for (const p of persFor(v, T)) for (const pro of T === 'imper' ? [null] : v === 'falloir' ? ['il'] : PRO_CHOICES[p]) { const f = flash(id, level, T, v, p, pro); if (f) out.push(f); }
  }
  return out;
}
