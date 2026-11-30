// Registre des générateurs + vérification des réponses.
// Ajouter une notion : créer gen/nXX.js (build…, random(niveau, rng), model()) et l'inscrire ici.
import { norm, plain } from '../lib.js';
import * as n00 from './n00.js';
import * as n01 from './n01.js';
import * as n05 from './n05.js';
import * as n06 from './n06.js';
import * as n08 from './n08.js';
import * as n02 from './n02.js';
import * as n03 from './n03.js';
import * as n04 from './n04.js';
import * as n07 from './n07.js';
import * as n09 from './n09.js';
import * as n10 from './n10.js';
import * as n11 from './n11.js';
import * as n13 from './n13.js';
import * as n17 from './n17.js';
import * as n18 from './n18.js';
import * as n21 from './n21.js';
import * as n22 from './n22.js';
import * as n12 from './n12.js';
import * as n14 from './n14.js';
import * as n15 from './n15.js';
import * as n16 from './n16.js';
import * as n19 from './n19.js';
import * as n20 from './n20.js';

export const GENS = { '00': n00, '01': n01, '05': n05, '06': n06, '08': n08, '02': n02, '03': n03, '04': n04, '07': n07, '09': n09, '10': n10, '11': n11, '13': n13, '17': n17, '18': n18, '21': n21, '22': n22, '12': n12, '14': n14, '15': n15, '16': n16, '19': n19, '20': n20 };

/** Fabrique un exercice (niveau 1 à 3) pour une notion. */
export function makeExercise(id, level, rng = Math.random) {
  return GENS[id].random(level, rng);
}

/** Exemple modelé (fixe) d'une notion. */
export function makeModel(id) {
  return GENS[id].model();
}

/** Génère n exercices tous différents. */
export function makeSet(id, levels, rng = Math.random) {
  const out = [], seen = new Set();
  let guard = 0;
  while (out.length < levels.length && guard++ < 400) {
    const ex = makeExercise(id, levels[out.length], rng);
    if (seen.has(ex.key)) continue;
    seen.add(ex.key);
    out.push(ex);
  }
  return out;
}

/**
 * Vérifie une réponse.
 *  - input  : response = texte saisi
 *  - choice : response = indice choisi
 *  - multi  : response = tableau d'indices
 *  - pick   : response = tableau des indices des mots cliqués
 * Retourne { valid, ok, msg }.
 */
export function check(ex, response) {
  if (ex.kind === 'input') {
    let r = norm(response);
    if (!r) return { valid: false, ok: false, msg: 'Écris ta réponse dans la case.' };
    // L'élève peut recopier les petits mots déjà écrits devant le trou (s'éveille, n'a, il garde…).
    const parts = r.replace(/'/g, "' ").split(' ').filter(Boolean);
    const okW = new Set(ex.okWords || []);
    while (parts.length > 1 && okW.has(parts[0])) parts.shift();
    r = parts.join(' ').replace(/' /g, "'");
    if ((ex.accepted || [ex.answer]).some((a) => norm(a) === r)) return { valid: true, ok: true };
    const t = ex.traps?.find((x) => norm(x.f) === r);
    if (t) return { valid: true, ok: false, msg: t.msg };
    if ((ex.accepted || [ex.answer]).some((a) => plain(a) === plain(r))) return { valid: true, ok: false, msg: 'Presque ! Regarde bien les accents et la cédille.' };
    return { valid: true, ok: false, msg: ex.fallback || null };
  }
  if (ex.kind === 'choice') {
    if (response === null || response === undefined) return { valid: false, ok: false, msg: 'Choisis une réponse.' };
    const ok = ex.correct.includes(response);
    return { valid: true, ok, msg: ok ? null : ex.choiceMsgs?.[response] ?? null };
  }
  if (ex.kind === 'pick') return checkPick(ex, response);
  // multi
  const sel = [...(response || [])].sort((a, b) => a - b);
  const good = [...ex.correct].sort((a, b) => a - b);
  const ok = sel.length === good.length && sel.every((v, i) => v === good[i]);
  if (ok) return { valid: true, ok: true };
  const wrong = [...new Set([...sel.filter((i) => !good.includes(i)), ...good.filter((i) => !sel.includes(i))])].sort((a, b) => a - b);
  const msg = wrong.map((i) => ex.itemWhy[i]).join('<br>');
  return { valid: true, ok: false, msg };
}

const w = (ex, k) => `« ${ex.pick.toks[k].w.replace(/'/g, '’')} »`;
function checkPick(ex, response) {
  const P = ex.pick;
  const all = [...new Set(response || [])].sort((a, b) => a - b);
  if (!all.length) return { valid: false, ok: false, msg: 'Clique sur un ou plusieurs mots de la phrase.' };
  const sel = all.filter((k) => !(P.optional || []).includes(k));
  const good = new Set(P.correct);
  const extra = sel.filter((k) => !good.has(k)), missing = P.correct.filter((k) => !sel.includes(k));
  if (!extra.length && !missing.length) return { valid: true, ok: true };
  let msg;
  if (P.mode === 'sujet') {
    if (P.verb !== null && extra.includes(P.verb)) msg = `${w(ex, P.verb)} est le verbe. Le sujet, c'est le groupe qui fait l'action.`;
    else if (extra.some((k) => P.ecran.includes(k))) msg = `${w(ex, extra.find((k) => P.ecran.includes(k)))} est un pronom écran (un complément) : ce n'est pas le sujet.`;
    else if (!extra.length) msg = 'Presque ! Le sujet, c\'est tout le groupe : il manque des mots.';
    else if (!missing.length) msg = 'Tu as pris trop de mots : le sujet est plus court. Utilise « C\'est… qui » pour vérifier.';
    else msg = null;
  } else if (P.mode === 'groupe') {
    if (!missing.length) msg = `Tu as pris trop de mots : ${extra.map((k) => w(ex, k)).join(', ')} ne ${extra.length > 1 ? 'font' : 'fait'} pas partie du groupe.`;
    else if (!extra.length) msg = 'Presque ! Il manque des mots : prends tout le groupe, du premier au dernier mot.';
    else msg = null;
  } else if (P.mode === 'tete') {
    msg = extra.length ? `${w(ex, extra[0])} n'est pas le mot complété.` : null;
  } else if (P.mode === 'classe') {
    const k = extra[0];
    if (k !== undefined) msg = `${w(ex, k)} n'est pas ${P.label}${P.what?.[k] ? ` : c'est ${P.what[k]}` : ''}.`;
    else msg = `Il manque ${missing.length > 1 ? `${missing.length} mots` : 'un mot'} : cherche encore (il y en a ${P.correct.length} en tout).`;
  } else {
    if (!extra.length) msg = `Il y a d'autres verbes conjugués dans la phrase : cherche encore (il y en a ${P.correct.length}).`;
    else msg = `${extra.map((k) => w(ex, k)).join(', ')} ne ${extra.length > 1 ? 'changent' : 'change'} pas quand on change le temps de la phrase : ce n'est pas un verbe conjugué.${missing.length ? ' Et il manque un verbe.' : ''}`;
  }
  return { valid: true, ok: false, msg: msg ?? ex.fallback ?? null };
}
