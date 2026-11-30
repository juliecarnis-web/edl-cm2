// Contenus pédagogiques : leçon (« Je retiens »), procédure en 4 étapes.
// À modifier librement : le texte est du HTML simple (<b>, <i>, <br>).
// Les exemples modelés et les exercices sont fabriqués par les générateurs (js/gen/nXX.js)
// à partir des phrases annotées du corpus.
// Une notion sans générateur est affichée « Bientôt » (ready: false).

const R = (s) => `<span class="rad">${s}</span>`;
const T = (s) => `<span class="ter">${s}</span>`;
const conj = (inf, pers) => ({ t: 'conj', inf, pers });
const tense = (inf, t, pers = '3s', fem = false) => ({ t: 'tense', inf, tense: t, pers, fem });
const imper = (inf, pers = '2s') => ({ t: 'imper', inf, pers });

// Progression de la classe (EDL 0 à 22), titres repris tels quels.
const PROG = [
  ['00', 'Je manipule les phrases affirmatives et négatives', 'Phrases affirmatives et négatives'],
  ['01', 'Je conjugue les verbes au présent', 'Conjuguer au présent'],
  ['02', 'Je découvre la phrase impérative', 'La phrase impérative'],
  ['03', 'Je maîtrise les déterminants', 'Les déterminants'],
  ['04', 'Je maîtrise le masculin et le féminin des noms et des adjectifs', 'Masculin et féminin'],
  ['05', 'Je maîtrise tous les types de phrases', 'Les types de phrases'],
  ['06', "J'analyse des phrases simples et des phrases complexes", 'Phrases simples et complexes'],
  ['07', "Je découvre l'attribut du sujet", "L'attribut du sujet"],
  ['08', 'Je maîtrise la forme interrogative', 'La forme interrogative'],
  ['09', "Je conjugue les verbes à l'imparfait et au passé composé", 'Imparfait et passé composé'],
  ['10', 'Je repère le groupe sujet et le groupe verbal de la phrase', 'Groupe sujet et groupe verbal'],
  ['11', 'Je manipule les adjectifs et les compléments du nom', 'Adjectifs et compléments du nom'],
  ['12', "Je choisis l'infinitif en -er, le participe passé en -é ou l'imparfait en -ais, -ait, -aient", '-er, -é ou -ais, -ait, -aient'],
  ['13', 'Je distingue les adjectifs épithètes et les attributs du sujet', 'Épithète ou attribut'],
  ['14', "Je conjugue les verbes à l'imparfait et au passé simple", 'Imparfait et passé simple'],
  ['15', "J'utilise des adverbes", 'Les adverbes'],
  ['16', 'Je conjugue les verbes au futur', 'Conjuguer au futur'],
  ['17', 'Je repère le groupe sujet, le groupe verbal et les compléments circonstanciels', 'GS, GV et compléments circonstanciels'],
  ['18', 'Je distingue les compléments du verbe, du nom, de phrase', 'Compléments du verbe, du nom, de phrase'],
  ['19', 'Je conjugue les verbes au plus-que-parfait et au passé composé', 'Plus-que-parfait et passé composé'],
  ['20', 'Je révise toutes les classes grammaticales', 'Les classes grammaticales'],
  ['21', 'Je révise toutes les fonctions grammaticales', 'Les fonctions grammaticales'],
  ['22', 'Je distingue les COI et les compléments du nom', 'COI ou complément du nom'],
];

