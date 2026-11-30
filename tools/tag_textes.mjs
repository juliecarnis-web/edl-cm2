// Pose les étiquettes de classes (déterminants, adverbes) dans les tapuscrits, par règles + décisions relues (tools/tag_decisions.json).
// node tools/tag_textes.mjs --review   → liste les cas à relire
// node tools/tag_textes.mjs --write    → écrit les étiquettes dans corpus/textes/*.json
import fs from 'fs';
import { parseSentence } from './annot.mjs';
const RX = /(\[)|(\]([A-Z]+)(f?))|(aujourd['’]hui|[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*['’]|[\p{L}\p{N}]+(?:-[\p{L}\p{N}]+)*)(\/[A-Z]+\??)?(\{[^}]*\})?|(\s+)|(.)/gsu;
const DIR = new URL('../corpus/textes/', import.meta.url);
const DEC = JSON.parse(fs.readFileSync(new URL('./tag_decisions.json', import.meta.url), 'utf8'));
const mode = process.argv[2] || '--review';
const DA = new Set(['le', 'la', 'les', "l'"]), POS = new Set(['mon', 'ton', 'son', 'ma', 'ta', 'sa', 'mes', 'tes', 'ses', 'notre', 'votre', 'nos', 'vos', 'leurs']);
const NUM = new Set(['deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quinze', 'vingt', 'trente', 'cent', 'cents', 'mille']);
const IND = new Set(['chaque', 'plusieurs', 'quelques', 'quelque', 'aucun', 'aucune', 'certains', 'certaines', 'nul', 'nulle', 'maints']);
const TOUT = new Set(['tout', 'toute', 'tous', 'toutes']);
const NOUN_MENT = new Set(['moment', 'hochement', 'firmament', 'mécontentement', 'vêtement', 'jument', 'serment', 'monument', 'instrument', 'sentiment', 'mouvement', 'bâtiment', 'aliment', 'élément', 'gouvernement', 'logement', 'roulement', 'grondement', 'tremblement', 'jugement', 'comportement', 'commencement', 'événement', 'évènement', 'compliment', 'ornement', 'argument', 'régiment', 'parlement', 'tourment', 'fragment', 'segment', 'ciment', 'piment', 'froment', 'sacrement', 'testament', 'appartement', 'département', 'emplacement', 'enchantement', 'étonnement', 'gémissement', 'hurlement', 'aboiement', 'battement', 'claquement', 'frémissement', 'soulagement', 'découragement', 'encouragement', 'changement', 'rassemblement', 'remerciement', 'agacement', 'amusement', 'émerveillement', 'éblouissement', 'aveuglement', 'craquement', 'bruissement', 'sifflement', 'ronflement', 'piétinement', 'raisonnement', 'châtiment', 'tempérament', 'médicament', 'équipement', 'paiement', 'payement', 'linéament', 'ment', 'dément', 'clément', 'véhément']);
const ADV = new Set(['très', 'trop', 'souvent', 'toujours', 'jamais', 'déjà', 'bientôt', 'hier', 'demain', 'ensuite', 'enfin', 'longtemps', 'beaucoup', 'vite', 'ici', 'partout', 'soudain', 'parfois', 'autrefois', "aujourd'hui", 'maintenant', 'presque', 'aussitôt', 'tard', 'tôt', 'dehors', 'ailleurs', 'ainsi', 'encore', 'assez', 'tellement', 'comment', 'désormais', 'tantôt', 'jadis', 'naguère', 'auparavant', 'davantage', 'longuement']);
const NEGW = new Set(['pas', 'plus', 'jamais', 'point', 'guère']);

