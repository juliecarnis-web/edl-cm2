// 22 — Je distingue les COI et les compléments du nom.
import { makeFnNotion, fnChoice, pickHead, groupsOf } from './fonctions.js';
export const id = '22';
const LBL = { COI: 'COI (complément d\'objet indirect)', CDN: 'CdN (complément du nom)' };
const N = makeFnNotion(id, {
  collect(x, B) {
    for (const g of groupsOf(x.s).filter((g) => (g[2] === 'COI' || g[2] === 'CDN') && /^(à|au|aux|de|du|des|d')$/i.test(x.s.toks[g[0]][0]))) {
      B.push(x.t.kind === 'manuel' && x.s.ex >= 220 ? 1 : 2, 'choix', { x, g, kind: 'choix' });
      B.push(2, 'head', { x, g, kind: 'head' });
      B.push(3, 'choix', { x, g, kind: 'choix' });
    }
  },
  W: { 1: { choix: 1 }, 2: { choix: 1, head: 2 }, 3: { choix: 1 } },
  make: (it, level, rng) => (it.kind === 'head' ? pickHead(id, it.x, it.g, level) : fnChoice(id, it.x, it.g, ['COI', 'CDN'], level, rng, { labels: LBL, instr: 'Le groupe en gras est-il un COI ou un complément du nom ?' })),
  modelPick: (B) => B[1].choix[0],
});
export const { bank, random, model, all } = N;
