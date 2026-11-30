// 07 — Je découvre l'attribut du sujet.
import { makeFnNotion, fnChoice, pickGroup, pickEtat, groupsOf } from './fonctions.js';
export const id = '07';
const N = makeFnNotion(id, {
  collect(x, B) {
    const G = groupsOf(x.s);
    const att = G.filter((g) => g[2] === 'ATT');
    if (att.length === 1) {
      B.push(1, 'etat', { x, kind: 'etat' });
      B.push(2, 'att', { x, g: att[0], kind: 'att' });
      B.push(2, 'choix', { x, g: att[0], kind: 'choix' });
    }
    for (const g of G.filter((g) => g[2] === 'COD')) B.push(3, 'choix', { x, g, kind: 'choix' });
    if (att.length === 1) B.push(3, 'choix', { x, g: att[0], kind: 'choix' });
  },
  W: { 1: { etat: 1 }, 2: { att: 2, choix: 1 }, 3: { choix: 2 } },
  make: (it, level, rng) => (it.kind === 'etat' ? pickEtat(id, it.x, level) : it.kind === 'att' ? pickGroup(id, it.x, it.g, level, { name: 'attribut du sujet' })
    : fnChoice(id, it.x, it.g, ['ATT', 'COD'], level, rng, { labels: { ATT: 'attribut du sujet', COD: 'COD' }, instr: 'Le groupe en gras est-il un attribut du sujet ou un COD ?' })),
  modelPick: (B) => B[2].att.find((i) => i.x.t.kind === 'manuel') || B[2].att[0],
});
export const { bank, random, model, all } = N;