function auto(L, k) {
  const t = L[k], w = t.w.toLowerCase(), n = L[k + 1], nw = n?.word ? n.w.toLowerCase() : null, p = L[k - 1], pw = p?.word ? p.w.toLowerCase() : null;
  const nextIsVerb = n?.word && (n.tag === 'V' || n.tag === 'PPA' || n.tag === 'INF');
  const afterHyphen = p && p.w === '-';
  if (DA.has(w)) {
    if (afterHyphen) return ['PRP', null];
    if (nextIsVerb || ['en', 'y'].includes(nw) || (nw && ['lui', 'leur'].includes(nw) && L[k + 2]?.tag === 'V')) return ['PRP', null];
    if (!n?.word) return ['DA', 'fin'];
    if (/(er|ir|re|oir)$/.test(nw) && !/(ier|eur|oir|ire|ère|ure)$/.test(nw)) return ['DA', 'infinitif ?'];
    return ['DA', null];
  }
  if (w === 'leur') { if (nextIsVerb || nw === 'en' || nw === 'y') return ['PRP', null]; if (/(er|ir|re)$/.test(nw || '')) return ['DPO', 'infinitif ?']; return ['DPO', null]; }
  if (POS.has(w)) return ['DPO', null];
  if (w === 'un' || w === 'une') { if (!n?.word || ['de', 'des', "d'", 'à'].includes(nw) || pw === "l'") return ['DI', 'pronom ?']; return ['DI', null]; }
  if (w === 'des') return ['DI', 'des'];
  if (w === 'du') return ['DA', 'du'];
  if (w === 'au' || w === 'aux') return ['DA', null];
  if ((w === 'de' || w === "d'") && NEGW.has(pw) && n?.word) return ['DI?', null];
  if (w === 'ce') { if (['qui', 'que', "qu'", 'sont', 'fut', 'serait', "n'", 'dont'].includes(nw) || nextIsVerb) return ['PRO', null]; return ['DDE', null]; }
  if (['cet', 'cette', 'ces'].includes(w)) return ['DDE', null];
  if (NUM.has(w)) { if (!n?.word || ['des', "d'", 'de'].includes(nw) || nextIsVerb) return ['', 'nombre pronom ?']; return ['DNU', null]; }
  if (/^quel(le)?s?$/.test(w)) return ['DIN', 'quel'];
  if (IND.has(w)) { if (!n?.word || ['des', "d'", 'de'].includes(nw) || nextIsVerb) return ['', 'indéfini pronom ?']; return ['DIND', null]; }
  if (TOUT.has(w)) { if (n?.word && (DA.has(nw) || POS.has(nw) || ['ce', 'cet', 'cette', 'ces', 'leur', 'leurs'].includes(nw))) return ['DIND?', null]; return ['', 'tout ?']; }
  if (/ment$/.test(w) && w.length > 5 && !NOUN_MENT.has(w)) return ['ADV', null];
  if (ADV.has(w)) return ['ADV', w === 'comment' ? 'comment' : null];
  return null;
}

let changed = 0; const review = [];
for (const f of fs.readdirSync(DIR).filter((f) => f.endsWith('.json')).sort()) {
  const raw = JSON.parse(fs.readFileSync(new URL(f, DIR), 'utf8'));
  raw.phrases.forEach((ph, pi) => {
    const L = parseSentence(ph.phrase).toks;
    const sid = `${raw.id}#${pi + 1}`;
    // positions des mots dans la source
    const pos = []; let m; RX.lastIndex = 0;
    while ((m = RX.exec(ph.phrase))) { if (m[5]) pos.push({ end: m.index + m[5].length, tagged: !!m[6] }); else if (m[9] !== undefined) pos.push(null); }
    // pos : un élément par jeton (mots et ponctuation), même ordre que L
    const ins = [];
    L.forEach((t, k) => {
      if (!t.word || t.tag) return;
      const key = `${sid}|${k}`;
      let r = auto(L, k);
      if (key in DEC) r = [DEC[key], null];
      else if (r && r[1]) review.push(`${key}\t${r[0] || '∅'}\t[${r[1]}]\t${L.map((u, j) => (j === k ? `<<${u.w}>>` : u.w)).join(' ').slice(0, 220)}`);
      if (r && r[0]) ins.push([pos[k].end, '/' + r[0] + (t.w.endsWith("'") ? ' ' : '')]);
    });
    if (mode === '--write' && ins.length) {
      let s = ph.phrase;
      for (const [at, tg] of ins.sort((a, b) => b[0] - a[0])) s = s.slice(0, at) + tg + s.slice(at);
      ph.phrase = s; changed++;
    }
  });
  if (mode === '--write') fs.writeFileSync(new URL(f, DIR), JSON.stringify(raw, null, 2) + '\n');
}
if (mode === '--review') console.log(review.join('\n'), '\n', review.length, 'à relire');
else console.log(changed, 'phrases étiquetées');
