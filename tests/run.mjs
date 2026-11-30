// Tests : node tests/run.mjs  (ou npm test)
// 1. Le corpus est valide (chaque phrase annotée se lit, chaque verbe a un sujet et une forme du présent cohérente).
// 2. Le conjugueur est comparé à une table de formes écrite à la main (contrôle INDÉPENDANT).
// 3. Chaque phrase annotée produit des consignes valides avec une correction unique (tous les exercices possibles).
// 4. Génération massive aléatoire (3 niveaux × 3 000), séances, QCM.
import assert from 'node:assert/strict';
import { loadCorpus } from '../tools/corpus.mjs';
import { createRng, norm } from '../public/js/lib.js';
import { present, presentAccepted } from '../public/js/conj.js';
import { GENS, makeExercise, makeModel, check } from '../public/js/gen/index.js';
import { renderViz } from '../public/js/viz.js';
import { QCM, buildConcept, buildConceptSet } from '../public/js/content/qcm.js';
import { NOTIONS } from '../public/js/content/notions.js';
import { buildGroups, buildSession } from '../public/js/session.js';
import { TEXTS } from '../public/js/content/corpus.js';
import * as n01 from '../public/js/gen/n01.js';

let failures = 0, total = 0;
const fail = (where, msg) => { failures++; if (failures < 25) console.error(`✗ ${where} — ${msg}`); };
const ok = (cond, where, msg) => { total++; if (!cond) fail(where, msg); };

// ───── 1. Corpus ─────
{
  const { texts, errors } = loadCorpus();
  ok(errors.length === 0, 'corpus', errors.join(' | '));
  ok(texts.length >= 3, 'corpus', 'au moins 3 textes');
  const gen = JSON.stringify(TEXTS), fresh = JSON.stringify(texts);
  ok(gen === fresh, 'corpus', 'public/js/content/corpus.js n\'est pas à jour : lancer « npm run corpus »');
}

// ───── 2. Conjugueur (table indépendante : je, il, nous, ils) ─────
const REF = `garder garde garde gardons gardent|lever lève lève levons lèvent|appeler appelle appelle appelons appellent|acheter achète achète achetons achètent
espérer espère espère espérons espèrent|commencer commence commence commençons commencent|manger mange mange mangeons mangent|nettoyer nettoie nettoie nettoyons nettoient
finir finis finit finissons finissent|obéir obéis obéit obéissons obéissent|envahir envahis envahit envahissons envahissent|être suis est sommes sont|avoir ai a avons ont
aller vais va allons vont|faire fais fait faisons font|dire dis dit disons disent|prendre prends prend prenons prennent|venir viens vient venons viennent
appartenir appartiens appartient appartenons appartiennent|mettre mets met mettons mettent|partir pars part partons partent|sentir sens sent sentons sentent|ouvrir ouvre ouvre ouvrons ouvrent
voir vois voit voyons voient|vouloir veux veut voulons veulent|pouvoir peux peut pouvons peuvent|savoir sais sait savons savent|vivre vis vit vivons vivent
répondre réponds répond répondons répondent|perdre perds perd perdons perdent|descendre descends descend descendons descendent|entendre entends entend entendons entendent
conduire conduis conduit conduisons conduisent|battre bats bat battons battent|accourir accours accourt accourons accourent|sourire souris sourit sourions sourient
maintenir maintiens maintient maintenons maintiennent|tenir tiens tient tenons tiennent|emmener emmène emmène emmenons emmènent|proférer profère profère proférons profèrent
avancer avance avance avançons avancent|dégager dégage dégage dégageons dégagent|enfoncer enfonce enfonce enfonçons enfoncent|lancer lance lance lançons lancent|croupir croupis croupit croupissons croupissent`;
for (const line of REF.split(/\s*[|\n]\s*/)) {
  const [inf, je, il, nous, ils] = line.split(' ');
  for (const [p, f] of [['1s', je], ['3s', il], ['1p', nous], ['3p', ils]]) ok(present(inf, p) === f, `conj ${inf} ${p}`, `${present(inf, p)} ≠ ${f}`);
}
ok(presentAccepted('payer', '3s').includes('paie') && presentAccepted('payer', '3s').includes('paye'), 'conj payer', 'paie / paye');

