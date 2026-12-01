// 17 — Je repère le groupe sujet, le groupe verbal et les compléments circonstanciels.
import { makeFnNotion, fnChoice, pickGroup, suppressCC, groupsOf } from './fonctions.js';
export const id = '17';
const CC = ['CCL', 'CCT', 'CCM'];
const LBL = { CCL: 'CC de lieu (où ?)', CCT: 'CC de temps (quand ?)', CCM: 'CC de manière (comment ?)' };
const N = makeFnNotion(id, {
  collect(x, B) {
    const G = groupsOf(x.s), ccs = G.filter((g) => CC.includes(g[2]));
    // « Clique sur le CC de lieu » : seulement s'il n'y a qu'un CC de ce type dans la phrase.
    for (const g of ccs) { B.push(1, 'type', { x, g, kind: 'type' }); if (ccs.filter((h) => h[2] === g[2]).length === 1) B.push(ccs.length > 1 ? 3 : 2, 'pick', { x, g, kind: 'pick' }); }
    const subj = G.filter((g) => g[2] === 'S');
    if (ccs.length === 1) { B.push(3, 'supp', { x, g: ccs[0], kind: 'supp' }); if (subj.length === 1) B.push(2, 'gs', { x, g: subj[0], kind: 'gs' }); }
  },
  W: { 1: { type: 1 }, 2: { pick: 3, gs: 1, type: 1 }, 3: { pick: 2, supp: 2 } },
  make(it, level, rng) {
    if (it.kind === 'type') return fnChoice(id, it.x, it.g, CC, level, rng, { labels: LBL, instr: 'Quel est le type du complément circonstanciel en gras ?' });
    if (it.kind === 'pick') return pickGroup(id, it.x, it.g, level, { name: `complément circonstanciel ${it.g[2] === 'CCL' ? 'de lieu' : it.g[2] === 'CCT' ? 'de temps' : 'de manière'}` });
    if (it.kind === 'gs') return pickGroup(id, it.x, it.g, level, { name: 'groupe sujet (GS)' });
    return suppressCC(id, it.x, it.g, level, rng);
  },
  modelPick: (B) => B[2].pick[0],
});
export const { bank, random, model, all } = N;
