// 21 — Je révise toutes les fonctions grammaticales.
import { makeFnNotion, fnChoice, pickGroup, groupsOf, FN } from './fonctions.js';
export const id = '21';
const ALL = ['S', 'COD', 'COI', 'ATT', 'CCL', 'CCT', 'CCM', 'CDN'];
const N = makeFnNotion(id, {
  collect(x, B) {
    if (x.t.kind !== 'manuel' && !x.s.fn) return; // cahier, ou phrase de texte dont toutes les fonctions sont annotées
    const G = groupsOf(x.s).filter((g) => ALL.includes(g[2]) && !(g[2] === 'S' && g[0] === g[1] && /^qui$/i.test(x.s.toks[g[0]][0])));
    if (!G.some((g) => g[2] !== 'S')) return;
    for (const g of G) {
      const lvl = ['S', 'COD'].includes(g[2]) ? 1 : ['CCL', 'CCT', 'CCM', 'ATT'].includes(g[2]) ? 2 : 3;
      B.push(lvl, 'choix', { x, g, kind: 'choix' });
      if (G.filter((h) => h[2] === g[2]).length === 1 && g[2] !== 'S') B.push(Math.min(3, lvl + 1), 'pick', { x, g, kind: 'pick' });
    }
  },
  W: { 1: { choix: 1 }, 2: { choix: 2, pick: 1 }, 3: { choix: 2, pick: 1 } },
  make: (it, level, rng) => (it.kind === 'pick' ? pickGroup(id, it.x, it.g, level) : fnChoice(id, it.x, it.g, ALL, level, rng)),
  modelPick: (B) => B[2].choix.find((i) => i.g[2] === 'CCL') || B[2].choix[0],
});
export const { bank, random, model, all } = N;
