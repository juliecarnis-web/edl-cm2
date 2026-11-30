// 18 — Je distingue les compléments du verbe (CV), du nom (CdN), de phrase (CP).
import { makeFnNotion, fnChoice, pickHead, groupsOf } from './fonctions.js';
export const id = '18';
const KIND = { COD: 'CV', COI: 'CV', CDN: 'CN', CCL: 'CP', CCT: 'CP', CCM: 'CP' };
const LBL = { CV: 'complément du verbe (CV)', CN: 'complément du nom (CdN)', CP: 'complément de phrase (CP)' };
function choice(it, level, rng) {
  const lab = KIND[it.g[2]];
  const ex = fnChoice(id, it.x, [it.g[0], it.g[1], lab], ['CV', 'CN', 'CP'], level, rng, { labels: LBL, instr: 'Le groupe en gras est-il un complément du verbe, du nom ou de phrase ?' });
  // garde l'explication propre à la vraie fonction
  const real = fnChoice(id, it.x, it.g, [it.g[2]], level, rng);
  ex.solution[1] = real.solution[1];
  ex.choiceMsgs = ex.choiceMsgs.map((m) => (m ? real.solution[1].replace(/<[^>]+>/g, '').replace(/^Je pose la bonne question : /, 'Pose la bonne question : ') : m));
  ex.viz = real.viz;
  return ex;
}
const N = makeFnNotion(id, {
  collect(x, B) {
    for (const g of groupsOf(x.s).filter((g) => KIND[g[2]])) {
      B.push(KIND[g[2]] === 'CN' || g[2] === 'COD' ? 1 : 2, 'choix', { x, g, kind: 'choix' });
      if (g[2] === 'CDN' || g[2] === 'COI' || g[2] === 'COD') B.push(3, 'head', { x, g, kind: 'head' });
      if (g[2] === 'COI' || g[2].startsWith('CC')) B.push(3, 'choix', { x, g, kind: 'choix' });
    }
  },
  W: { 1: { choix: 1 }, 2: { choix: 1 }, 3: { head: 2, choix: 2 } },
  make: (it, level, rng) => (it.kind === 'head' ? pickHead(id, it.x, it.g, level) : choice(it, level, rng)),
  modelPick: (B) => B[1].choix.find((i) => i.g[2] === 'CDN') || B[1].choix[0],
});
export const { bank, random, model, all } = N;
