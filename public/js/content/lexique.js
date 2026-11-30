// Banques de mots (rédigées par Claude, à valider) pour les notions 04, 11 et 15.
// Chaque entrée est vérifiée par les tests (formes distinctes, pièges jamais égaux à la réponse).

/** 04 — masculin → féminin. [masculin, féminin, classe ('N' nom | 'A' adjectif), niveau 1-3] */
export const GENRE = [
  // + e
  ['ami', 'amie', 'N', 1], ['cousin', 'cousine', 'N', 1], ['voisin', 'voisine', 'N', 1], ['marchand', 'marchande', 'N', 1], ['client', 'cliente', 'N', 1],
  ['avocat', 'avocate', 'N', 1], ['candidat', 'candidate', 'N', 1], ['écrivain', 'écrivaine', 'N', 2], ['habitant', 'habitante', 'N', 1], ['étudiant', 'étudiante', 'N', 1],
  ['grand', 'grande', 'A', 1], ['petit', 'petite', 'A', 1], ['joli', 'jolie', 'A', 1], ['blessé', 'blessée', 'A', 1], ['passionné', 'passionnée', 'A', 1],
  ['expérimenté', 'expérimentée', 'A', 1], ['déterminé', 'déterminée', 'A', 1], ['espagnol', 'espagnole', 'A', 1], ['allemand', 'allemande', 'A', 1], ['anglais', 'anglaise', 'A', 1],
  ['français', 'française', 'A', 1], ['japonais', 'japonaise', 'A', 1], ['brillant', 'brillante', 'A', 1], ['patient', 'patiente', 'A', 1], ['élégant', 'élégante', 'A', 1],
  // e → e (mot épicène)
  ['élève', 'élève', 'N', 1], ['vétérinaire', 'vétérinaire', 'N', 2], ['scientifique', 'scientifique', 'N', 2], ['astronome', 'astronome', 'N', 2], ['alpiniste', 'alpiniste', 'N', 2], ['artiste', 'artiste', 'N', 2], ['journaliste', 'journaliste', 'N', 2],
  ['jeune', 'jeune', 'A', 1], ['célèbre', 'célèbre', 'A', 1], ['habile', 'habile', 'A', 1], ['suisse', 'suisse', 'A', 2], ['britannique', 'britannique', 'A', 2], ['malade', 'malade', 'A', 1], ['magnifique', 'magnifique', 'A', 1],
  // -er → -ère
  ['boulanger', 'boulangère', 'N', 2], ['infirmier', 'infirmière', 'N', 2], ['pâtissier', 'pâtissière', 'N', 2], ['jardinier', 'jardinière', 'N', 2], ['fermier', 'fermière', 'N', 2], ['berger', 'bergère', 'N', 2], ['écolier', 'écolière', 'N', 2], ['cuisinier', 'cuisinière', 'N', 2],
  ['premier', 'première', 'A', 2], ['dernier', 'dernière', 'A', 2], ['fier', 'fière', 'A', 2], ['léger', 'légère', 'A', 2], ['étranger', 'étrangère', 'A', 2],
  // -eur → -euse
  ['danseur', 'danseuse', 'N', 2], ['chercheur', 'chercheuse', 'N', 2], ['chanteur', 'chanteuse', 'N', 2], ['vendeur', 'vendeuse', 'N', 2], ['coiffeur', 'coiffeuse', 'N', 2], ['nageur', 'nageuse', 'N', 2], ['voyageur', 'voyageuse', 'N', 2], ['menteur', 'menteuse', 'A', 2], ['rêveur', 'rêveuse', 'A', 2], ['travailleur', 'travailleuse', 'A', 2],
  // -teur → -trice
  ['explorateur', 'exploratrice', 'N', 3], ['illustrateur', 'illustratrice', 'N', 3], ['acteur', 'actrice', 'N', 3], ['directeur', 'directrice', 'N', 3], ['spectateur', 'spectatrice', 'N', 3], ['inventeur', 'inventrice', 'N', 3], ['sculpteur', 'sculptrice', 'N', 3], ['conducteur', 'conductrice', 'N', 3], ['créateur', 'créatrice', 'N', 3], ['lecteur', 'lectrice', 'N', 3],
  // -ien → -ienne, -on → -onne, -el → -elle, -en → -enne
  ['musicien', 'musicienne', 'N', 2], ['mécanicien', 'mécanicienne', 'N', 2], ['comédien', 'comédienne', 'N', 2], ['magicien', 'magicienne', 'N', 2], ['gardien', 'gardienne', 'N', 2], ['chien', 'chienne', 'N', 2],
  ['italien', 'italienne', 'A', 2], ['canadien', 'canadienne', 'A', 2], ['norvégien', 'norvégienne', 'A', 2], ['australien', 'australienne', 'A', 2], ['ancien', 'ancienne', 'A', 2],
  ['lion', 'lionne', 'N', 2], ['espion', 'espionne', 'N', 2], ['champion', 'championne', 'N', 2], ['patron', 'patronne', 'N', 2], ['bon', 'bonne', 'A', 2], ['mignon', 'mignonne', 'A', 2],
  ['naturel', 'naturelle', 'A', 2], ['cruel', 'cruelle', 'A', 2], ['exceptionnel', 'exceptionnelle', 'A', 2], ['européen', 'européenne', 'A', 2], ['lycéen', 'lycéenne', 'N', 2],
  // -f → -ve, -x → -se
  ['sportif', 'sportive', 'N', 2], ['attentif', 'attentive', 'A', 2], ['vif', 'vive', 'A', 2], ['neuf', 'neuve', 'A', 2], ['actif', 'active', 'A', 2], ['craintif', 'craintive', 'A', 2], ['veuf', 'veuve', 'N', 2],
  ['courageux', 'courageuse', 'A', 2], ['talentueux', 'talentueuse', 'A', 2], ['généreux', 'généreuse', 'A', 2], ['délicieux', 'délicieuse', 'A', 2], ['heureux', 'heureuse', 'A', 2], ['curieux', 'curieuse', 'A', 2], ['peureux', 'peureuse', 'A', 2], ['jaloux', 'jalouse', 'A', 2], ['époux', 'épouse', 'N', 2],
  // -et → -ète / -ette
  ['inquiet', 'inquiète', 'A', 3], ['discret', 'discrète', 'A', 3], ['complet', 'complète', 'A', 3], ['secret', 'secrète', 'A', 3], ['muet', 'muette', 'A', 3], ['coquet', 'coquette', 'A', 3], ['cadet', 'cadette', 'N', 3],
  // formes particulières
  ['nouveau', 'nouvelle', 'A', 3], ['beau', 'belle', 'A', 3], ['vieux', 'vieille', 'A', 3], ['fou', 'folle', 'A', 3], ['doux', 'douce', 'A', 3], ['roux', 'rousse', 'A', 3], ['faux', 'fausse', 'A', 3],
  ['blanc', 'blanche', 'A', 3], ['franc', 'franche', 'A', 3], ['frais', 'fraîche', 'A', 3], ['sec', 'sèche', 'A', 3], ['grec', 'grecque', 'A', 3], ['public', 'publique', 'A', 3], ['long', 'longue', 'A', 3], ['gentil', 'gentille', 'A', 3], ['favori', 'favorite', 'A', 3],
  ['prince', 'princesse', 'N', 3], ['maître', 'maîtresse', 'N', 3], ['tigre', 'tigresse', 'N', 3], ['hôte', 'hôtesse', 'N', 3], ['comte', 'comtesse', 'N', 3], ['héros', 'héroïne', 'N', 3], ['loup', 'louve', 'N', 3], ['paysan', 'paysanne', 'N', 3],
  // mots différents
  ['homme', 'femme', 'N', 1], ['père', 'mère', 'N', 1], ['frère', 'sœur', 'N', 1], ['oncle', 'tante', 'N', 1], ['garçon', 'fille', 'N', 1], ['roi', 'reine', 'N', 1], ['coq', 'poule', 'N', 2], ['neveu', 'nièce', 'N', 2], ['parrain', 'marraine', 'N', 2], ['cheval', 'jument', 'N', 3], ['taureau', 'vache', 'N', 3], ['bélier', 'brebis', 'N', 3], ['empereur', 'impératrice', 'N', 3],
];

