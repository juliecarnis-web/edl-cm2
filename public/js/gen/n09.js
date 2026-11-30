// 09 — notion de conjugaison fabriquée par gen/tense.js
import { makeTenseNotion } from './tense.js';
export const id = '09';
const N = makeTenseNotion({ id, tenses: ['imp','pc'], ctx: true, ctxManualOnly: true, modelTense: 'pc' });
export const { random, model, all, bank } = N;
