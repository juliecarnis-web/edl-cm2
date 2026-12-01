// 13 — Je distingue les adjectifs épithètes et les attributs du sujet.
import { makeFnNotion, fnChoice, pickGroup, groupsOf } from './fonctions.js';
export const id = '13';
const LBL = { EPI: 'adjectif épithète', ATT: 'attribut du sujet' };
const N = makeFnNotion(id, {
  collect(x, B) {
    const G = groupsOf(x.s);
    const epi = G.filter((g) => g[2] === 'EPI');
    for (const g of epi) { B.push(1, 'choix', { x, g, kind: 'choix' }); if (epi.length === 1) B.push(2, 'pick', { x, g, kind: 'pick' }); }
    const L = x.s.toks;
    const isGN = (g) => /^(un|une|des|le|la|les|l'|mon|ma|son|sa|ce|cet|cette)$/i.test(L[g[0]][0]);
    for (const g of G.filter((g) => g[2] === 'ATT' && g[1] - g[0] <= 2 && !isGN(g))) { B.push(1, 'choix', { x, g, kind: 'choix' }); B.push(3, 'choix', { x, g, kind: 'choix' }); if (G.filter((h) => h[2] === 'ATT').length === 1) B.push(2, 'pickatt', { x, g, kind: 'pickatt' }); B.push(2, 'choix', { x, g, kind: 'choix' }); }
    for (const g of G.filter((g) => g[2] === 'EPI')) B.push(3, 'choix', { x, g, kind: 'choix' });
  },
  W: { 1: { choix: 1 }, 2: { pick: 2, pickatt: 2, choix: 1 }, 3: { choix: 1 } },
  make: (it, level, rng) => (it.kind === 'pick' ? pickGroup(id, it.x, it.g, level, { name: 'adjectif épithète' })
    : it.kind === 'pickatt' ? pickGroup(id, it.x, it.g, level, { name: 'attribut du sujet' })
    : fnChoice(id, it.x, it.g, ['EPI', 'ATT'], level, rng, { labels: LBL, instr: 'L\'adjectif en gras est-il épithète ou attribut du sujet ?' })),
  modelPick: (B) => B[1].choix[0],
});
export const { bank, random, model, all } = N;
