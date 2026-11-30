// 16 — notion de conjugaison fabriquée par gen/tense.js
import { makeTenseNotion } from './tense.js';
export const id = '16';
const N = makeTenseNotion({ id, tenses: ['fut'], ctx: false });
export const { random, model, all, bank } = N;
