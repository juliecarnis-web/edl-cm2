// 14 — notion de conjugaison fabriquée par gen/tense.js
import { makeTenseNotion } from './tense.js';
export const id = '14';
const N = makeTenseNotion({ id, tenses: ['imp','ps'], ctx: true, modelTense: 'ps' });
export const { random, model, all, bank } = N;
