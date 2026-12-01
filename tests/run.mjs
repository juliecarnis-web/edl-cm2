// Tests : node tests/run.mjs  (ou npm test)
// 1. Le corpus est valide (chaque phrase annotée se lit, chaque verbe a un sujet et une forme du présent cohérente).
// 2. Le conjugueur est comparé à une table de formes écrite à la main (contrôle INDÉPENDANT).
// 3. Chaque phrase annotée produit des consignes valides avec une correction unique (tous les exercices possibles).
// 4. Génération massive aléatoire (3 niveaux × 3 000), séances, QCM.
import assert from 'node:assert/strict';
import { loadCorpus } from '../tools/corpus.mjs';
import { createRng, norm } from '../public/js/lib.js';
import { present, presentAccepted, conjugate } from '../public/js/conj.js';
import * as brut from '../public/js/gen/brut.js';
import { GENS, makeExercise, makeModel, check, BRUT_IDS, setConjMode, setSupport, nWords, bandOf } from '../public/js/gen/index.js';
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

// ───── 8. Conjugaison brute (verbes du livret) ─────
{
  // Table INDÉPENDANTE : il / nous au présent, à l'imparfait, au passé simple, au futur ; il au passé composé.
  const REF_LIVRET = `chanter chante chantons chantait chantions chanta chantâmes chantera chanterons a_chanté
être est sommes était étions fut fûmes sera serons a_été
avoir a avons avait avions eut eûmes aura aurons a_eu
faire fait faisons faisait faisions fit fîmes fera ferons a_fait
dire dit disons disait disions dit dîmes dira dirons a_dit
pouvoir peut pouvons pouvait pouvions put pûmes pourra pourrons a_pu
aller va allons allait allions alla allâmes ira irons est_allé
voir voit voyons voyait voyions vit vîmes verra verrons a_vu
vouloir veut voulons voulait voulions voulut voulûmes voudra voudrons a_voulu
venir vient venons venait venions vint vînmes viendra viendrons est_venu
devoir doit devons devait devions dut dûmes devra devrons a_dû
prendre prend prenons prenait prenions prit prîmes prendra prendrons a_pris
trouver trouve trouvons trouvait trouvions trouva trouvâmes trouvera trouverons a_trouvé
donner donne donnons donnait donnions donna donnâmes donnera donnerons a_donné
parler parle parlons parlait parlions parla parlâmes parlera parlerons a_parlé
mettre met mettons mettait mettions mit mîmes mettra mettrons a_mis
savoir sait savons savait savions sut sûmes saura saurons a_su
passer passe passons passait passions passa passâmes passera passerons a_passé
regarder regarde regardons regardait regardions regarda regardâmes regardera regarderons a_regardé
aimer aime aimons aimait aimions aima aimâmes aimera aimerons a_aimé
croire croit croyons croyait croyions crut crûmes croira croirons a_cru
demander demande demandons demandait demandions demanda demandâmes demandera demanderons a_demandé
rester reste restons restait restions resta restâmes restera resterons est_resté
répondre répond répondons répondait répondions répondit répondîmes répondra répondrons a_répondu
entendre entend entendons entendait entendions entendit entendîmes entendra entendrons a_entendu
penser pense pensons pensait pensions pensa pensâmes pensera penserons a_pensé
arriver arrive arrivons arrivait arrivions arriva arrivâmes arrivera arriverons est_arrivé
connaître connaît connaissons connaissait connaissions connut connûmes connaîtra connaîtrons a_connu
devenir devient devenons devenait devenions devint devînmes deviendra deviendrons est_devenu
sentir sent sentons sentait sentions sentit sentîmes sentira sentirons a_senti
sembler semble semblons semblait semblions sembla semblâmes semblera semblerons a_semblé
tenir tient tenons tenait tenions tint tînmes tiendra tiendrons a_tenu
comprendre comprend comprenons comprenait comprenions comprit comprîmes comprendra comprendrons a_compris
rendre rend rendons rendait rendions rendit rendîmes rendra rendrons a_rendu
attendre attend attendons attendait attendions attendit attendîmes attendra attendrons a_attendu
sortir sort sortons sortait sortions sortit sortîmes sortira sortirons est_sorti`;
  for (const line of REF_LIVRET.split('\n')) {
    const [inf, ...f] = line.trim().split(' ');
    const want = [['pr', '3s'], ['pr', '1p'], ['imp', '3s'], ['imp', '1p'], ['ps', '3s'], ['ps', '1p'], ['fut', '3s'], ['fut', '1p'], ['pc', '3s']];
    want.forEach(([t, p], k) => ok(conjugate(inf, t, p).form === f[k].replace('_', ' '), `livret ${inf} ${t} ${p}`, `${conjugate(inf, t, p).form} ≠ ${f[k]}`));
  }
  ok(conjugate('falloir', 'imp', '3s').form === 'fallait' && conjugate('falloir', 'pr', '1s').form === null, 'livret falloir', 'impersonnel');
  ok(brut.LIVRET.length === REF_LIVRET.split('\n').length + 1, 'livret', 'tous les verbes du livret sont contrôlés (sauf falloir)');
  let nb = 0;
  for (const id of BRUT_IDS) {
    const items = brut.all(id); nb += items.length;
    ok(items.length >= 150, `brut ${id}`, `seulement ${items.length} exercices`);
    for (const ex of items) {
      const where = `[brut ${ex.key}]`;
      total++;
      if (!ex.solution || ex.solution.length !== 4) fail(where, '4 étapes');
      if (/undefined|NaN|null|\[object Object\]/.test(JSON.stringify({ ...ex, rows: ex.rows?.map((r) => ({ ...r })) }).replace(/"fallback":null/g, ''))) fail(where, 'valeur invalide');
      for (const v of ex.viz) if (!renderViz(v)) fail(where, 'visuel vide');
      const rows = ex.kind === 'table' ? ex.rows : [ex];
      for (const r of rows) {
        for (const a of r.accepted) if (!check({ ...r, kind: 'input' }, a).ok) fail(where, `« ${a} » refusé`);
        for (const t of r.traps) { if (!t.msg) fail(where, `piège sans message ${t.f}`); if (check({ ...r, kind: 'input' }, t.f).ok) fail(where, `piège « ${t.f} » accepté`); }
      }
      if (ex.kind === 'table') {
        ok(check(ex, ex.rows.map((r) => r.answer)).ok, where, 'tableau juste refusé');
        ok(!check(ex, ex.rows.map((r, k) => (k ? r.answer : ''))).valid, where, 'case vide acceptée');
        const wrong = ex.rows.map((r, k) => (k === 1 ? ex.rows[0].answer : r.answer));
        ok(ex.rows[0].answer === ex.rows[1].answer || check(ex, wrong).cells[1] === false, where, 'case fausse non signalée');
      } else {
        ok(check(ex, `${ex.okWords[0] || ''}${ex.okWords[0]?.endsWith("'") ? '' : ' '}${ex.answer}`).ok, where, 'pronom recopié refusé');
      }
    }
  }
  console.log(`  conjugaison brute : ${nb} exercices possibles`);
  // Réglage : textes / brut / les deux
  const r = createRng(9);
  setConjMode('textes'); ok(Array.from({ length: 200 }, () => makeExercise('16', 2, r)).every((e) => !e.brut), 'réglage', 'textes seulement');
  setConjMode('brut'); ok(Array.from({ length: 200 }, () => makeExercise('16', 2, r)).every((e) => e.brut), 'réglage', 'brut seulement');
  setConjMode('mix'); const share = Array.from({ length: 3000 }, () => makeExercise('09', 1, r)).filter((e) => e.brut).length / 3000;
  ok(share > 0.28 && share < 0.39, 'réglage', `les deux : ${share}`);
  ok(Array.from({ length: 100 }, () => makeExercise('03', 1, r)).every((e) => !e.brut), 'réglage', 'pas de brut hors conjugaison');
  const g = buildGroups({ ids: ['14'], count: 30, levels: [1, 2, 3], side: true, rng: createRng(3) });
  ok(g.every((x) => new Set(x.cards.map((c) => !!c.brut)).size === 1), 'TNI', 'un même écran ne mélange pas brut et phrases');
}