/** 15 — adjectif → adverbe en -ment. [adjectif (masc.), adverbe, niveau] */
export const ADVERBES = [
  ['rapide', 'rapidement', 1], ['facile', 'facilement', 1], ['calme', 'calmement', 1], ['habile', 'habilement', 1], ['tranquille', 'tranquillement', 1], ['sage', 'sagement', 1], ['paisible', 'paisiblement', 1], ['simple', 'simplement', 1], ['remarquable', 'remarquablement', 1], ['incroyable', 'incroyablement', 1], ['extrême', 'extrêmement', 1], ['systématique', 'systématiquement', 1],
  ['vrai', 'vraiment', 1], ['poli', 'poliment', 1], ['joli', 'joliment', 1], ['absolu', 'absolument', 1], ['passionné', 'passionnément', 2], ['aisé', 'aisément', 2],
  ['lent', 'lentement', 2], ['doux', 'doucement', 2], ['heureux', 'heureusement', 2], ['soigneux', 'soigneusement', 2], ['attentif', 'attentivement', 2], ['régulier', 'régulièrement', 2], ['particulier', 'particulièrement', 2], ['courageux', 'courageusement', 2],
  ['minutieux', 'minutieusement', 2], ['consciencieux', 'consciencieusement', 2], ['délicat', 'délicatement', 2], ['exceptionnel', 'exceptionnellement', 2], ['long', 'longuement', 2], ['triste', 'tristement', 1], ['parfait', 'parfaitement', 2], ['exact', 'exactement', 2], ['sérieux', 'sérieusement', 2],
  ['joyeux', 'joyeusement', 2], ['vif', 'vivement', 2], ['actif', 'activement', 2], ['fier', 'fièrement', 2], ['complet', 'complètement', 2], ['franc', 'franchement', 2], ['sec', 'sèchement', 3], ['fou', 'follement', 3], ['nouveau', 'nouvellement', 3], ['gentil', 'gentiment', 3],
  ['prudent', 'prudemment', 3], ['patient', 'patiemment', 3], ['évident', 'évidemment', 3], ['fréquent', 'fréquemment', 3], ['récent', 'récemment', 3], ['violent', 'violemment', 3], ['différent', 'différemment', 3],
  ['brillant', 'brillamment', 3], ['abondant', 'abondamment', 3], ['bruyant', 'bruyamment', 3], ['constant', 'constamment', 3], ['élégant', 'élégamment', 3], ['puissant', 'puissamment', 3], ['savant', 'savamment', 3], ['étonnant', 'étonnamment', 3],
  ['précis', 'précisément', 3], ['énorme', 'énormément', 3], ['profond', 'profondément', 3],
];

