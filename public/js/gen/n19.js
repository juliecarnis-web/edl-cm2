// 19 — notion de conjugaison fabriquée par gen/tense.js
import { makeTenseNotion } from './tense.js';
export const id = '19';
const N = makeTenseNotion({ id, tenses: ['pqp','pc'], ctx: false });
export const { random, model, all, bank } = N;
