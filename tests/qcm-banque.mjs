// Test de la banque de QCM (mode « Réviser » et mode QCM au TNI). Appelé par tests/run.mjs.
// Contrôles : 40 questions au moins par chapitre ; questions de la version en ligne présentes et inchangées (empreinte) ;
// 4 propositions distinctes (espaces, ponctuation, casse et apostrophes comptées comme identiques) ; bonne réponse parmi elles ;
// explication non vide ; aucun doublon ni question trop proche dans toute la banque ; typographie et longueur des nouvelles
// questions ; un tiers au moins de questions de vocabulaire parmi les nouvelles ; formes conjuguées vérifiées par conj.js.
import { createHash } from 'node:crypto';
import { QCM } from '../public/js/content/qcm.js';
import { conjugate } from '../public/js/conj.js';
import { EMPREINTE, VOCABULAIRE, CONJUGAISON } from './qcm-donnees.mjs';

const CHAPITRES = Array.from({ length: 23 }, (_, i) => String(i).padStart(2, '0'));
const norm = (s) => String(s).replace(/<[^>]+>/g, '').replace(/[’']/g, "'").replace(/[\s  ]+/g, ' ')
  .replace(/[.,;:!?…«»"()]/g, '').trim().toLowerCase();
const mots = (s) => norm(s).split(' ').filter(Boolean);
const jacc = (a, b) => {
  const A = new Set(mots(a)), B = new Set(mots(b));
  let i = 0; for (const x of A) if (B.has(x)) i++;
  return A.size + B.size ? i / (A.size + B.size - i) : 1;
};

export function testerBanque(ok) {
  // 1. Nombre de questions et version en ligne inchangée
  for (const id of CHAPITRES) {
    const qs = QCM[id] || [];
    ok(qs.length >= 40, `qcm ${id}`, `${qs.length} questions (40 attendues au moins)`);
    const [n, h] = EMPREINTE[id];
    const h2 = createHash('sha256').update(JSON.stringify(qs.slice(0, n))).digest('hex').slice(0, 16);
    ok(h2 === h, `qcm ${id}`, 'une question de la version en ligne a été modifiée, déplacée ou supprimée');
  }
  // 2. Chaque question
  const toutes = [];
  for (const id of CHAPITRES) QCM[id].forEach((x, i) => toutes.push({ id, i, nouvelle: i >= EMPREINTE[id][0], x, lab: `qcm ${id}-${i + 1}` }));
  // Questions de la version en ligne qui ne respectent pas une règle : non modifiées, signalées dans les cas douteux, exclues
  // du contrôle concerné. 08-8 : deux propositions ne diffèrent que par la ponctuation (« demain ? » / « demain. »).
  const EXCLUES_DISTINCTES = ['08-8'];
  for (const { x: [q, bon, mauv, pourquoi], lab, nouvelle, id, i } of toutes) {
    ok(typeof q === 'string' && q.trim() && Array.isArray(mauv) && mauv.length === 3, lab, 'format [énoncé, bonne réponse, [3 mauvaises], explication]');
    if (!EXCLUES_DISTINCTES.includes(`${id}-${i + 1}`)) ok(new Set([bon, ...mauv].map(norm)).size === 4, lab, `propositions identiques une fois normalisées : ${[bon, ...mauv].join(' / ')}`);
    ok(!!pourquoi && !!norm(pourquoi), lab, 'explication vide');
    if (!nouvelle) continue;
    // typographie française (nouvelles questions)
    for (const t of [q, bon, ...mauv, pourquoi]) {
      ok(!t.includes("'"), lab, `apostrophe droite : ${t}`);
      ok(!/ [?!:;]/.test(t), lab, `espace ordinaire avant ? ! : ; → espace insécable : ${t}`);
      ok(!/«(?! )|(?<! )»/.test(t), lab, `espace insécable attendue à l'intérieur des guillemets : ${t}`);
    }
    // longueur (affichage TNI)
    ok(mots(q).length <= 40, lab, `énoncé de ${mots(q).length} mots (40 au plus)`);
    for (const o of [bon, ...mauv]) ok(mots(o).length <= 15, lab, `proposition de ${mots(o).length} mots (15 au plus) : ${o}`);
    // exemples entre guillemets : une phrase commence par une majuscule et finit par un point
    for (const m of q.matchAll(/« ([^»]*) »/g)) {
      const e = m[1];
      if (/^[A-ZÀ-ÖØ-Ý]/.test(e) && mots(e).length >= 4 && /\b(est|sont|a|ont|[a-zé]+(ent|ons|ez|ait|aient|a|it|ut))\b/.test(e) && !/…/.test(e)) {
        // phrase complète (avec un verbe) : ponctuation finale exigée
        ok(/[.!?]$/.test(e), lab, `exemple sans ponctuation finale : « ${e} »`);
      }
    }
  }
  // 3. Doublons et questions trop proches (énoncé et propositions), dans toute la banque
  //    Règle : même bonne réponse et énoncés semblables (≥ 0,6), ou énoncés presque identiques (≥ 0,9) avec propositions
  //    semblables (≥ 0,5), ou même énoncé dans un même chapitre. Les paires de la version en ligne entre elles sont ignorées
  //    (elles ne sont pas modifiées) ; aucune n'a été relevée au 12/12.
  for (let a = 0; a < toutes.length; a++) for (let b = a + 1; b < toutes.length; b++) {
    const A = toutes[a], B = toutes[b];
    if (!A.nouvelle && !B.nouvelle) continue;
    const [qa, oka, ba] = A.x, [qb, okb, bb] = B.x;
    const js = jacc(qa, qb), jo = jacc([oka, ...ba].join(' '), [okb, ...bb].join(' '));
    const doublon = norm(qa) === norm(qb) && norm(oka) === norm(okb);
    const proche = (norm(oka) === norm(okb) && js >= 0.6) || (js >= 0.9 && jo >= 0.5) || (A.id === B.id && norm(qa) === norm(qb));
    ok(!doublon && !proche, `${A.lab} / ${B.lab}`, `questions ${doublon ? 'en double' : 'trop proches'} : « ${qa} » / « ${qb} »`);
  }
  // 4. Vocabulaire : au moins un tiers des nouvelles questions de chaque chapitre
  for (const id of CHAPITRES) {
    const nv = QCM[id].length - EMPREINTE[id][0];
    if (!nv) continue;
    ok((VOCABULAIRE[id] || []).length * 3 >= nv, `qcm ${id}`, `questions de vocabulaire : ${(VOCABULAIRE[id] || []).length} sur ${nv} nouvelles`);
    for (const i of VOCABULAIRE[id] || []) ok(i >= EMPREINTE[id][0] && i < QCM[id].length, `qcm ${id}`, `index de vocabulaire hors des nouvelles questions : ${i}`);
  }
  // 5. Formes conjuguées : chaque forme citée est celle de conj.js, et elle figure dans la question
  for (const [id, i, inf, temps, pers, forme, fem] of CONJUGAISON) {
    const lab = `qcm ${id}-${i + 1}`;
    const r = conjugate(inf, temps, pers, { fem: !!fem });
    const n = (s) => s.replace(/’/g, "'");
    ok(r.accepted.map(n).includes(n(forme)), lab, `conj.js donne ${JSON.stringify(r.accepted)} pour ${inf} (${temps}, ${pers}), pas « ${forme} »`);
    const [q, bon, , pourquoi] = QCM[id][i];
    ok(norm(`${q} ${bon} ${pourquoi}`).includes(norm(forme.split(' ').pop())), lab, `forme « ${forme} » absente de la question`);
  }
  // 6. La bonne réponse n'est pas systématiquement la plus longue (nouvelles questions)
  const nouv = toutes.filter((t) => t.nouvelle);
  const plusLongue = nouv.filter(({ x: [, bon, mauv] }) => norm(bon).length > Math.max(...mauv.map((m) => norm(m).length))).length;
  ok(plusLongue <= 0.35 * nouv.length, 'qcm', `bonne réponse la plus longue dans ${plusLongue} questions sur ${nouv.length}`);
}