/**
 * 11 — groupes nominaux du cahier (110 à 119) et des mémos : adjectif ou complément du nom.
 * [nom, expansion, 'ADJ' | 'CDN', transformations acceptées (null : pas de transformation simple), n° d'exercice du cahier]
 */
export const GN11 = [
  ['une forêt', 'montagneuse', 'ADJ', ['de montagne'], 110], ['un gâteau', 'au chocolat', 'CDN', ['chocolaté'], 110], ['un spectacle', 'musical', 'ADJ', ['de musique'], 110], ['une veste', 'de pluie', 'CDN', null, 110],
  ['une région', 'côtière', 'ADJ', ['de la côte', 'de côte'], 111], ['un jus', 'de fruits', 'CDN', ['fruité'], 111], ['une ambiance', 'chaleureuse', 'ADJ', null, 111], ['un sac', 'de randonnée', 'CDN', null, 111],
  ['un paysage', 'désertique', 'ADJ', ['du désert', 'de désert'], 112], ['une soupe', 'de légumes', 'CDN', null, 112], ['une lumière', 'artificielle', 'ADJ', null, 112], ['une salle', 'de spectacle', 'CDN', null, 112],
  ['une faune', 'marine', 'ADJ', ['de la mer', 'des mers'], 113], ['un couteau', 'de cuisine', 'CDN', null, 113], ['une journée', 'pluvieuse', 'ADJ', ['de pluie'], 113], ['une bague', 'en argent', 'CDN', null, 113],
  ['une ville', 'industrielle', 'ADJ', null, 114], ['une tarte', 'aux pommes', 'CDN', null, 114], ['une décision', 'courageuse', 'ADJ', ['de courage', 'pleine de courage'], 114], ['un vêtement', 'de montagne', 'CDN', null, 114],
  ['une rivière', 'souterraine', 'ADJ', null, 115], ['une tasse', 'de porcelaine', 'CDN', null, 115], ['une odeur', 'florale', 'ADJ', ['de fleurs', 'de fleur'], 115], ['une table', 'en bois', 'CDN', null, 115],
  ['une forêt', 'tropicale', 'ADJ', ['des tropiques'], 116], ['une bouteille', 'en verre', 'CDN', null, 116], ['une soirée', 'festive', 'ADJ', ['de fête'], 116], ['un pantalon', 'de sport', 'CDN', ['sportif'], 116],
  ['une vallée', 'rocheuse', 'ADJ', ['de rochers', 'de roches'], 117], ['une montre', 'de collection', 'CDN', null, 117], ['une visite', 'culturelle', 'ADJ', null, 117], ['un ballon', 'de football', 'CDN', null, 117],
  ['une plage', 'sableuse', 'ADJ', ['de sable'], 118], ['un abri', 'de jardin', 'CDN', null, 118], ['une réponse', 'orale', 'ADJ', null, 118], ['un magasin', 'de jouets', 'CDN', null, 118],
  ['une zone', 'résidentielle', 'ADJ', null, 119], ['une statue', 'de marbre', 'CDN', null, 119], ['une carte', 'routière', 'ADJ', ['des routes'], 119], ['une chaussure', 'de randonnée', 'CDN', null, 119],
  // mémo de la notion 11
  ['une maison', 'ancienne', 'ADJ', null, 0], ['le toit', 'de la maison', 'CDN', null, 0], ['une fille', 'courageuse', 'ADJ', ['de courage', 'pleine de courage'], 0], ['un livre', 'd’aventures', 'CDN', ['aventureux'], 0],
  // ajouts (à valider)
  ['une nuit', 'd’hiver', 'CDN', ['hivernale'], 0], ['un soleil', 'd’été', 'CDN', ['estival'], 0], ['un repas', 'de famille', 'CDN', ['familial'], 0], ['l’énergie', 'du soleil', 'CDN', ['solaire'], 0],
  ['un ciel', 'd’orage', 'CDN', ['orageux'], 0], ['une voix', 'd’ange', 'CDN', ['angélique'], 0], ['un regard', 'd’enfant', 'CDN', ['enfantin'], 0], ['un cri', 'de joie', 'CDN', ['joyeux'], 0],
  ['un jardin', 'fleuri', 'ADJ', ['de fleurs'], 0], ['un paysage', 'montagneux', 'ADJ', ['de montagne'], 0], ['l’air', 'marin', 'ADJ', ['de la mer'], 0], ['une promenade', 'nocturne', 'ADJ', ['de nuit'], 0],
  ['un cours', 'de musique', 'CDN', ['musical'], 0], ['une matinée', 'ensoleillée', 'ADJ', ['de soleil'], 0], ['un pull', 'en laine', 'CDN', null, 0], ['un temps', 'pluvieux', 'ADJ', ['de pluie'], 0],
];