const CONTENT = {

  // ───────────────────────── 03
  '03': {
    retiens: {
      points: [
        `Le <b>déterminant</b> se place toujours <b>devant le nom</b>, parfois avec un adjectif entre les deux (<i>un petit chat</i>). Il aide à savoir qui ou quoi on parle, et il indique le genre et le nombre du nom.`,
        `<b>Articles</b> : défini (<i>le, la, l', les</i>), indéfini (<i>un, une, des</i>), partitif (<i>du, de la, de l'</i>). <i>Au, aux, du, des</i> peuvent être des articles définis contractés (<i>au</i> = à + le).`,
        `<b>Possessifs</b> (<i>mon, ta, ses, notre, leurs…</i>), <b>démonstratifs</b> (<i>ce, cet, cette, ces</i>), <b>numéraux</b> (<i>deux, dix…</i>), <b>indéfinis</b> (<i>chaque, plusieurs, quelques…</i>).`,
      ],
      idea: `<b>1.</b> Je repère le nom → <b>2.</b> je choisis le déterminant qui convient → <b>3.</b> je vérifie l'accord (masculin / féminin, singulier / pluriel).`,
      traps: [
        `Devant une voyelle ou un h muet : <i>le, la → l'</i> ; <i>ce → cet</i> ; <i>ma, ta, sa → mon, ton, son</i> (<i>mon amie</i>).`,
        `<i>Le, la, les, l', leur</i> placés <b>devant un verbe</b> sont des pronoms : <i>Il <b>la</b> souleva.</i>`,
        `<i>Leur</i> devant un nom au pluriel prend un s : <i>leurs filets</i>.`,
      ],
      viz: [{ t: 'phrase', html: '<b>un</b> lion rugit dans <b>la</b> savane.', caption: 'déterminant + nom' }],
    },
    procedure: [
      { title: 'Je repère le nom', text: `Je lis le texte et je repère chaque nom ou groupe nominal à compléter.<br><i>★ lion rugit dans ★ savane.</i>` },
      { title: 'Je choisis le déterminant', text: `Je choisis un déterminant qui convient au nom : article défini, indéfini, partitif, possessif, démonstratif…<br><i><b>un</b> lion rugit dans <b>la</b> savane.</i>` },
      { title: 'Je vérifie l\'accord', text: `Je vérifie que le déterminant a le même genre (masculin / féminin) et le même nombre (singulier / pluriel) que le nom.<br><i><b>des</b> amis courageux ✓ · <b>cette</b> histoire passionnante ✓</i>` },
      { title: 'Je nomme sa catégorie', text: `Je dis de quelle catégorie il est : <i>un</i> → article indéfini ; <i>la</i> → article défini ; <i>cette</i> → déterminant démonstratif ; <i>sa</i> → déterminant possessif.` },
    ],
  },
  // ───────────────────────── 04
  '04': {
    retiens: {
      points: [
        `Pour changer le genre, je transforme <b>le nom et l'adjectif ensemble</b> (et le déterminant) : <i>un garçon joyeux → une fille joyeuse</i>.`,
        `Au féminin, beaucoup de mots prennent un <b>-e</b> : <i>un voisin → une voisine ; grand → grande</i>.`,
        `Certains changent leur terminaison : <i>-er → -ère</i> (boulangère), <i>-eur → -euse</i> (danseuse), <i>-teur → -trice</i> le plus souvent (exploratrice ; mais menteur → menteuse), <i>-ien → -ienne</i> (musicienne), <i>-f → -ve</i> (sportive), <i>-x → -se</i> (courageuse).`,
        `Certains changent complètement : <i>un garçon → une fille ; vieux → vieille ; beau → belle</i>.`,
      ],
      idea: `<b>1.</b> Je repère le nom et l'adjectif → <b>2.</b> je change le genre du nom → <b>3.</b> j'accorde l'adjectif au nouveau genre.`,
      traps: [
        `La plupart des mots qui finissent déjà par -e ne changent pas : <i>un élève / une élève ; jeune, célèbre</i>. Attention : <i>un prince → une princesse, un maître → une maîtresse</i>.`,
        `Je n'oublie pas le déterminant : <i>ce → cette</i>, et <i>cet</i> devant une voyelle (<i>cet habile sculpteur</i>).`,
      ],
      viz: [{ t: 'phrase', html: 'un <b>garçon</b> <b>joyeux</b> → une <b>fille</b> <b>joyeuse</b>', caption: 'je change le nom et j’accorde l’adjectif' }],
    },
    procedure: [
      { title: 'Je repère le nom et l\'adjectif', text: `Je lis la phrase et j'identifie le nom et l'adjectif qui l'accompagne.<br><i>un <b>garçon joyeux</b></i>` },
      { title: 'Je change le genre du nom', text: `Je transforme le nom au féminin ou au masculin. J'utilise ma mémoire ou un dictionnaire.<br><i>un garçon → une fille</i>` },
      { title: 'J\'accorde l\'adjectif au nouveau genre', text: `Je modifie l'adjectif pour qu'il s'accorde avec le nouveau nom.<br><i>un garçon joyeux → une fille joyeuse</i>` },
      { title: 'Je vérifie', text: `☑ Le déterminant a changé (un → une, ce → cette). ☑ Chaque adjectif est accordé. ☑ J'ai respecté la bonne terminaison (-ère, -euse, -trice, -ienne, -ve…).` },
    ],
  },
  // ───────────────────────── 11
  '11': {
    retiens: {
      points: [
        `Un <b>adjectif</b> donne une qualité au nom : <i>une maison <b>ancienne</b></i>.`,
        `Un <b>complément du nom</b> précise ou complète le nom. Il commence par une préposition (de, à, en…) : <i>le toit <b>de la maison</b></i>.`,
        `Je peux souvent remplacer l'un par l'autre : <i>une fille courageuse → une fille de courage ; un livre d'aventures → un livre aventureux</i>.`,
      ],
      idea: `<b>1.</b> Je repère le nom principal → <b>2.</b> je fais la différence (« très » ?) → <b>3.</b> je transforme si on me le demande.`,
      traps: [
        `Le test : je peux dire « très » devant un adjectif (<i>très ancienne ✓</i>), pas devant un complément du nom (<i>très de la maison ✗</i>).`,
        `L'adjectif s'accorde avec le nom ; le complément du nom ne s'accorde pas.`,
      ],
      viz: [{ t: 'phrase', html: 'une maison <b>ancienne</b> · le toit <b>de la maison</b>', caption: 'adjectif · complément du nom' }],
    },
    procedure: [
      { title: 'Je repère le nom principal', text: `Je lis le groupe nominal et je trouve le nom dont on parle.<br><i>une maison ancienne → <b>maison</b> · le toit de la maison → <b>toit</b></i>` },
      { title: 'Je fais la différence', text: `Adjectif : je peux dire « très… » devant. Complément du nom : je ne peux pas.<br><i>une maison ancienne → très ancienne ✓ (adjectif) · le toit de la maison → très de la maison ✗ (complément du nom)</i>` },
      { title: 'Je transforme si demandé', text: `Je remplace l'adjectif par un complément du nom, ou inversement.<br><i>une fille courageuse → une fille de courage · un livre d'aventures → un livre aventureux</i>` },
      { title: 'Je vérifie', text: `☑ Le sens est le même. ☑ Le complément du nom commence par une préposition. ☑ L'adjectif est accordé avec le nom.` },
    ],
  },
  // ───────────────────────── 15
  '15': {
    retiens: {
      points: [
        `Un <b>adverbe</b> précise le sens d'un <b>verbe</b>, d'un <b>adjectif</b> ou d'un <b>autre adverbe</b> : <i>Il court <b>rapidement</b>. Elle est <b>très</b> gentille.</i>`,
        `Il peut indiquer le temps (<i>hier, toujours</i>), le lieu (<i>ici</i>), la manière (<i>doucement</i>), l'intensité (<i>très, assez</i>), la fréquence (<i>souvent</i>)…`,
        `Beaucoup d'adverbes de manière se forment avec l'adjectif au féminin + <b>-ment</b> : <i>lente → lentement</i>. Si l'adjectif se termine par une voyelle, on part du masculin : <i>poli → poliment, vrai → vraiment</i>. Adjectifs en -ant → <b>-amment</b>, en -ent → <b>-emment</b>.`,
      ],
      idea: `<b>1.</b> Je lis la phrase et l'adverbe → <b>2.</b> je le place au bon endroit → <b>3.</b> je montre le mot qu'il complète.`,
      traps: [
        `L'adverbe ne change <b>jamais</b> de forme : il est invariable.`,
        `On ne le place jamais entre un déterminant et son nom : <i>la très neige ✗</i> (mais <i>une très belle neige ✓</i> : « très » précise l'adjectif).`,
      ],
      viz: [{ t: 'phrase', html: 'Il <span class="vbox">court</span> <b>rapidement</b>. · Elle est <b>très</b> <span class="vbox">gentille</span>.', caption: 'l’adverbe → le mot qu’il complète' }],
    },
    procedure: [
      { title: 'Je lis la phrase et l\'adverbe proposé', text: `Je comprends le sens de l'adverbe : temps, lieu, manière, intensité, fréquence…<br><i><b>hier</b> (temps) · <b>ici</b> (lieu) · <b>doucement</b> (manière)</i>` },
      { title: 'Je place l\'adverbe au bon endroit', text: `Je le place à l'endroit le plus naturel dans la phrase, près du mot qu'il précise. Je peux le déplacer pour ne pas déformer le sens.<br><i>Il travaille sérieusement. ✓</i>` },
      { title: 'Je montre le mot qu\'il complète', text: `Je trace une flèche de l'adverbe vers le mot qu'il précise : verbe, adjectif ou adverbe.<br><i>Il court rapidement → <b>court</b> · Elle est très gentille → <b>gentille</b></i>` },
      { title: 'Je vérifie', text: `☑ L'adverbe est invariable. ☑ Il ne coupe pas un groupe (jamais entre le déterminant et le nom). ☑ Il complète un verbe, un adjectif ou un adverbe, jamais un nom.` },
    ],
  },
  // ───────────────────────── 20
  '20': {
    retiens: {
      points: [
        `Chaque mot a une <b>nature</b> (classe grammaticale). Je reconnais sa classe pour mieux comprendre la phrase.`,
        `Les 9 classes : <b>nom</b>, <b>déterminant</b>, <b>adjectif</b>, <b>verbe</b>, <b>pronom</b>, <b>préposition</b>, <b>conjonction</b>, <b>adverbe</b>, <b>interjection</b>.`,
        `<i>Le chat noir dort dans le panier.</i> → chat : nom commun · le : déterminant · noir : adjectif · dort : verbe · dans : préposition.`,
      ],
      idea: `<b>1.</b> Je repère le mot dans la phrase → <b>2.</b> je trouve sa classe grammaticale → <b>3.</b> je vérifie son rôle et son sens.`,
      traps: [
        `Un même mot peut changer de classe : <i><b>le</b> chat</i> (déterminant) / <i>je <b>le</b> vois</i> (pronom).`,
        `Je précise : article défini ou déterminant possessif ? nom commun ou nom propre ? pronom personnel ?`,
      ],
      viz: [{ t: 'phrase', html: 'Le chat <b>noir</b> dort dans le panier.', caption: 'noir décrit le chat : c’est bien un adjectif' }],
    },
    procedure: [
      { title: 'Je repère le mot dans la phrase', text: `Je lis la phrase et je choisis le mot à analyser.<br><i>Le chat <b>noir</b> dort dans le panier.</i>` },
      { title: 'Je trouve sa classe grammaticale', text: `Je me demande : est-ce un nom, un déterminant, un adjectif, un verbe, un pronom, une préposition, une conjonction, un adverbe ou une interjection ?<br><i>chat : nom commun · le : déterminant · noir : adjectif qualificatif · dort : verbe · dans : préposition</i>` },
      { title: 'Je vérifie le rôle et le sens', text: `Je vérifie que la classe trouvée correspond au rôle du mot dans la phrase.<br><i>« noir » décrit le chat : c'est bien un adjectif.</i>` },
      { title: 'Je précise', text: `Je précise si on me le demande : article défini, déterminant possessif, nom propre, pronom personnel…` },
    ],
  },

  // ───────────────────────── 07
  '07': {
    retiens: {
      points: [
        `L'<b>attribut du sujet</b> donne une information sur le sujet (une qualité, une identité, un état).`,
        `Il est relié au sujet par un <b>verbe d'état</b> : être, paraître, sembler, devenir, rester, demeurer, avoir l'air, passer pour…`,
        `<i>Le ciel est <b>bleu</b>.</i> → « bleu » est l'attribut du sujet « le ciel ».`,
        `L'attribut peut être un adjectif (<i>Ce gâteau semble <b>délicieux</b></i>) ou un groupe nominal (<i>Hugo est <b>un élève persévérant</b></i>).`,
      ],
      idea: `<b>1.</b> Je repère le sujet → <b>2.</b> je cherche le verbe d'état → <b>3.</b> je repère l'attribut du sujet.`,
      traps: [
        `Après un verbe d'action, ce n'est pas un attribut : <i>Hugo résout <b>le problème</b></i> → COD. <i>Hugo est <b>un élève persévérant</b></i> → attribut.`,
        `Astuce : l'attribut et le sujet désignent la même personne ou la même chose : <i>Hugo = un élève persévérant</i>.`,
        `L'adjectif attribut s'accorde avec le sujet : <i>Les marcheurs paraissent très fatigu<b>és</b>.</i>`,
      ],
      viz: [{ t: 'phrase', html: '<span class="suj">Le ciel</span> <span class="vbox">est</span> <b>bleu</b>.', caption: 'sujet — verbe d’état — attribut du sujet' }],
    },
    procedure: [
      { title: 'Je repère le sujet', text: `Je cherche de qui ou de quoi on parle dans la phrase.<br><i><span class="suj">Le ciel</span> est bleu.</i>` },
      { title: 'Je cherche le verbe d\'état', text: `Je trouve un verbe d'état : être, paraître, sembler, devenir, rester, avoir l'air, passer pour…<br><i>Le ciel <b>est</b> bleu. Ce gâteau <b>semble</b> délicieux.</i>` },
      { title: 'Je repère l\'attribut du sujet', text: `L'attribut du sujet complète le sujet et donne une qualité, une identité ou une manière d'être.<br><i>Le ciel est bleu. → <b>bleu</b> est l'attribut du sujet. Ce gâteau semble délicieux. → <b>délicieux</b> est l'attribut du sujet.</i>` },
      { title: 'Je vérifie', text: `Je remplace le verbe par « être » : la phrase garde son sens ? C'est bien un verbe d'état. ☑ L'attribut s'accorde avec le sujet.` },
    ],
  },
  // ───────────────────────── 10
  '10': {
    retiens: {
      points: [
        `Une phrase est souvent formée de deux groupes : le <b>groupe sujet (GS)</b> et le <b>groupe verbal (GV)</b>.`,
        `Le <b>GS</b> dit qui fait l'action ou de qui l'on parle. Je le trouve avec la question « Qui est-ce qui… ? » : <i><span class="gs">Les enfants</span> jouent.</i>`,
        `Le <b>GV</b> contient le <b>verbe conjugué</b> et tous les mots qui l'accompagnent : <i>Les enfants <span class="gv">jouent joyeusement dans le jardin</span>.</i>`,
      ],
      idea: `<b>1.</b> Je cherche le GS (« Qui est-ce qui… ? ») → <b>2.</b> je repère le verbe et son groupe → <b>3.</b> je souligne GS et GV.`,
      traps: [
        `Le GS peut être un seul mot (<i>Il</i>, <i>Hugo</i>) ou plusieurs (<i>Des millions de téléspectateurs</i>).`,
        `Le GV contient toujours un verbe conjugué. Les petits mots devant le verbe (ne, le, la, se…) font partie du GV : <i>Buzz Aldrin <span class="gv">le rejoignit</span>.</i>`,
        `Un groupe placé en tête de phrase (<i>Quelques minutes plus tard,</i>) n'est ni dans le GS, ni dans le GV.`,
      ],
      viz: [{ t: 'phrase', html: '<span class="gs">Le chat</span> <span class="gv">dort</span>.', caption: 'GS (vert) — GV (bleu)' }, { t: 'phrase', html: '<span class="gs">Les enfants</span> <span class="gv">jouent joyeusement dans le jardin</span>.', caption: 'GS (vert) — GV (bleu)' }],
    },
    procedure: [
      { title: 'Je cherche le groupe sujet (GS)', text: `Je pose la question « Qui est-ce qui… ? » avant le verbe.<br><i>Le chat dort. → Qui dort ? <b>Le chat</b>. Les enfants jouent. → Qui joue ? <b>Les enfants</b>.</i>` },
      { title: 'Je repère le verbe et son groupe', text: `Je trouve le verbe conjugué puis tous les mots qui l'accompagnent.<br><i>Le chat dort. → <b>dort</b>. Les enfants jouent joyeusement dans le jardin. → <b>jouent joyeusement dans le jardin</b>.</i>` },
      { title: 'Je souligne GS et GV', text: `Je souligne le groupe sujet en vert et le groupe verbal en bleu.<br><i><span class="gs">Le chat</span> <span class="gv">dort</span>. <span class="gs">Les enfants</span> <span class="gv">jouent joyeusement dans le jardin</span>.</i>` },
      { title: 'Je vérifie', text: `☑ Le GS répond à « Qui est-ce qui… ? ». ☑ Le GV contient le verbe conjugué. ☑ J'ai pris tous les mots de chaque groupe.` },
    ],
  },
  // ───────────────────────── 13
  '13': {
    retiens: {
      points: [
        `Un <b>adjectif épithète</b> donne une qualité au nom. Il est placé à côté du nom, dans le groupe nominal : <i>une maison <b>ancienne</b>, un <b>vieux</b> pont</i>.`,
        `Un <b>attribut du sujet</b> donne une qualité au sujet. Il est relié au sujet par un <b>verbe d'état</b> : <i>Il est <b>courageux</b>.</i>`,
        `L'adjectif s'accorde toujours avec le nom (ou le sujet) qu'il qualifie.`,
      ],
      idea: `<b>1.</b> Je repère l'adjectif → <b>2.</b> je cherche à qui il se rapporte → <b>3.</b> je nomme son rôle : épithète (à côté du nom) ou attribut (après un verbe d'état).`,
      traps: [
        `L'attribut du sujet est toujours après un verbe d'état : être, paraître, sembler, devenir, rester, demeurer, avoir l'air.`,
        `Un même adjectif peut être épithète ou attribut : <i>Le pont <b>solide</b> traverse la rivière</i> (épithète) / <i>Le pont est <b>solide</b></i> (attribut).`,
      ],
      viz: [{ t: 'phrase', html: 'une maison <b>ancienne</b>', caption: '« ancienne » se rapporte au nom maison : épithète' }, { t: 'phrase', html: 'Il <span class="vbox">est</span> <b>courageux</b>.', caption: '« courageux » se rapporte au sujet il, après un verbe d’état : attribut' }],
    },
    procedure: [
      { title: 'Je repère le mot qualificatif', text: `Je lis la phrase et je repère l'adjectif qui donne une qualité.<br><i>une maison <b>ancienne</b> · Il est <b>courageux</b>.</i>` },
      { title: 'Je cherche à qui il se rapporte', text: `Si l'adjectif est près d'un nom et fait partie du groupe nominal, c'est un adjectif <b>épithète</b>.<br>S'il est après un verbe d'état (être, paraître, sembler, devenir, rester, avoir l'air…), c'est un <b>attribut du sujet</b>.` },
      { title: 'Je nomme et je rappelle les repères', text: `Je nomme l'adjectif et j'indique son rôle.<br><i>une maison ancienne → « ancienne » est un adjectif épithète. Il est courageux → « courageux » est attribut du sujet.</i>` },
      { title: 'Je vérifie', text: `☑ Épithète : dans le groupe nominal. ☑ Attribut : après un verbe d'état (je vérifie avec ma liste de verbes d'état). ☑ L'accord avec le nom ou le sujet.` },
    ],
  },
  // ───────────────────────── 17
  '17': {
    retiens: {
      points: [
        `Les <b>compléments circonstanciels (CC)</b> donnent des précisions sur l'action : le <b>temps</b> (quand ?), le <b>lieu</b> (où ?), la <b>manière</b> (comment ?)…`,
        `<i>Les élèves travaillent <b>dehors</b></i> (CC de lieu). <i><b>Demain</b>, nous partirons en voyage</i> (CC de temps). <i>Il court <b>rapidement</b></i> (CC de manière).`,
        `Les CC peuvent souvent être <b>déplacés</b> ou <b>supprimés</b> : la phrase garde son sens de base.`,
      ],
      idea: `<b>1.</b> GS (« Qui est-ce qui… ? ») → <b>2.</b> GV (le verbe et les mots qui l'accompagnent) → <b>3.</b> CC (CCT / CCL / CCM) avec les questions quand ? où ? comment ?`,
      traps: [
        `Le COD ne se déplace pas : <i>Nathan range ses affaires</i> → « Ses affaires, Nathan range » ✗ : « ses affaires » est COD, pas CC.`,
        `Un CC peut être en tête de phrase, suivi d'une virgule : <i><b>Chaque dimanche</b>, les grands-parents réunissent toute la famille.</i>`,
      ],
      viz: [{ t: 'phrase', html: '<b>Ce matin</b>, <span class="gs">Nathan</span> <span class="gv">prépare son sac</span>.', caption: 'CC de temps — GS — GV' }],
    },
    procedure: [
      { title: 'Je repère le groupe sujet (GS)', text: `Je pose la question « Qui est-ce qui… ? » avant le verbe.<br><i>Les élèves travaillent dehors. → Qui est-ce qui travaille ? <b>Les élèves</b>.</i>` },
      { title: 'Je repère le groupe verbal (GV)', text: `Je trouve le verbe conjugué et tous les mots qui l'accompagnent.<br><i>Les élèves <b>travaillent dehors</b>. Mon frère <b>joue au foot</b>.</i>` },
      { title: 'Je trouve et j\'indique les CC', text: `Je pose les questions : quand ? où ? comment ? Je précise le type de CC.<br><i>Les élèves travaillent dehors → <b>dehors</b> (CC de lieu). Demain, nous partirons en voyage → <b>Demain</b> (CC de temps). Il court rapidement → <b>rapidement</b> (CC de manière).</i>` },
      { title: 'Je vérifie', text: `J'essaie de déplacer ou de supprimer le CC : la phrase garde son sens de base.<br><i>Ce matin, Nathan prépare son sac. → Nathan prépare son sac ce matin. → Nathan prépare son sac.</i>` },
    ],
  },
  // ───────────────────────── 18
  '18': {
    retiens: {
      points: [
        `Chaque complément a une fonction différente. Je pose la bonne question pour savoir à quoi il se rattache.`,
        `<b>Complément du verbe (CV)</b> : il complète le verbe. Question : qui ? quoi ? à qui ? de quoi ?… <i>Le chat mange <b>une souris</b>.</i>`,
        `<b>Complément du nom (CdN)</b> : il complète un nom. Question : de qui ? de quoi ? <i>La maison <b>de pierre</b> est vieille.</i>`,
        `<b>Complément de phrase (CP)</b> : il complète toute la phrase. Question : où ? quand ? comment ? pourquoi ? <i><b>Ce matin</b>, il est arrivé à l'heure.</i>`,
      ],
      idea: `<b>1.</b> Je repère le groupe en gras → <b>2.</b> je pose la bonne question → <b>3.</b> je nomme la fonction : CV, CdN ou CP.`,
      traps: [
        `Un même groupe peut changer de fonction selon la phrase : <i>Il rêve <b>de la mer</b></i> (CV) / <i>le bruit <b>de la mer</b></i> (CdN).`,
        `Le complément de phrase peut être déplacé ou supprimé ; le complément du verbe et le complément du nom, non.`,
      ],
      viz: [],
    },
    procedure: [
      { title: 'Je repère le groupe en gras', text: `Je lis la phrase et j'identifie le groupe dont je dois trouver la fonction.<br><i>Le chat mange <b>une souris</b>. La maison <b>de pierre</b> est vieille. <b>Ce matin</b>, il est arrivé à l'heure.</i>` },
      { title: 'Je pose la bonne question', text: `Complément du verbe : je pose la question au verbe (qui ? à qui ? de quoi ?…) → <i>Le chat mange quoi ? une souris.</i><br>Complément du nom : je pose la question au nom principal (de qui ? de quoi ?) → <i>La maison de quoi ? de pierre.</i><br>Complément de phrase : je pose la question à toute la phrase (où ? quand ? comment ? pourquoi ?) → <i>Il est arrivé quand ? Ce matin.</i>` },
      { title: 'Je nomme la fonction', text: `Je note la fonction trouvée : CV, CdN ou CP.<br><i>une souris : CV · de pierre : CdN · Ce matin : CP</i>` },
      { title: 'Je vérifie', text: `Je trace une flèche vers le mot complété (le verbe, le nom). Le CP peut être déplacé ou supprimé.` },
    ],
  },
  // ───────────────────────── 21
  '21': {
    retiens: {
      points: [
        `Chaque groupe ou mot a une <b>fonction</b> dans la phrase. Je pose la bonne question pour la trouver.`,
        `<b>Sujet</b> → Qui est-ce qui… ? · <b>COD</b> → Qui ? Quoi ? · <b>COI</b> → À qui ? À quoi ? De qui ? De quoi ?`,
        `<b>Complément circonstanciel</b> → Où ? Quand ? Comment ? Pourquoi ? · <b>Complément du nom</b> → De qui ? De quoi ? (après un nom)`,
        `<b>Attribut du sujet</b> → après un verbe d'état : (le sujet) est comment ? est quoi ? <i>Le ciel est comment ? → bleu.</i>`,
      ],
      idea: `<b>1.</b> Je repère le groupe → <b>2.</b> je pose la question → <b>3.</b> je nomme la fonction.`,
      traps: [
        `Une même question peut donner plusieurs réponses : le contexte m'aide à choisir la bonne fonction.`,
        `COD : pas de préposition (<i>Il ferme <b>la grille</b></i>). COI : une préposition (<i>Il parle <b>à son voisin</b></i>).`,
      ],
      viz: [{ t: 'phrase', html: '<span class="suj">Les enfants</span> <span class="gv">jouent</span> <b>dans le jardin</b> <i>avec joie</i>.', caption: 'GS (sujet) — GV — CC de lieu — CC de manière' }],
    },
    procedure: [
      { title: 'Je repère le groupe ou le mot à analyser', text: `Je lis la phrase et je choisis le groupe ou le mot dont je cherche la fonction.<br><i>Les enfants jouent <b>dans le jardin</b> avec joie.</i>` },
      { title: 'Je pose la bonne question', text: `Sujet → Qui est-ce qui… ? COD → Qui ? Quoi ? COI → À qui ? À quoi ? De qui ? De quoi ? CC → Où ? Quand ? Comment ? Pourquoi ? CdN → De qui ? De quoi ? Attribut du sujet → (le sujet) est comment ? est quoi ?` },
      { title: 'Je nomme la fonction trouvée', text: `J'indique la fonction exacte du groupe ou du mot.<br><i>Les enfants → GS (sujet) · jouent → GV · dans le jardin → CC de lieu · avec joie → CC de manière</i>` },
      { title: 'Je vérifie', text: `Je teste : je peux déplacer ou supprimer un CC ; je peux remplacer un COI par « lui », « leur », « y » ou « en » ; l'attribut suit un verbe d'état.` },
    ],
  },
  // ───────────────────────── 22
  '22': {
    retiens: {
      points: [
        `Le <b>COI</b> (complément d'objet indirect) complète le <b>verbe</b>. Il est introduit par une préposition (à, de…). Il peut être remplacé par un pronom : « lui » ou « leur » pour une personne, « y » ou « en » pour une chose : <i>Elle parle <b>à son frère</b> → Elle lui parle. Nous pensons <b>à nos vacances</b> → Nous y pensons.</i>`,
        `Le <b>complément du nom</b> complète un <b>nom</b>. Il est introduit par une préposition : <i>Le livre <b>de Marc</b> est intéressant.</i>`,
        `Les deux commencent souvent par « à » ou « de » : je dois chercher le mot qu'ils complètent.`,
      ],
      idea: `<b>1.</b> Je repère le groupe → <b>2.</b> je pose la bonne question et je teste avec « lui / leur » → <b>3.</b> je nomme : COI ou CdN.`,
      traps: [
        `Le COI dépend toujours du verbe : <i>Hugo pense <b>à son exposé</b></i> (penser à quoi ?).`,
        `Le complément du nom dépend toujours d'un nom : <i>Le sac <b>de mon voisin</b></i> (le sac de qui ?). Je ne peux pas le remplacer par « lui ».`,
      ],
      viz: [{ t: 'phrase', html: 'Elle <span class="vbox">parle</span> <b>à son frère</b>.', caption: 'à son frère → lui : COI' }, { t: 'phrase', html: 'Le <span class="vbox">livre</span> <b>de Marc</b> est intéressant.', caption: 'de Marc complète le nom livre : complément du nom' }],
    },
    procedure: [
      { title: 'Je repère le mot à analyser', text: `Je lis la phrase et je repère le groupe ou le mot qui complète.<br><i>Elle parle <b>à son frère</b>.</i>` },
      { title: 'Je pose la bonne question et je teste', text: `Pour le COI : question au verbe → à qui ? à quoi ? de qui ? de quoi ? Test : je remplace par « lui », « leur », « y » ou « en ».<br>Pour le complément du nom : question au nom placé juste avant → de qui ? de quoi ? Test : il reste attaché à ce nom, je ne peux pas le remplacer par « lui » ou « leur ».` },
      { title: 'Je nomme la fonction', text: `S'il complète le verbe et se remplace par « lui », « leur », « y » ou « en » → COI. S'il complète un nom → complément du nom (CdN).<br><i>Elle parle à son frère → à son frère = lui (COI). Le livre de Marc est intéressant → de Marc ≠ lui (complément du nom).</i>` },
      { title: 'Je vérifie', text: `☑ Le COI dépend du verbe. ☑ Le complément du nom dépend d'un nom placé juste avant.` },
    ],
  },

  // ───────────────────────── 00
  '00': {
    retiens: {
      points: [
        `Une phrase <b>affirmative</b> n'a pas de négation : <i>Les visiteurs remarquent les détails.</i>`,
        `Une phrase <b>négative</b> contient une négation en deux mots qui <b>encadrent le verbe conjugué</b> : <i>Les visiteurs <b>ne</b> remarquent <b>pas</b> les détails.</i>`,
        `Autres négations : <b>ne… plus</b>, <b>ne… jamais</b>, <b>ne… rien</b>, <b>ne… personne</b>, <b>ne… aucun</b>.`,
        `Devant une voyelle ou un h muet, <b>ne</b> devient <b>n'</b> : <i>Il n'aime pas ce jeu.</i>`,
      ],
      idea: `<b>Je repère → je transforme → je relis.</b> À un temps composé, ne… pas encadre l'<b>auxiliaire</b> : <i>Il n'a pas nagé.</i>`,
      traps: [
        `À l'écrit, je n'oublie jamais « ne » ou « n' » : on dit parfois « Il vient pas », mais on écrit <b>Il ne vient pas</b>.`,
        `Après une négation, un, une, des deviennent souvent <b>de</b> ou <b>d'</b> : <i>Il mange une pomme → Il ne mange pas de pomme.</i>`,
        `Je regarde la construction, pas si l'idée est agréable ou désagréable : <i>Il ne pleut plus</i> est négative, même si c'est une bonne nouvelle !`,
      ],
      viz: [{ t: 'phrase', html: 'Les visiteurs <span class="vbox">ne</span> remarquent <span class="vbox">pas</span> les détails.', caption: 'La négation encadre le verbe conjugué.' }, { t: 'phrase', html: 'Il <span class="vbox">n’</span>a <span class="vbox">pas</span> nagé.', caption: 'Temps composé : la négation encadre l’auxiliaire.' }],
    },
    procedure: [
      { title: 'Je reconnais la forme', text: `Je lis toute la phrase et je repère les marques de négation : ne… pas, ne… plus, ne… jamais, ne… rien, ne… personne.<br>Forme affirmative : pas de négation. Forme négative : présence d'une négation.` },
      { title: 'Je construis la négation', text: `Je repère le verbe conjugué et je l'<b>encadre</b> avec la négation qui convient au sens.<br><i>Il nage. → Il <b>ne</b> nage <b>pas</b>. · Il a nagé. → Il <b>n'</b>a <b>pas</b> nagé.</i><br>Repères : encore → ne… plus ; toujours → ne… jamais.` },
      { title: 'Je change de forme', text: `Pour revenir à la forme affirmative, je retire la négation et j'adapte les mots si nécessaire.<br><i>Les visiteurs ne remarquent pas les détails. → Les visiteurs remarquent les détails.</i><br><i>Il ne vient jamais. → Il vient toujours.</i>` },
      { title: 'Je relis et je vérifie', text: `Je conserve le sujet et le temps du verbe. ☑ La forme demandée est respectée. ☑ La négation est complète (ne + pas). ☑ un, une, des → souvent de après la négation. ☑ La phrase reste correcte.` },
    ],
  },
  // ───────────────────────── 05
  '05': {
    retiens: {
      points: [
        `Il existe 4 types de phrases, selon leur <b>but</b> :`,
        `<b>déclarative</b> : elle informe, elle raconte. Elle se termine par un point (.) : <i>Il fait beau aujourd'hui.</i>`,
        `<b>interrogative</b> : elle pose une question. Elle se termine par un point d'interrogation (?) : <i>Quel temps fait-il ?</i>`,
        `<b>exclamative</b> : elle exprime un sentiment (joie, surprise, peur…). Elle se termine par un point d'exclamation (!) : <i>Comme il fait beau !</i>`,
        `<b>impérative</b> : elle donne un ordre, un conseil ou une interdiction. Elle se termine par un point ou un point d'exclamation : <i>Range ta chambre !</i>`,
      ],
      idea: `<b>1.</b> Je repère le type (le but de la phrase) → <b>2.</b> je transforme la phrase → <b>3.</b> j'écris avec le bon signe.`,
      traps: [
        `Le point d'exclamation ne suffit pas : <i>Range ta chambre !</i> est impérative (un ordre, verbe sans sujet), <i>Comme ta chambre est rangée !</i> est exclamative.`,
        `Chaque phrase a aussi une <b>forme</b> : affirmative ou négative. <i>Ne cours pas !</i> est une phrase impérative négative.`,
      ],
      viz: [],
    },
    procedure: [
      { title: 'Je repère le type de la phrase', text: `Je lis la phrase et je me demande son but : informer → déclarative ; demander → interrogative ; ordonner ou conseiller → impérative ; exprimer un sentiment → exclamative.<br><i>Quel temps fait-il aujourd'hui ? → phrase interrogative</i>` },
      { title: 'Je transforme la phrase', text: `Je change la phrase en suivant la consigne : je change l'ordre des mots, j'ajoute un mot interrogatif, je mets le verbe à l'impératif…<br><i>Il fait beau aujourd'hui. → Quel temps fait-il aujourd'hui ?<br>Range ta chambre ! → Tu ranges ta chambre.</i>` },
      { title: 'J\'écris avec le bon signe', text: `. pour la phrase déclarative · ? pour la phrase interrogative · ! pour la phrase impérative ou exclamative.<br><i>Viens ici ! · Où vas-tu ? · J'aime ce film.</i>` },
      { title: 'Je vérifie', text: `Je lis ma phrase à voix haute : mon intonation m'aide à trouver le type et le bon signe.` },
    ],
  },
  // ───────────────────────── 06
  '06': {
    retiens: {
      points: [
        `Une <b>proposition</b> est un groupe de mots organisé autour d'un <b>verbe conjugué</b>.`,
        `Une phrase <b>simple</b> contient <b>un seul</b> verbe conjugué : <i>Le chat dort.</i>`,
        `Une phrase <b>complexe</b> contient <b>plusieurs</b> verbes conjugués, donc plusieurs propositions : <i>Le chat dort et il rêve.</i>`,
        `Les propositions peuvent être séparées par une virgule, ou reliées par un mot : mais, et, ou, car, puis, parce que, quand, si, que, qui…`,
      ],
      idea: `<b>1.</b> Je repère les verbes conjugués → <b>2.</b> je les compte → <b>3.</b> je vérifie la structure.`,
      traps: [
        `Les verbes à l'infinitif (manger, finir…) et les participes ne comptent pas : <i>Il décide d'aller consulter le sage</i> → un seul verbe conjugué.`,
        `Une phrase complexe peut contenir plusieurs verbes même s'ils ne sont pas côte à côte.`,
        `Un temps composé (il a mangé) compte pour <b>un</b> verbe conjugué.`,
      ],
      viz: [{ t: 'phrase', html: 'Le chat <span class="vbox">dort</span>.', caption: '1 verbe conjugué → phrase simple' }, { t: 'phrase', html: 'Il <span class="vbox">pleut</span>, <b>mais</b> nous <span class="vbox">sortons</span>.', caption: '2 verbes conjugués → phrase complexe' }],
    },
    procedure: [
      { title: 'Je repère les verbes conjugués', text: `Je souligne tous les verbes conjugués de la phrase. Pour les trouver, je change le temps : le mot qui change est un verbe conjugué.<br><i>Les enfants <u>jouent</u> dans le jardin.</i>` },
      { title: 'Je compte les verbes conjugués', text: `S'il y a un seul verbe conjugué → la phrase est <b>simple</b> (S). S'il y en a plusieurs → la phrase est <b>complexe</b> (C).<br><i>Le chat dort. → S · Le chat dort et il rêve. → C</i>` },
      { title: 'Je vérifie la structure', text: `Dans une phrase complexe, les propositions peuvent être séparées par une virgule ou reliées par : mais, et, ou, car, parce que, quand, si, que, qui…<br><i>Il pleut, <b>mais</b> nous sortons. → C · <b>Quand</b> il arrivera, nous partirons. → C</i>` },
      { title: 'Je relis', text: `☑ J'ai trouvé tous les verbes conjugués (pas les infinitifs). ☑ Une proposition = un verbe conjugué. ☑ Simple ou complexe.` },
    ],
  },
  // ───────────────────────── 08
  '08': {
    retiens: {
      points: [
        `Une phrase <b>interrogative</b> pose une question et se termine par un <b>point d'interrogation (?)</b>.`,
        `Pour une question fermée (réponse oui / non), il y a trois façons : <b>l'intonation</b> (<i>Tu aimes le chocolat ?</i>), <b>est-ce que</b> (<i>Est-ce que tu aimes le chocolat ?</i>), <b>l'inversion du sujet</b> (<i>Aimes-tu le chocolat ?</i>).`,
        `Pour demander une information, j'utilise un <b>mot interrogatif</b> : où, quand, comment, pourquoi, qui, que, combien… <i>Où habites-tu ?</i>`,
        `Avec l'inversion, le sujet est relié au verbe par un <b>trait d'union</b>. Si le sujet est un nom, on le reprend par un pronom : <i>Les musiciens accordent-ils leurs instruments ?</i>`,
      ],
      idea: `<b>1.</b> Je choisis le type de question → <b>2.</b> je transforme (mot interrogatif, est-ce que, inversion) → <b>3.</b> je ponctue avec « ? ».`,
      traps: [
        `Entre deux voyelles, j'ajoute <b>-t-</b> : <i>Aime-t-il ? Va-t-elle ? A-t-on ?</i> Mais : <i>Prend-il ?</i>`,
        `Avec « est-ce que », je n'inverse pas le sujet : <i>Est-ce qu'elle part demain ?</i> (et non « Est-ce qu'elle part-elle ? »).`,
        `Devant une voyelle, « est-ce que » devient « est-ce qu' ».`,
      ],
      viz: [],
    },
    procedure: [
      { title: 'Je choisis le type de question', text: `Je me demande ce que je veux savoir : une information → où ? quand ? qui ? quoi ? comment ? ; oui ou non → intonation, est-ce que… ? ou inversion du sujet.<br><i>Où habites-tu ? (je cherche un lieu) · Viens-tu demain ? (oui ou non)</i>` },
      { title: 'Je transforme la phrase', text: `Je place le mot interrogatif au début de la phrase, OU j'utilise « est-ce que » et je laisse l'ordre normal, OU j'inverse le sujet.<br><i>Tu aimes le chocolat. → Aimes-tu le chocolat ? → Est-ce que tu aimes le chocolat ?<br>Elle part demain. → Quand part-elle ? → Est-ce qu'elle part demain ?</i>` },
      { title: 'J\'écris avec la bonne ponctuation', text: `Je termine toujours une phrase interrogative par un point d'interrogation (?).<br><i>Aimes-tu le chocolat ? ✓ Quand part-elle ? ✓</i>` },
      { title: 'Je vérifie', text: `☑ Le trait d'union (et -t- entre deux voyelles) pour l'inversion. ☑ Pas d'inversion avec « est-ce que ». ☑ Le point d'interrogation.` },
    ],
  },

  // ───────────────────────── 02
  '02': {
    retiens: {
      points: [
        `La phrase <b>impérative</b> sert à donner un <b>ordre</b>, un <b>conseil</b> ou une <b>interdiction</b> : <i>Ferme la porte !</i>`,
        `Le verbe est à l'<b>impératif</b> : il n'a <b>pas de sujet</b> et n'existe qu'à 3 personnes : tu, nous, vous.`,
        `On le forme comme le présent, sans le sujet : tu ranges → <b>range</b> ; nous rangeons → <b>rangeons</b> ; vous rangez → <b>rangez</b>.`,
        `La phrase se termine par un <b>point</b> ou un <b>point d'exclamation</b>.`,
      ],
      idea: `<b>1.</b> Je choisis l'ordre à donner → <b>2.</b> j'écris le verbe à l'impératif (sans sujet) → <b>3.</b> je finis par le bon signe.`,
      traps: [
        `Avec « tu », les verbes en <b>-er</b> perdent leur <b>-s</b> : tu ranges → <b>Range !</b> (de même : tu vas → <b>Va !</b>).`,
        `Les autres verbes gardent le -s : tu prends → <b>Prends !</b> ; tu finis → <b>Finis !</b> (sauf ouvrir, offrir, cueillir… : <b>Ouvre !</b>). Devant « y » et « en », on garde ou on ajoute le -s : <b>Vas-y !</b> <b>Manges-en !</b>`,
        `Être, avoir, savoir sont irréguliers : <b>sois, soyons, soyez</b> ; <b>aie, ayons, ayez</b> ; <b>sache, sachons, sachez</b>.`,
        `Avec un pronom : <i>Lève-toi ! Garde-la. Prenez-les.</i> (trait d'union).`,
      ],
      viz: [imper('ranger'), imper('prendre'), imper('être')],
    },
    procedure: [
      { title: 'Je choisis l\'ordre à donner', text: `Je pense à ce que je veux demander, conseiller ou interdire. Je choisis un verbe d'action.<br><i>Tu ranges ta chambre.</i> → je veux en faire un ordre.` },
      { title: 'J\'écris le verbe à l\'impératif', text: `J'utilise la 2e personne (tu, vous) ou la 1re personne du pluriel (nous). <b>Je n'écris pas le sujet.</b><br>Tu fermes la porte. → <b>Ferme</b> la porte ! · Nous rangeons nos affaires. → <b>Rangeons</b> nos affaires !`, viz: [imper('fermer'), imper('finir')] },
      { title: 'Je finis par le bon signe', text: `Je termine par un point (.) ou un point d'exclamation (!) selon la force de l'ordre.<br><i>Ferme la porte. · Range ta chambre !</i>` },
      { title: 'Je vérifie', text: `☑ Pas de sujet. ☑ La bonne personne (tu, nous ou vous). ☑ Pas de -s avec « tu » pour les verbes en -er. ☑ Le point ou le point d'exclamation.` },
    ],
  },
  // ───────────────────────── 09
  '09': {
    retiens: {
      points: [
        `L'<b>imparfait</b> exprime une action passée qui <b>dure</b>, qui se <b>répète</b> (une habitude) ou qui décrit le <b>décor</b> : <i>Tous les jours, je jouais dehors.</i>`,
        `Le <b>passé composé</b> exprime une action passée <b>courte</b>, <b>ponctuelle</b>, <b>terminée</b> : <i>Hier, j'ai joué au ballon.</i>`,
        `Imparfait : radical de « nous » au présent + <b>-ais, -ais, -ait, -ions, -iez, -aient</b>.`,
        `Passé composé : auxiliaire <b>avoir</b> ou <b>être</b> au présent + <b>participe passé</b>. Avec être, le participe s'accorde avec le sujet : <i>elles sont parties</i>.`,
      ],
      idea: `Pour choisir, je pense au <b>moment de l'action</b> : histoire qui dure → imparfait ; fait qui se passe et qui est terminé → passé composé.`,
      traps: [
        `Les mots « soudain, tout à coup, un jour » annoncent souvent un <b>passé composé</b> ; « chaque jour, souvent, depuis » un <b>imparfait</b>.`,
        `Aller, venir, arriver, partir, tomber, rester, naître, mourir… et les verbes pronominaux se conjuguent avec <b>être</b> : <i>il est monté, elle s'est levée</i>.`,
        `Après l'auxiliaire, j'écris le participe passé (-é), pas l'infinitif (-er) : <i>il a mangé</i>.`,
        `Nous jou<b>i</b>ons, vous jou<b>i</b>ez : on entend peu le i, mais il est là.`,
      ],
      viz: [tense('jouer', 'imp'), tense('jouer', 'pc'), tense('partir', 'pc', '3p', true)],
    },
    procedure: [
      { title: 'Je repère le moment de l\'action', text: `Imparfait : action qui dure, répétée, habituelle ou qui se passe en arrière-plan. Passé composé : action courte, ponctuelle, terminée.<br><i>Tous les jours, je jouais dehors. · Hier, j'ai joué au ballon.</i>` },
      { title: 'Je choisis le temps qui convient', text: `Je choisis l'imparfait ou le passé composé selon le moment de l'action.<br><i>Quand j'étais petit, je regardais souvent des dessins animés.</i> (habitude) · <i>Un jour, j'ai trouvé un trésor dans le jardin.</i> (action ponctuelle)` },
      { title: 'J\'écris la terminaison qui convient', text: `Imparfait : tu jouais, il jouait, nous jouions.<br>Passé composé : j'ai joué, tu as joué, il a joué, nous avons joué ; je suis parti(e), ils sont partis.`, viz: [tense('jouer', 'imp'), tense('jouer', 'pc')] },
      { title: 'Je vérifie', text: `☑ Le sujet et la personne. ☑ Le bon temps selon le moment de l'action. ☑ Au passé composé : le bon auxiliaire, le participe passé, l'accord avec être.` },
    ],
  },
  // ───────────────────────── 12
  '12': {
    retiens: {
      points: [
        `Beaucoup de verbes en -er se terminent par des sons proches : <i>manger, mangé, mangeait</i>. Il faut savoir lequel écrire.`,
        `<b>Infinitif -er</b> : après une préposition (à, de, pour, sans…) ou après un autre verbe : <i>Je vais manger.</i>`,
        `<b>Participe passé -é</b> : après l'auxiliaire avoir ou être : <i>J'ai mangé.</i> Il peut s'accorder : <i>elles sont arrivées</i>.`,
        `<b>Imparfait -ais, -ait, -aient</b> : le verbe est conjugué avec son sujet : <i>je chantais, elle chantait, ils chantaient</i>.`,
      ],
      idea: `Pour choisir, je remplace le verbe par un verbe du 3e groupe comme <b>mordre / mordu / mordait</b> (ou vendre / vendu / vendait) : j'entends alors la différence.`,
      traps: [
        `Je vais <b>mordre</b> → je vais manger (-er). J'ai <b>mordu</b> → j'ai mangé (-é).`,
        `À l'imparfait, je regarde le sujet : je / tu → -ais ; il / elle → -ait ; ils / elles → -aient.`,
        `Le participe passé employé avec être s'accorde : <i>Les fenêtres étaient fermées.</i>`,
      ],
      viz: [{ t: 'html', html: '<table class="ctab"><tbody><tr><td>infinitif</td><td>mang<span class="ter">er</span> → <i>mordre</i></td></tr><tr><td>participe passé</td><td>mang<span class="ter">é</span> → <i>mordu</i></td></tr><tr><td>imparfait</td><td>mange<span class="ter">ait</span> → <i>mordait</i></td></tr></tbody></table>' }],
    },
    procedure: [
      { title: 'Je cherche le temps du verbe', text: `Je regarde le mot qui se termine par le son [é] : est-ce un infinitif, un participe passé (temps composé) ou un verbe conjugué à l'imparfait ?` },
      { title: 'Si j\'hésite entre -é et -er', text: `Je remplace le verbe par un verbe comme <b>mordre</b> :<br>si je peux dire <b>mordre</b> → j'écris <b>-er</b> ; si je peux dire <b>mordu</b> → j'écris <b>-é</b>.<br><i>Je vais manger → Je vais mordre ✓ · J'ai mangé → J'ai mordu ✓</i>` },
      { title: 'Si le verbe est à l\'imparfait', text: `Je regarde son sujet : je → -ais ; tu → -ais ; il / elle → -ait ; nous → -ions ; vous → -iez ; ils / elles → -aient.<br><i>Je chantais. Elle chantait. Ils chantaient.</i>`, viz: [tense('chanter', 'imp')] },
      { title: 'Je vérifie', text: `Je relis la phrase en remplaçant par « mordre / mordu / mordait » : la phrase doit rester correcte.` },
    ],
  },
  // ───────────────────────── 14
  '14': {
    retiens: {
      points: [
        `Dans un récit au passé, l'<b>imparfait</b> décrit le décor ou une action qui dure ou se répète : <i>Tous les jours, je faisais du vélo.</i>`,
        `Le <b>passé simple</b> raconte une action courte, ponctuelle, qui fait avancer l'histoire : <i>Soudain, il sauta sur son cheval.</i>`,
        `Imparfait : <b>-ais, -ais, -ait, -ions, -iez, -aient</b>.`,
        `Passé simple : verbes en -er : <b>-ai, -as, -a, -âmes, -âtes, -èrent</b> ; autres verbes : <b>-is, -it, -irent</b> ou <b>-us, -ut, -urent</b> (il prit, il fut) ; venir et tenir : <b>-ins, -int, -inrent</b> (il vint).`,
      ],
      idea: `Imparfait = <b>décor</b> (avant, pendant) ; passé simple = <b>action éclair</b> qui change tout.`,
      traps: [
        `Au passé simple, les verbes en -er font <b>il chanta</b> (pas « il chantit ») et <b>ils chantèrent</b>.`,
        `Il finit, il prit, il dit : au passé simple, la 3e personne du singulier se termine souvent par <b>-it</b> ou <b>-ut</b>.`,
        `Certains verbes changent beaucoup : être → il <b>fut</b> ; avoir → il <b>eut</b> ; venir → il <b>vint</b> ; faire → il <b>fit</b> ; voir → il <b>vit</b>.`,
      ],
      viz: [tense('chanter', 'ps'), tense('finir', 'ps'), tense('prendre', 'ps')],
    },
    procedure: [
      { title: 'Je repère le type d\'action', text: `Imparfait : action qui dure, habituelle ou en arrière-plan. Passé simple : action courte, ponctuelle, qui fait avancer l'histoire.<br><i>Tous les jours, je faisais du vélo (habitude). Soudain, il sauta sur son cheval (action brève).</i>` },
      { title: 'Je choisis le temps qui convient', text: `Si l'action dure → imparfait. Si l'action est brève → passé simple.<br><i>Quand j'étais petit, je regardais souvent les étoiles. Un soir, il entendit un bruit étrange.</i>` },
      { title: 'J\'écris la terminaison qui convient', text: `Imparfait : je -ais, tu -ais, il -ait, nous -ions, vous -iez, ils -aient.<br>Passé simple : je -ai, tu -as, il -a, nous -âmes, vous -âtes, ils -èrent (verbes en -er) ; il -it, ils -irent ou il -ut, ils -urent (autres verbes).`, viz: [tense('chanter', 'ps'), tense('venir', 'ps')] },
      { title: 'Je vérifie', text: `☑ Le sujet et la personne. ☑ Le temps choisi selon le type d'action. ☑ La terminaison et le radical (il prit, il vint, il fut…).` },
    ],
  },
  // ───────────────────────── 16
  '16': {
    retiens: {
      points: [
        `Le <b>futur</b> exprime une action qui se déroulera plus tard : <i>Demain, il chantera.</i>`,
        `Les terminaisons sont les mêmes pour tous les verbes : <b>-ai, -as, -a, -ons, -ez, -ont</b>.`,
        `Je les ajoute à l'<b>infinitif</b> : chanter → je chanter<b>ai</b> ; finir → je finir<b>ai</b> ; prendre → je prendr<b>ai</b> (sans le e).`,
        `Certains verbes ont un radical spécial : être → <b>ser</b> ; avoir → <b>aur</b> ; aller → <b>ir</b> ; faire → <b>fer</b> ; venir → <b>viendr</b> ; voir → <b>verr</b> ; pouvoir → <b>pourr</b>.`,
      ],
      idea: `<b>1.</b> Je cherche l'infinitif → <b>2.</b> je repère le sujet → <b>3.</b> j'écris la terminaison : on entend toujours le <b>r</b> du futur.`,
      traps: [
        `Je jouer<b>ai</b> (futur) ≠ je jouer<b>ais</b> (conditionnel).`,
        `Les verbes en -er gardent leur e : <i>il jouera, il oubliera, il créera</i>.`,
        `Certains verbes en -er changent comme au présent : <i>il lèvera, il appellera, il nettoiera</i>.`,
      ],
      viz: [tense('jouer', 'fut'), tense('finir', 'fut'), tense('aller', 'fut')],
    },
    procedure: [
      { title: 'Je cherche l\'infinitif du verbe', text: `Je trouve l'infinitif en disant « il faut… » : <i>il faut chanter, il faut aller</i>.<br><i>Demain, il chantera → chanter · Nous irons au cinéma → aller</i>` },
      { title: 'Je repère le sujet', text: `Je cherche qui fera l'action. Je l'encadre : je, tu, il/elle, nous, vous, ils/elles.<br><i><span class="suj">Les enfants</span> joueront dehors (ils). <span class="suj">Tu</span> liras un livre passionnant.</i>` },
      { title: 'J\'écris la terminaison qui convient', text: `Je conjugue le verbe au futur selon le sujet : -ai, -as, -a, -ons, -ez, -ont.<br><i>jouer : je jouerai, tu joueras, il jouera, nous jouerons, vous jouerez, ils joueront</i>`, viz: [tense('jouer', 'fut'), tense('finir', 'fut')] },
      { title: 'Je vérifie', text: `☑ J'entends le « r » du futur. ☑ La terminaison va avec le sujet. ☑ Le radical est le bon (je serai, j'aurai, j'irai, je ferai…).` },
    ],
  },
  // ───────────────────────── 19
  '19': {
    retiens: {
      points: [
        `Le <b>plus-que-parfait</b> exprime une action passée qui s'est produite <b>avant</b> une autre action passée : <i>J'avais fini mes devoirs quand mes amis sont arrivés.</i>`,
        `Le <b>passé composé</b> exprime une action passée et terminée au moment où l'on parle : <i>J'ai regardé le film hier soir.</i>`,
        `Ce sont deux temps <b>composés</b> : auxiliaire + participe passé. Passé composé : auxiliaire au <b>présent</b> (j'ai, je suis). Plus-que-parfait : auxiliaire à l'<b>imparfait</b> (j'avais, j'étais).`,
        `Avec l'auxiliaire <b>être</b>, le participe passé s'accorde avec le sujet : <i>ils étaient partis, elle est arrivée</i>.`,
      ],
      idea: `Plus-que-parfait = action <b>plus ancienne</b> ; passé composé = action terminée au moment où l'on en parle.`,
      traps: [
        `J'<b>avais</b> fini (plus-que-parfait) ≠ j'<b>ai</b> fini (passé composé) : seul l'auxiliaire change.`,
        `Aller, venir, partir, arriver, rester, tomber, rentrer… et les verbes pronominaux prennent <b>être</b>.`,
        `Avec avoir, le participe passé ne s'accorde pas avec le sujet : <i>elles ont joué</i>.`,
      ],
      viz: [tense('finir', 'pqp'), tense('finir', 'pc'), tense('partir', 'pqp', '3p')],
    },
    procedure: [
      { title: 'Je repère le moment de l\'action', text: `Plus-que-parfait : action passée <b>avant</b> une autre action passée. Passé composé : action passée et terminée.<br><i>J'avais fini mes devoirs quand mes amis sont arrivés. · J'ai regardé le film hier soir.</i>` },
      { title: 'Je choisis le temps qui convient', text: `Action antérieure → plus-que-parfait. Action terminée → passé composé.<br><i>Quand nous sommes arrivés, le film avait commencé (action antérieure). Il est parti ce matin (action terminée).</i>` },
      { title: 'J\'écris la terminaison qui convient', text: `Plus-que-parfait : j'avais, tu avais, il avait, nous avions, vous aviez, ils avaient + participe passé.<br>Passé composé : j'ai, tu as, il a, nous avons, vous avez, ils ont + participe passé.`, viz: [tense('jouer', 'pqp'), tense('jouer', 'pc')] },
      { title: 'Je vérifie', text: `☑ Le bon auxiliaire (être ou avoir). ☑ Le bon temps de l'auxiliaire (présent ou imparfait). ☑ Le participe passé et son accord avec être.` },
    ],
  },
  // ───────────────────────── 01
  '01': {
    retiens: {
      points: [
        `Le <b>présent</b> exprime ce qui se passe maintenant, une habitude ou une vérité : <i>Chaque matin, le coq chante.</i>`,
        `Le verbe s'accorde avec son <b>sujet</b> : je cherche qui fait l'action, puis je le remplace par un pronom (je, tu, il / elle / on, nous, vous, ils / elles).`,
        `<b>1er groupe</b> (verbes en -er, sauf aller) : ${T('-e, -es, -e, -ons, -ez, -ent')}. <i>il ${R('gard')}${T('e')}, ils ${R('gard')}${T('ent')}</i>.`,
        `<b>2e groupe</b> (verbes en -ir qui font « nous -issons ») : ${T('-is, -is, -it, -issons, -issez, -issent')}. <i>nous ${R('fin')}${T('issons')}</i>.`,
        `<b>3e groupe</b> (tous les autres : être, avoir, aller, faire, prendre, venir…) : le radical peut changer, les formes sont à <b>apprendre par cœur</b>.`,
      ],
      idea: `Je procède toujours dans le même ordre : <b>1.</b> le sujet et son pronom → <b>2.</b> le groupe et le radical → <b>3.</b> la bonne forme → <b>4.</b> je conjugue et je vérifie.`,
      traps: [
        `Le sujet peut être <b>loin</b> du verbe : <i>Lu, le fils aîné de Li, se met en marche.</i>`,
        `Le sujet peut être placé <b>après</b> le verbe : <i>À Tanggu se dresse un mûrier.</i>`,
        `Un petit mot devant le verbe n'est pas toujours le sujet : dans <i>Ruper les remercie</i>, « les » est un <b>pronom écran</b> : le sujet est Ruper → il remercie.`,
        `Plusieurs sujets ensemble = un pluriel : <i>Son père, sa mère, les voisins accourent.</i>`,
        `Certains verbes en -er changent un peu : <i>il lève, nous commençons, nous mangeons, elle nettoie, il appelle.</i>`,
      ],
      viz: [conj('garder', '3s'), conj('finir', '1p'), conj('prendre', '3p')],
    },
    procedure: [
      { title: 'Je trouve le sujet et le pronom', text: `Pour chaque verbe, je cherche <b>qui fait l'action</b> ou de qui l'on parle. Je remplace le sujet par un pronom :<br>Léa → <span class="pro">elle</span> · ses camarades → <span class="pro">ils</span> · Léa et moi → <span class="pro">nous</span> · Léa et toi → <span class="pro">vous</span>.<br><i><span class="suj">Ses camarades</span> l'attendent.</i> Le sujet est « ses camarades » : <b>ils</b> attendent. Le pronom « l' » est complément, pas sujet.` },
      { title: 'Je repère le groupe et le radical', text: `Je retrouve l'<b>infinitif</b> et le modèle de conjugaison :<br>• ${R('prépar')}<b>er</b> : 1er groupe, en -er (sauf aller) ;<br>• ${R('fin')}<b>ir</b> : 2e groupe, en -ir et « nous finissons » ;<br>• aller, attendre, prendre… : 3e groupe.<br>Radical en bleu, terminaison en rouge : ${R('prépar')} + ${T('e')} → ${R('prépar')}${T('e')} ; ${R('finiss')} + ${T('ons')} → ${R('finiss')}${T('ons')}.<br>Le radical peut changer : je ${R('fin')}${T('is')}, nous ${R('finiss')}${T('ons')} ; je ${R('vien')}${T('s')}, nous ${R('ven')}${T('ons')}.` },
      { title: 'Je choisis la bonne forme', text: `Je connais les <b>terminaisons</b> et les verbes irréguliers par cœur :<br>1er groupe : -e, -es, -e, -ons, -ez, -ent · 2e groupe : -is, -is, -it, -issons, -issez, -issent.<br>Être : suis, es, est, sommes, êtes, sont · Avoir : ai, as, a, avons, avez, ont.<br>3e groupe : plusieurs modèles à apprendre (partir : pars, pars, part, partons, partez, partent ; aller : vais, vas, va, allons, allez, vont).`, viz: [conj('préparer', '3s'), conj('être', '3s'), conj('avoir', '3s')] },
      { title: 'Je conjugue et je vérifie', text: `<i>Chaque matin, Léa ${R('prépar')}${T('e')} son cartable et ${R('termin')}${T('e')} rapidement son petit déjeuner. Puis elle ${T('va')} à l'école où ses camarades l'${R('attend')}${T('ent')} déjà.</i><br>☑ J'ai trouvé le sujet de chaque verbe. ☑ J'ai choisi le bon pronom et le présent. ☑ J'ai vérifié le radical et la terminaison.<br><b>Un sujet peut commander plusieurs verbes :</b> Léa prépare et termine.` },
    ],
  },
};

export const NOTIONS = PROG.map(([id, title, short]) => ({ id, n: Number(id), title, short, ready: !!CONTENT[id], ...CONTENT[id] }));
export const READY = NOTIONS.filter((n) => n.ready);
export const byId = Object.fromEntries(NOTIONS.map((n) => [n.id, n]));