// ───── 9. Support : longueur des phrases et extraits ─────
{
  const r = createRng(21);
  setConjMode('textes');
  for (const sp of ['courte', 'moyenne', 'longue']) {
    setSupport(sp); const want = { courte: 0, moyenne: 1, longue: 2 }[sp];
    let n = 0, inBand = 0;
    for (const id of Object.keys(GENS)) for (const l of [1, 2, 3]) for (let i = 0; i < 8; i++) {
      const ex = makeExercise(id, l, r); n++;
      if (!ex.sid || !nWords(ex.sid)) { inBand++; continue; }
      if (bandOf(nWords(ex.sid)) === want) inBand++;
      else ok(ex.offSupport, `support ${sp} ${ex.key}`, 'phrase hors longueur non signalée');
    }
    ok(inBand / n > (sp === 'longue' ? 0.6 : 0.9), `support ${sp}`, `seulement ${Math.round((inBand / n) * 100)} % dans la bonne longueur`);
  }
  setSupport('extrait'); let merged = 0;
  for (const id of Object.keys(GENS)) for (const l of [1, 2, 3]) for (let i = 0; i < 12; i++) {
    const ex = makeExercise(id, l, r); total++;
    const where = `[extrait ${ex.key}]`;
    if (ex.extract === 'merged') {
      merged++;
      const P = ex.pick;
      ok(check(ex, P.correct).ok, where, 'extrait juste refusé');
      ok(P.correct.length >= 1 && P.correct.length <= 12 && P.correct.every((k) => P.toks[k]?.word), where, 'cibles invalides');
      ok(new RegExp(`il y en a ${P.correct.length}\\)`).test(ex.instr), where, 'consigne : mauvais nombre');
      ok(!check(ex, P.correct.slice(1)).ok || P.correct.length === 1, where, 'oubli accepté');
    }
  }
  ok(merged > 30, 'extrait', `seulement ${merged} extraits « clique sur tous les… »`);
  setSupport('toutes'); setConjMode('mix');
  console.log(`  support : ${merged} extraits multi-phrases tirés`);
}

console.log(`\n${failures ? '✗' : '✓'} ${total} contrôles, ${failures} échec(s). ${all.length} exercices possibles à partir de ${TEXTS.reduce((a, t) => a + t.phrases.length, 0)} phrases annotées.`);
process.exit(failures ? 1 : 0);
