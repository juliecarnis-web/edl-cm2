# Étude de la langue CM2

Application web d'entraînement en étude de la langue pour le CM2. Elle suit la progression de la classe (notions 00 à 22), les mémos de leçon, les fiches procédure et le cahier d'exercices. Les exercices sont fabriqués à partir de phrases tirées des **textes étudiés en littérature** et du **cahier**.

- **Apprendre** : choix d'une ou plusieurs notions → *Je retiens* (leçon) → *Ma méthode* (procédure en 4 étapes) → *Exemple guidé* (modelage pas à pas) → *À toi de jouer* (5 exercices, coup de pouce, 2 essais, correction détaillée).
- **Réviser** : QCM sur les définitions et les règles de chaque leçon (un ou plusieurs chapitres, 5 à 20 questions, chrono facultatif). Une explication « À retenir » suit chaque réponse, et un bilan termine la série. Les questions sont dans `public/js/content/qcm.js`.
- **S'entraîner** : choix des notions, du nombre d'exercices et de la difficulté (adaptée à l'élève, 1, 2, 3 ou mélangée). Le chronomètre est facultatif. Un bilan avec étoiles termine la série, et l'élève peut refaire ses erreurs.
- **Option « Avec le texte »** (S'entraîner et En classe) : la phrase de l'exercice est montrée avec la phrase qui la précède et celle qui la suit dans le texte de littérature.
- **En classe (TNI)** : l'enseignant règle la séance (notions, *Exercices flash* ou *QCM de concepts*, niveaux 1/2/3 côte à côte, nombre d'écrans, temps ou sans limite), puis l'affichage passe en plein écran. On peut ensuite imprimer un récapitulatif et copier le lien de la séance.

Trois formes d'exercices : **saisie** (écrire un mot ou une forme), **choix** (une seule bonne proposition) et **clic sur les mots** de la phrase (le sujet, les verbes conjugués, les déterminants…). Ce dernier type a été ajouté pour la langue : il fonctionne dans les trois modes.

Application 100 % statique : pas de serveur, pas de compte, aucune donnée envoyée. La progression de l'élève reste dans son navigateur (`localStorage`, clé `cm2-etude-langue-v1`).

## Déployer (GitHub + Vercel)

1. Créez un dépôt GitHub (par exemple `etude-langue-cm2`) et envoyez-y le contenu de ce dossier :
   ```bash
   git init && git add . && git commit -m "Étude de la langue CM2"
   git branch -M main
   git remote add origin https://github.com/VOTRE-COMPTE/etude-langue-cm2.git
   git push -u origin main
   ```
2. Sur [vercel.com](https://vercel.com) : **Add New… → Project**, importez le dépôt.
3. Laissez les réglages par défaut. `vercel.json` indique déjà le dossier publié (**Output Directory = `public`**) et l'absence de commande de build. Cliquez sur **Deploy**.
4. Chaque `git push` sur `main` redéploie le site automatiquement.

Pour tester en local : `npm start` (ou `python3 -m http.server -d public 8080`) puis ouvrir http://localhost:8080.

## Utilisation en classe (TNI)

Dans **En classe**, choisissez les notions et les réglages, puis **Lancer**. Le bouton *Copier le lien de cette séance* donne une adresse à mettre en favori : elle rouvre les mêmes réglages.

| Touche | Action |
|---|---|
| Espace / Entrée | Montrer la réponse, puis écran suivant |
| ← / → | Écran précédent / suivant |
| P | Pause du chronomètre |
| + / − (ou ↑ / ↓) | Ajouter / retirer 5 s |
| M | Voir / masquer la méthode (après la réponse) |
| F | Plein écran |
| Échap | Quitter |

## Le corpus (textes et cahier)

```
corpus/
  GUIDE.md          comment annoter une phrase (verbes, groupes, classes de mots)
  textes/*.json     un fichier par texte de littérature (18 tapuscrits, 383 phrases)
  manuel/m*.json    les phrases du cahier, un fichier par notion (21 fichiers, 597 phrases)
  index.json        index généré (ne pas modifier à la main)
```

Chaque phrase est annotée **dans le texte même** : `[Le vieux sage]S garde{garder|3s} le/DA silence.` Le script `npm run corpus` vérifie chaque annotation, en particulier que chaque verbe annoté correspond à la forme calculée par le conjugueur pour le temps et la personne indiqués. Il régénère ensuite `public/js/content/corpus.js`. Les exercices sont tous fabriqués à partir de ces phrases annotées, avec les pièges typiques de chaque notion.

### Ajouter des textes (de 40 à 80… sans toucher au code)
1. Copier un fichier de `corpus/textes/` et le renommer (`s2-01-titre.json`).
2. Remplir la fiche (titre, auteur, œuvre, éditeur, année, `droits`) et recopier les phrases.
3. Annoter les phrases (voir `corpus/GUIDE.md`) :
   - **les verbes conjugués et leurs sujets**, c'est le minimum : notions 01, 02, 05, 06, 08, 09, 12, 14, 16, 19… ;
   - les **groupes** (COD, CC, attributs…) pour les notions sur les fonctions ;
   - les **déterminants** pour la notion 03. Pour eux, `node tools/tag_textes.mjs --review` puis `--write` font l'essentiel du travail.
4. `npm test`. En cas d'erreur, le message indique le fichier, la phrase et ce qui ne va pas.
5. Passer `"validé": true` sur les phrases relues. `npm run corpus -- --valides` ne publie que celles-là.

### Droits d'auteur
Les tapuscrits sont des œuvres protégées (`"droits": "protégé"`). L'application n'affiche **que des phrases isolées**, chacune accompagnée de son crédit (« D'après Fabienne Thiéry, *Le bufflon blanc* (Rue du monde, 2008) »), sans jamais reconstituer le texte. L'option « Avec le texte » montre au plus la phrase précédente et la suivante. Le cahier (`"droits": "autorisé"`) est crédité « D'après le cahier de la classe ». Pour un site sans aucun texte protégé : `npm run corpus -- --libres`.

## Structure du code

```
public/                    site publié
  index.html
  css/theme.css            couleur et icône de la matière (UN SEUL fichier à changer pour une autre matière)
  css/style.css            charte commune
  assets/logo.png, favicon.png
  js/
    app.js                 routeur (#accueil, #apprendre, #reviser, #entrainer, #classe) + Accueil, Apprendre, S'entraîner, Réviser
    classroom.js           mode En classe (réglages + affichage TNI)
    exercise.js            composant « un exercice » (saisie, choix, clic sur les mots, feedback)
    ui.js, session.js      choix des notions, fabrication d'une série
    store.js               progression locale
    lib.js                 aléatoire, mise en forme, comparaison des réponses
    textes.js              accès au corpus, affichage des phrases, crédits
    conj.js                conjugueur (présent, imparfait, passé simple, futur, passé composé, plus-que-parfait, impératif)
    phrase.js              transformations (négation, interrogation, types de phrases)
    viz.js                 tableaux de conjugaison, schémas de phrase
    content/notions.js     leçons (Je retiens) et procédures en 4 étapes
    content/qcm.js         QCM de concepts (10 par notion, 16 pour la 01)
    content/lexique.js     banques de mots : masculin/féminin (04), adjectifs/compléments du nom (11), adverbes en -ment (15)
    content/corpus.js      GÉNÉRÉ par npm run corpus
    gen/nXX.js             un GÉNÉRATEUR par notion (3 niveaux, pièges, correction en 4 étapes, exemple guidé)
    gen/tense.js, fonctions.js, classes.js   fabriques communes (temps, fonctions, classes de mots)
tools/
  annot.mjs                lecture et contrôle des annotations
  corpus.mjs               validation + index
  tag_textes.mjs           aide à l'annotation des déterminants et adverbes
  build_manuel_*.py        construction des fichiers du cahier
tests/run.mjs              tests automatiques
```

### Modifier une leçon
Ouvrez `public/js/content/notions.js`. Chaque notion a `retiens` (points, idée clé, pièges, visuel) et `procedure` (4 étapes). Le texte est du HTML simple (`<b>`, `<i>`, `<br>`).

### Ajouter une notion
1. Créer `public/js/gen/n23.js`, sur le modèle d'une notion proche (par exemple `n17.js` pour une fonction, `n16.js` pour un temps, `n15.js` pour une classe de mots). Il exporte `bank()`, `random(niveau, rng)`, `model()` (l'exemple guidé) et `all()`. Chaque exercice a une consigne, un énoncé, la réponse, des pièges avec leur message et une correction en 4 étapes.
2. L'inscrire dans `public/js/gen/index.js` (`GENS`).
3. Ajouter son titre dans `PROG`, sa leçon et sa procédure dans `public/js/content/notions.js`, et ses 10 questions dans `content/qcm.js`.
4. `npm test`.

### Tests
`npm test` valide le corpus puis :
- fabrique **tous** les exercices possibles (plus de 36 000 à partir de 980 phrases) ;
- vérifie dans chacun que la bonne réponse est acceptée (même en majuscules, et avec les petits mots recopiés), que les pièges sont refusés avec un message, qu'il y a une seule bonne proposition et que la correction a 4 étapes ;
- fabrique 3 000 exercices au hasard par notion et par niveau ;
- contrôle les QCM et les séries.

Dernier passage : 244 152 contrôles, 0 échec. Des tests dans un vrai navigateur ont aussi été joués pour les 23 notions : Apprendre, S'entraîner, Réviser et En classe, sur ordinateur, sur mobile (390 px) et en affichage TNI. Aucune bonne réponse n'a été refusée, et il n'y a eu ni erreur JavaScript ni débordement.

## Polices (RGPD)

Les titres (cursive scolaire *Playwrite FR Moderne*) et le texte (*Andika*) sont chargés depuis Google Fonts. Pour un site sans aucun appel à un service tiers (recommandé pour l'école) :
1. Télécharger les deux familles (fonts.google.com) et placer les fichiers `.woff2` dans `public/fonts/`.
2. Dans `public/index.html`, supprimer les lignes `<link>` Google Fonts.
3. Ajouter en tête de `public/css/style.css` des règles `@font-face` vers ces fichiers (mêmes noms de familles : `Playwrite FR Moderne` et `Andika`).

Sans ces polices, l'application reste utilisable avec les polices du système.

## À valider par l'enseignante

Tout ce qui suit a été rédigé ou décidé par Claude. Chaque phrase du corpus porte `"validé": false` jusqu'à relecture.

**Annotations**
- Les 18 tapuscrits (383 phrases) : verbes, temps, sujets, déterminants et une partie des adverbes. Les cas discutables sont marqués `?` : ils ne sont jamais demandés, et l'élève n'est pas pénalisé s'il les clique. Exemples : *tous les jours*, *toute une journée*, *l'un… l'autre*, *un peu*, *de* après une négation, *quitter des yeux*.
- *Des* et *du* : article défini contracté après un nom ou une préposition (*la rivière des Perles*, *au pied du mont*), sinon article indéfini ou partitif (*des oiseaux*, *du grain*).
- Notion 20 : *au* est classé article défini contracté, *toute* (la vallée) déterminant indéfini, *suspendu* adjectif, *mamie* nom commun, *la Terre* nom propre.

**Choix faits pendant la relecture des exercices**
- Les exercices « choisis le temps qui convient » (imparfait / passé simple, imparfait / passé composé) ne gardent que les phrases qui contiennent un indice clair : *chaque soir, souvent, toujours…* pour l'imparfait, *soudain, tout à coup, un jour…* pour le passé simple ou composé. Pour la notion 19 (plus-que-parfait / passé composé), cet exercice est retiré : hors de son paragraphe, une phrase seule ne permet pas de trancher.

**Phrases du cahier complétées ou réécrites**
- 03 (exercices 30 à 39) : les déterminants placés dans les textes à trous. Quelques choix : *sans faire de bruit*, *de l'eau*, *son appareil photo*. Le second exercice numéroté « 35 » est noté 36.
- 04 (40 à 49) : les phrases réécrites en changeant le genre. Les personnes et les animaux changent de genre (*un patient inquiet → une patiente inquiète*, *à son supérieur → à sa supérieure*, *une lionne → un lion*). *Un courageux chevalier* et *des visiteurs admiratifs* sont gardés.
- 05 : les phrases transformées. 07, 10, 13, 17 : les phrases composées ou complétées (attributs ajoutés, ordre rétabli, adjectifs choisis).
- 09, 14, 16, 19 : les verbes placés dans les trous. En 160, les verbes sont devenus « partirons » et « déposerons », et l'exercice 164 a été adapté.
- 11 : les transformations adjectif ↔ complément du nom (`content/lexique.js`). Quand il n'y a pas d'équivalent simple (*une veste de pluie*), la transformation n'est pas demandée ; seule l'identification l'est. Seize groupes ont été ajoutés (*une nuit d'hiver → hivernale*…).
- 15 (150 à 159) : la place de l'adverbe et le mot qu'il complète. *Chaque soir* (151) est une locution, pas un adverbe : il n'est pas exercé.

**Leçons, méthodes, QCM**
- Les leçons et procédures reprennent les mémos et les slides. Les mémos ont 3 étapes : une 4ᵉ étape « Je vérifie » (ou « Je nomme / Je précise ») a été ajoutée partout.
- Les 236 questions de QCM (10 par notion, 16 pour la notion 01) sont toutes à relire.
- Les banques de mots de `content/lexique.js` (féminins, adverbes en -ment) sont aussi à relire.
- Notion 10 : GS souligné en **vert** et GV en **bleu**, comme sur le mémo.

## Décisions validées par l'enseignante

- *L'homme qui levait les pierres (2)* : « cria-il » est corrigé en « cria-t-il ».
- *Le vilain petit canard (1)* : dans « Allez, venez avec moi… », *Allez* est une interjection et ne compte pas comme verbe conjugué.
- « Le renard observe les poules derrière la clôture » est gardée : *derrière la clôture* y est un complément de phrase.

## Pour l'application « Calcul mental CM2 »

Le bouton **« Refaire mes erreurs »** du bilan de *S'entraîner* ne marche pas dans *Calcul mental* (sauf pour les QCM). Dans `public/js/app.js`, la fonction `regen` est déclarée hors de `runTraining` mais utilise `cfg`, qui n'existe que dans `runTraining`. Le clic provoque donc une erreur « cfg is not defined ». Correction :

```js
// dans bilan()
$('#redo-wrong')?.addEventListener('click', () => runTraining(ids, cfg, wrong.map((r) => regen(r.ex, cfg)), opts));
// en bas du fichier
const regen = (ex, cfg) => (ex.concept ? buildConcept(ex.notion, Number(ex.key.split('|')[2])) : cfg.abacus ? abacusify(makeExercise(ex.notion, ex.level)) : makeExercise(ex.notion, ex.level));
```

## Conjugaison brute (livret de conjugaison de la classe)
Dans les notions 01, 02, 09, 14, 16 et 19, des exercices sans phrase, avec les verbes du livret (échelle Dubois-Buyse), aux temps de la notion uniquement :
- **flash** : pronom au hasard + verbe au hasard + temps → une forme ;
- **verbe complet** : tableau des 6 personnes (3 à l'impératif), chaque case corrigée.
Niveaux : 1 = verbes du 1er groupe du livret ; 2 = être, avoir, aller, faire, dire, pouvoir, voir, vouloir, venir, devoir, prendre ; 3 = tous les verbes du livret. Passé simple à toutes les personnes ; *falloir* seulement avec « il ».
Réglage « Les deux / Phrases des textes / Conjugaison brute » dans S'entraîner et En classe (paramètre de lien `v=mix|textes|brut`). « Les deux » ≈ 1 exercice sur 3. Liste des verbes et niveaux : `public/js/gen/brut.js`.

## Support des exercices (longueur des phrases / extrait)
Réglage « Support » dans S'entraîner et En classe (remplace l'ancienne option « Avec le texte ») :
- **Toutes les phrases** (par défaut) ; **courtes** (8 mots au plus) ; **moyennes** (9 à 14 mots) ; **longues** (15 mots et plus) ;
- **Extrait (2 à 4 phrases)** : pour « clique sur tous les déterminants / verbes conjugués / verbes à l'impératif… » (notions 01, 02, 03, 06, et 04, 15, 20 quand les phrases voisines sont entièrement annotées), l'élève cherche dans plusieurs phrases qui se suivent (12 mots à trouver au plus) ; pour les autres exercices, la phrase est replacée dans un extrait de 4 phrases.
Si une notion n'a pas assez de phrases de la longueur demandée, l'app prend la plus proche et l'indique sous l'exercice. Le niveau (1, 2, 3) reste indépendant de la longueur. Lien de séance : paramètre `p=toutes|courte|moyenne|longue|extrait` (l'ancien `x=1` donne « extrait »). La conjugaison brute n'est pas concernée.

### Phrases longues annotées (fonctions)
47 phrases longues des tapuscrits ont reçu l'annotation de leurs fonctions (CC, COD, COI, attributs, compléments du nom, épithètes) : `tools/annot_longues.py` (liste vérifiable et rejouable). Phrases de 15 mots et plus désormais disponibles : notion 07 : 31, 11 : 40, 13 : 28, 17 : 37, 18 : 48, 21 : 20, 22 : 32 (avant : 0 à 2). 18 de ces phrases, entièrement annotées (`"fonctions": true`), servent aussi aux révisions de la notion 21.
Choix faits : les pronoms compléments ne sont pas annotés ; les groupes infinitifs compléments (« décide d'aller… ») et les propositions subordonnées ne le sont pas, et les phrases où ils créaient une ambiguïté n'ont pas de CC annotés ; « en quête de… », « de rage », « sous l'effet de… », « pour les faire patienter » sont des CC « autres » (cause, but), non demandés en notion 17.
Décisions de l'enseignante (01/12) : « à genoux » = CC de manière ; « de loin » = litigieux, donc aucun CC annoté dans cette phrase (pour qu'aucun exercice ne repose dessus) ; gérondif « en se faisant passer pour Christian » non annoté ; « sous le regard effaré des habitants » = CC sans type (jamais demandé en notion 17) ; « Là » = CC de lieu.

### Compléments d'annotation (01/12, `tools/annot_complements.py`)
- Phrases moyennes (9 à 14 mots) : épithètes, attributs, compléments du nom ajoutés dans 20 phrases → notion 11 : 28 phrases moyennes (avant 10), notion 13 : 20 (avant 2).
- Notion 04 : 17 phrases des tapuscrits entièrement étiquetées (classe de chaque mot) avec leur réécriture au genre opposé → 9 phrases courtes, 8 longues (avant : 0 et 0). Réécriture « un jeune garçon vêtu d'une robe… » retirée à la demande de l'enseignante (aucun sens), remplacée par « l'Empereur lavait ses fils… ».
- Notion 15 : 11 phrases longues avec l'adverbe et le mot qu'il complète → 17 phrases longues (avant 5).
Choix d'étiquetage : « trempé » (attribut) = adjectif ; « trahi » après « avoir » = participe passé ; « près » (près du), « côté » (à côté de), « de » et « en » (de mieux en mieux) marqués discutables (jamais demandés).