// ───── 3. Tous les exercices possibles du corpus ─────
const keys = new Set();
const all = Object.values(GENS).flatMap((g) => g.all());
for (const [id, g] of Object.entries(GENS)) { const n = g.all().length; ok(n >= 60, `notion ${id}`, `seulement ${n} exercices possibles`); console.log(`  notion ${id} : ${n} exercices possibles`); }
for (const ex of all) {
  const where = `[${ex.notion} N${ex.level}] ${ex.key}`;
  total++;
  try {
    for (const f of ['instr', 'answerHtml', 'hint', 'sid']) if (!ex[f]) fail(where, `champ manquant ${f}`);
    if (!ex.q && !ex.stack) fail(where, 'énoncé vide');
    if (![1, 2, 3].includes(ex.level)) fail(where, 'niveau invalide');
    const txt = JSON.stringify(ex);
    if (/undefined|NaN|\[object Object\]/.test(txt)) fail(where, 'valeur invalide ' + txt.slice(0, 160));
    if (!ex.solution || ex.solution.length !== 4) fail(where, 'la correction doit avoir 4 étapes');
    for (const v of ex.viz || []) if (!renderViz(v)) fail(where, 'visuel vide');
    if (ex.kind === 'input') {
      if (!check(ex, ex.answer).ok) fail(where, `la bonne réponse « ${ex.answer} » est refusée`);
      if (!check(ex, `  ${ex.answer.toUpperCase()} `).ok) fail(where, 'majuscules / espaces refusés');
      const pre = [...ex.okWords].reverse().join(' ').replace(/' /g, "'");
      if (pre && !check(ex, `${pre}${pre.endsWith("'") ? '' : ' '}${ex.answer}`).ok) fail(where, `« ${pre} ${ex.answer} » (mots déjà écrits recopiés) refusé`);
      for (const a of ex.accepted) if (!check(ex, a).ok) fail(where, `variante « ${a} » refusée`);
      for (const t of ex.traps) {
        if (!t.msg) fail(where, `piège « ${t.f} » sans message`);
        if (check(ex, t.f).ok) fail(where, `le piège « ${t.f} » est accepté comme juste`);
      }
      if (new Set(ex.traps.map((t) => norm(t.f))).size !== ex.traps.length) fail(where, 'pièges en double');
      if (/<span class="trou"/.test(ex.q) === (ex.key.split('|')[1] === 'trans')) fail(where, 'trou / verbe en gras incohérent');
    } else if (ex.kind === 'choice') {
      if (ex.correct.length !== 1) fail(where, 'il faut exactement une bonne réponse');
      if (ex.choices.length < (ex.stack ? 3 : 2)) fail(where, `seulement ${ex.choices.length} propositions`);
      const N = ex.stack || ex.raw ? (t) => String(t).trim() : norm; // pour les phrases, la ponctuation compte
      if (new Set(ex.choices.map(N)).size !== ex.choices.length) fail(where, 'propositions en double');
      const unesc = (t) => String(t).replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&');
      const acc = (ex.accepted || [ex.answer]).map((a) => N(unesc(a)));
      if (!acc.includes(N(unesc(ex.choices[ex.correct[0]])).replace(/^-/, ''))) fail(where, `la bonne proposition « ${ex.choices[ex.correct[0]]} » n'est pas la réponse « ${ex.answer} »`);
      ex.choices.forEach((c, i) => { if (i !== ex.correct[0] && acc.includes(N(unesc(c)).replace(/^-/, ''))) fail(where, `« ${c} » est aussi juste`); });
      if (!check(ex, ex.correct[0]).ok) fail(where, 'bonne proposition refusée');
    } else if (ex.kind === 'pick') {
      const P = ex.pick;
      if (!P.correct.length) fail(where, 'aucun mot à cliquer');
      if (P.correct.some((k) => !P.toks[k]?.word)) fail(where, 'un mot attendu n\'est pas cliquable');
      if (!check(ex, P.correct).ok) fail(where, 'la bonne sélection est refusée');
      const extra = P.toks.map((t, k) => k).filter((k) => P.toks[k].word && !P.correct.includes(k) && !(P.optional || []).includes(k));
      if (extra.length && check(ex, [...P.correct, extra[0]]).ok) fail(where, 'une sélection avec un mot en trop est acceptée');
      if (extra.length && P.mode !== 'verbe' && /temps de la phrase|verbe conjugué/.test(check(ex, [...P.correct, extra[0]]).msg || '') && P.mode !== 'classe') fail(where, 'message d\'erreur hors sujet');
      if (P.mode === 'classe' && extra.length && !check(ex, [...P.correct, extra[0]]).msg) fail(where, 'pas de message pour un mot en trop');
      if (P.optional?.length && !check(ex, [...P.correct, ...P.optional]).ok) fail(where, 'les mots facultatifs sont refusés');
      if (P.verb !== null && P.correct.includes(P.verb)) fail(where, 'le verbe est dans son propre sujet');
    } else fail(where, `type inconnu ${ex.kind}`);
    const lk = `${ex.level}|${ex.key}`;
    if (keys.has(lk) && ex.kind !== 'choice') fail(where, 'deux exercices identiques'); keys.add(lk);
  } catch (e) { fail(where, e.stack); }
}

// ───── 4. Génération massive aléatoire ─────
const N = 3000;
for (const id of Object.keys(GENS)) {
  ok(NOTIONS.find((n) => n.id === id)?.ready, `notion ${id}`, 'générateur sans contenu de leçon');
  for (const level of [1, 2, 3]) {
    const rng = createRng(100 * Number(id) + level), seen = new Set(), kinds = new Set();
    for (let i = 0; i < N; i++) {
      total++;
      try {
        const ex = makeExercise(id, level, rng);
        if (ex.level !== level || ex.notion !== id) fail(`${id} N${level}`, `niveau/notion ${ex.level}/${ex.notion}`);
        seen.add(ex.key); kinds.add(ex.kind + (ex.pick?.mode || ''));
      } catch (e) { fail(`${id} N${level}`, e.stack); break; }
    }
    ok(seen.size >= 20, `${id} N${level}`, `seulement ${seen.size} exercices différents`);
    console.log(`  notion ${id} · niveau ${level} : ${seen.size} exercices différents (${[...kinds].join(', ')})`);
  }
  const m = makeModel(id);
  ok(m && m.solution.length === 4 && check(m, m.kind === 'input' ? m.answer : m.kind === 'choice' ? m.correct[0] : m.pick.correct).ok, `modèle ${id}`, 'exemple guidé invalide');
}

// ───── 5. Réponses écrites ─────
{
  const ex = n01.buildConj(n01.analyse(...(() => { for (const t of TEXTS) for (const s of t.phrases) for (const v of s.verbs) if (v.inf === 'se lever') return [{ t, s, k: 0 }, v]; })()), { mode: 'input' });
  ok(check(ex, 'lèvent').ok, 'saisie', 'lèvent');
  ok(/accent/.test(check(ex, 'levent').msg), 'saisie', 'erreur d\'accent signalée');
  ok(/singulier|pluriel/.test(check(ex, 'lève').msg), 'saisie', 'erreur d\'accord signalée');
  ok(/imparfait|texte/.test(check(ex, 'levaient').msg), 'saisie', 'imparfait signalé');
  ok(!check(ex, '').valid, 'saisie', 'réponse vide');
  ok(check(ex, 'se lèvent').ok, 'saisie', '« se lèvent » (pronom recopié) accepté');
  ok(!check(ex, 'ils lèvent').ok || ex.okWords.includes('ils'), 'saisie', 'un pronom absent de la phrase ne doit pas être ignoré');
}

// ───── 6. QCM de concepts ─────
for (const [id, qs] of Object.entries(QCM)) {
  qs.forEach((row, i) => {
    const [q, good, bad, why] = row;
    total++;
    if (!q || !good || !why || bad.length !== 3) fail(`qcm ${id}.${i}`, 'question incomplète');
    if (new Set([good, ...bad]).size !== 4) fail(`qcm ${id}.${i}`, 'réponses en double');
    const ex = buildConcept(id, i, createRng(i));
    if (!check(ex, ex.correct[0]).ok) fail(`qcm ${id}.${i}`, 'bonne réponse refusée');
  });
  ok(buildConceptSet({ ids: [id], count: 10 }).length === Math.min(10, qs.length), `qcm ${id}`, 'série');
}

// ───── 7. Séances ─────
{
  const ids = Object.keys(GENS);
  const s = buildSession({ ids, count: 20, level: 'mix', rng: createRng(5) });
  ok(s.length === 20 && new Set(s.map((e) => e.key)).size === 20, 'séance', 'série de 20 exercices tous différents');
  const g = buildGroups({ ids, count: 8, levels: [1, 2, 3], side: true, rng: createRng(6) });
  ok(g.length === 8 && g.every((x) => x.cards.length === 3 && x.cards.map((c) => c.level).join() === '1,2,3'), 'TNI', 'écrans multi-niveaux');
}

console.log(`\n${failures ? '✗' : '✓'} ${total} contrôles, ${failures} échec(s). ${all.length} exercices possibles à partir de ${TEXTS.reduce((a, t) => a + t.phrases.length, 0)} phrases annotées.`);
process.exit(failures ? 1 : 0);
