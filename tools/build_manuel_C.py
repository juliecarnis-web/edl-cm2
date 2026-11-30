# Cahier, groupe C (fonctions) : phrases du cahier annotées (groupes et fonctions). Phrases composées par Claude : à valider.
import json
def save(nid, titre, consigne, exs):
    phrases = []
    for n, ps in exs.items():
        for p in ps: phrases.append({"phrase": p, "exercice": n, "validé": False})
    d = {"id": f"cahier-{nid}", "titre": f"Cahier · {nid} · {titre}", "type": "manuel", "auteur": "", "oeuvre": "Dans mon cahier ! CM2 – Étude de la langue", "editeur": "", "annee": "", "serie": f"Notion {nid}", "consigne": consigne, "droits": "autorisé", "validé": False, "phrases": phrases}
    open(f"/home/claude/langue/corpus/manuel/m{nid}.json", "w").write(json.dumps(d, ensure_ascii=False, indent=2))

save("07", "L'attribut du sujet", "Lis chaque texte. Recopie en ajoutant les mots proposés. Souligne le verbe d'état et l'attribut du sujet.", {
 70: ["Après plusieurs mois d'entraînement, [Lina]Sf monte{monter|3s} sur la plus haute marche du podium.", "[Lina]Sf est{être|3s} [la nouvelle championne départementale]ATT.", "Depuis le début de l'expédition, [le ciel]S devient{devenir|3s} [de plus en plus sombre]ATT.", "[Le ciel]S devient{devenir|3s} [très menaçant]ATT."],
 71: ["Après plusieurs semaines de répétition, [l'orchestre]S reçoit{recevoir|3s} [une longue ovation]COD à la fin du concert.", "[L'orchestre]S paraît{paraître|3s} [parfaitement uni]ATT.", "Au fil de l'après-midi, [la rivière]Sf prend{prendre|3s} [une teinte brunâtre]COD après les fortes pluies.", "[La rivière]Sf devient{devenir|3s} [très boueuse]ATT."],
 72: ["Depuis son arrivée au refuge, [le jeune chien]S retrouve{retrouver|3s} progressivement [confiance]COD auprès des soigneurs.", "[Le jeune chien]S reste{rester|3s} [très méfiant avec les inconnus]ATT.", "Après plusieurs essais, [Hugo]S résout{résoudre|3s} enfin [le problème]COD sans aucune aide.", "[Hugo]S est{être|3s} [un élève persévérant]ATT."],
 73: ["Grâce à un entraînement régulier, [l'équipe]Sf remporte{remporter|3s} [toutes ses rencontres de la semaine]COD.", "[L'équipe]Sf demeure{demeurer|3s} [la meilleure du championnat]ATT.", "En quelques minutes, [le ciel]S se couvre{se couvrir|3s} d'épais nuages noirs.", "[Le temps]S semble{sembler|3s} [prêt à éclater]ATT."],
 74: ["[Les bénévoles]S terminent{terminer|3p} [la restauration de l'ancienne fontaine du village]COD.", "[La fontaine]Sf est{être|3s} [un véritable patrimoine local]ATT.", "À mesure que [la soirée]Sf avance{avancer|3s}, [l'ambiance]Sf change{changer|3s} dans la salle des fêtes.", "[L'atmosphère]Sf devient{devenir|3s} [beaucoup plus chaleureuse]ATT."],
 75: ["Depuis plusieurs années, [cette librairie]Sf accueille{accueillir|3s} [de nombreux passionnés de lecture]COD.", "[Cette librairie]Sf demeure{demeurer|3s} [un lieu incontournable]ATT.", "Après plusieurs heures de marche, [les randonneurs]S aperçoivent{apercevoir|3p} enfin [le refuge]COD.", "[Les marcheurs]S paraissent{paraître|3p} [très fatigués]ATT."],
 76: ["Grâce aux soins reçus pendant plusieurs semaines, [la jument]Sf retrouve{retrouver|3s} [toute son énergie]COD.", "[La jument]Sf est{être|3s} [en excellente santé]ATT.", "Au lever du soleil, [une légère brume]Sf recouvre{recouvrir|3s} encore [les prairies]COD.", "[Le paysage]S semble{sembler|3s} [presque irréel]ATT."],
 77: ["Après plusieurs mois d'observation, [les apiculteurs]S constatent{constater|3p} [une excellente récolte de miel]COD.", "[La saison]Sf est{être|3s} [particulièrement favorable]ATT.", "Depuis qu'[il]S s'entraîne{s'entraîner|3s} chaque semaine, [Yanis]S progresse{progresser|3s} rapidement en natation.", "[Yanis]S devient{devenir|3s} [un nageur très prometteur]ATT."],
 78: ["Pendant toute la représentation, [les spectateurs]S suivent{suivre|3p} [l'histoire]COD avec beaucoup d'attention.", "[Le spectacle]S paraît{paraître|3s} [captivant]ATT.", "Depuis la rénovation complète du bâtiment, [les habitants]S fréquentent{fréquenter|3p} davantage [la médiathèque]COD.", "[La médiathèque]Sf reste{rester|3s} [un lieu très apprécié]ATT."],
 79: ["À la fin de la journée, [les jardiniers]S admirent{admirer|3p} [le résultat de leur travail]COD.", "[Le parc]S est{être|3s} [magnifique]ATT au printemps.", "Après plusieurs explications, [les consignes]Sf deviennent{devenir|3p} enfin [faciles à comprendre]ATT pour toute la classe.", "[Les consignes]Sf semblent{sembler|3p} [parfaitement claires]ATT."],
})

save("10", "Groupe sujet et groupe verbal", "Remets les phrases dans l'ordre. Souligne le groupe sujet (GS) et le groupe verbal (GV).", {
 100: ["[Ils]S plantèrent{planter|3p|ps} ensuite le drapeau américain dans le sol lunaire.", "[Neil Armstrong]S posa{poser|3s|ps} le premier le pied sur la Lune.", "[Des millions de téléspectateurs]S suivirent{suivre|3p|ps} cet exploit historique en direct.", "Quelques minutes plus tard, [Buzz Aldrin]S le rejoignit{rejoindre|3s|ps}."],
 101: ["[Les habitants]S applaudirent{applaudir|3p|ps} cette démonstration extraordinaire.", "[Le ballon]S s'éleva{s'élever|3s|ps} lentement dans le ciel.", "[Les deux frères]S préparèrent{préparer|3p|ps} soigneusement leur immense ballon.", "[Les curieux]S se rassemblèrent{se rassembler|3p|ps} dès le matin sur la place."],
 102: ["Enfin, [toute l'équipe]Sf retrouva{retrouver|3s|ps} le point d'arrivée.", "[Les élèves]S étudièrent{étudier|3p|ps} attentivement leur carte.", "Quelques minutes plus tard, [ils]S repérèrent{repérer|3p|ps} la première balise.", "[Ils]S traversèrent{traverser|3p|ps} ensuite un petit bois."],
 103: ["Enfin, [le papillon]S déploya{déployer|3s|ps} lentement ses ailes.", "[Une chenille]Sf fabriqua{fabriquer|3s|ps} d'abord son cocon.", "[Plusieurs jours]S passèrent{passer|3p|ps}.", "Un matin, [le cocon]S s'ouvrit{s'ouvrir|3s|ps} délicatement."],
 104: ["Enfin, [le metteur en scène]S félicita{féliciter|3s|ps} toute la troupe.", "[Les comédiens]S répétèrent{répéter|3p|ps} plusieurs scènes.", "[Chacun]S apprit{apprendre|3s|ps} soigneusement son texte.", "Ensuite, [ils]S enfilèrent{enfiler|3p|ps} leurs costumes."],
 105: ["[Les sauveteurs]S transportèrent{transporter|3p|ps} ensuite le blessé jusqu'à l'ambulance.", "[Un promeneur]S donna{donner|3s|ps} rapidement l'alerte.", "Quelques minutes plus tard, [les secours]S arrivèrent{arriver|3p|ps} sur les lieux.", "[Les médecins]S examinèrent{examiner|3p|ps} immédiatement le randonneur."],
 106: ["Enfin, [toute la classe]Sf arrosa{arroser|3s|ps} généreusement le jeune arbre.", "[Les élèves]S creusèrent{creuser|3p|ps} un trou dans la cour.", "[Ils]S installèrent{installer|3p|ps} ensuite le jeune chêne.", "[Le maître]S expliqua{expliquer|3s|ps} d'abord les différentes étapes."],
 107: ["Enfin, [la guide]Sf répondit{répondre|3s|ps} aux nombreuses questions des visiteurs.", "[Les enfants]S observèrent{observer|3p|ps} attentivement les fossiles exposés.", "[La visite]Sf commença{commencer|3s|ps} dans la salle des dinosaures.", "Ensuite, [chacun]S compléta{compléter|3s|ps} son carnet d'observation."],
 108: ["Enfin, [les navigateurs]S franchirent{franchir|3p|ps} la ligne d'arrivée.", "[Les voiliers]S quittèrent{quitter|3p|ps} le port au lever du soleil.", "[Le vent]S gonfla{gonfler|3s|ps} rapidement les voiles.", "Quelques heures plus tard, [les concurrents]S longèrent{longer|3p|ps} la côte."],
 109: ["Enfin, [le boulanger]S enfourna{enfourner|3s|ps} les pains.", "[Il]S mélangea{mélanger|3s|ps} d'abord la farine, l'eau et la levure.", "Ensuite, [il]S pétrit{pétrir|3s|ps} longuement la pâte.", "Après le temps de repos, [la pâte]Sf gonfla{gonfler|3s|ps} parfaitement."],
})

save("13", "Épithète ou attribut", "Complète le nom avec un adjectif épithète, puis écris une phrase où l'adjectif est attribut du sujet.", {
 130: ["[L'[ancien]EPI pont]S traverse{traverser|3s} la rivière.", "[Le pont]S est{être|3s} [solide]ATT."],
 131: ["[L'[étroit]EPI chemin]S traverse{traverser|3s} la forêt.", "[Le chemin]S est{être|3s} [escarpé]ATT."],
 132: ["[La [vieille]EPI maison]Sf domine{dominer|3s} la vallée.", "[La maison]Sf est{être|3s} [isolée]ATT."],
 133: ["[Le chien [fidèle]EPI]S accompagne{accompagner|3s} son maître.", "[Le chien]S est{être|3s} [courageux]ATT."],
 134: ["[Le jardin [fleuri]EPI]S attire{attirer|3s} de nombreux visiteurs.", "[Le jardin]S est{être|3s} [magnifique]ATT."],
 135: ["[Le [puissant]EPI bateau]S quitte{quitter|3s} lentement le port.", "[Le bateau]S est{être|3s} [rapide]ATT."],
 136: ["[Le livre [mystérieux]EPI]S passionne{passionner|3s} les lecteurs.", "[Le livre]S est{être|3s} [captivant]ATT."],
 137: ["[Le château [médiéval]EPI]S domine{dominer|3s} la colline.", "[Le château]S est{être|3s} [majestueux]ATT."],
 138: ["[La rivière [sinueuse]EPI]Sf serpente{serpenter|3s} dans la vallée.", "[La rivière]Sf est{être|3s} [limpide]ATT."],
 139: ["[Le sportif [déterminé]EPI]S franchit{franchir|3s} la ligne d'arrivée.", "[Le sportif]S est{être|3s} [victorieux]ATT."],
})

save("17", "GS, GV et compléments circonstanciels", "Souligne le groupe sujet (GS), le groupe verbal (GV) et entoure le complément circonstanciel (CC). Écris s'il s'agit d'un CC de temps, de lieu ou de manière.", {
 170: ["[Ce matin]CCT, [Nathan]S prépare{préparer|3s} [son sac]COD.", "[Nathan]S range{ranger|3s} [ses affaires]COD [dans son cartable]CCL.", "[Avec beaucoup de soin]CCM, [Léa]Sf décore{décorer|3s} [son cahier]COD."],
 171: ["[Dans quelques minutes]CCT, [les coureurs]S prendront{prendre|3p|fut} [le départ de la course]COD.", "[Le guide]S conduit{conduire|3s} [les visiteurs]COD [dans les galeries souterraines]CCL.", "[Avec une grande précision]CCM, [l'horloger]S répare{réparer|3s} [cette montre ancienne]COD."],
 172: ["[Les plongeurs]S explorent{explorer|3p} [les fonds marins]COD [près des falaises]CCL.", "[Chaque dimanche]CCT, [les grands-parents]S réunissent{réunir|3p} [toute la famille]COD.", "[Avec beaucoup de patience]CCM, [Zoé]Sf assemble{assembler|3s} [ce puzzle de mille pièces]COD."],
 173: ["[Au printemps]CCT, [les hirondelles]Sf reviennent{revenir|3p} [dans notre village]CCL.", "[Les élèves]S déposent{déposer|3p} [leurs livres]COD [sur les étagères de la bibliothèque]CCL.", "[Avec enthousiasme]CCM, [les bénévoles]S préparent{préparer|3p} [la fête du quartier]COD."],
 174: ["[Derrière le château]CCL, [les jardiniers]S taillent{tailler|3p} [les haies]COD.", "[Avant le spectacle]CCT, [les danseurs]S s'échauffent{s'échauffer|3p} [en silence]CCM.", "[Avec délicatesse]CCM, [le restaurateur]S nettoie{nettoyer|3s} [cette peinture ancienne]COD."],
 175: ["[Les astronomes]S observent{observer|3p} [le ciel]COD [depuis l'observatoire]CCL.", "[Demain matin]CCT, [les élèves]S visiteront{visiter|3p|fut} [le musée des sciences]COD.", "[Avec attention]CCM, [le vétérinaire]S examine{examiner|3s} [le jeune renard]COD."],
 176: ["[Pendant les vacances]CCT, [Hugo]S lira{lire|3s|fut} [plusieurs romans d'aventure]COD.", "[Les pompiers]S installent{installer|3p} [leur matériel]COD [devant l'immeuble]CCL.", "[Avec courage]CCM, [les sauveteurs]S affrontent{affronter|3p} [les vagues]COD."],
 177: ["[Les apiculteurs]S récoltent{récolter|3p} [le miel]COD [dans les ruches]CCL.", "[À la tombée de la nuit]CCT, [les chauves-souris]Sf quittent{quitter|3p} [leur refuge]COD.", "[Avec méthode]CCM, [les chercheurs]S classent{classer|3p} [tous les échantillons]COD."],
 178: ["[Sous le grand chêne]CCL, [les promeneurs]S dégustent{déguster|3p} [leur pique-nique]COD.", "[Cet après-midi]CCT, [la classe]Sf plantera{planter|3s|fut} [plusieurs arbres]COD.", "[Avec habileté]CCM, [la jeune gymnaste]Sf réalise{réaliser|3s} [son enchaînement]COD."],
 179: ["[Les marins]S amarrent{amarrer|3p} [leur bateau]COD [au quai]CCL.", "[En hiver]CCT, [les bouquetins]S descendent{descendre|3p} [vers la vallée]CCL.", "[Avec beaucoup d'assurance]CCM, [le conférencier]S présente{présenter|3s} [ses découvertes]COD."],
})

save("18", "Compléments du verbe, du nom, de phrase", "Relie chaque complément au mot qu'il complète. Écris CV (complément du verbe), CN (complément du nom) ou CP (complément de phrase).", {
 180: ["[Ce matin]CCT, [Emma]Sf range{ranger|3s} [sa chambre]COD.", "[Hugo]S lit{lire|3s} [un livre [sur les dinosaures]CDN]COD.", "[Les élèves]S parlent{parler|3p} [à leur professeur]COI."],
 181: ["[Avec beaucoup de patience]CCM, [le mécanicien]S répare{réparer|3s} [le moteur]COD.", "[Lina]Sf observe{observer|3s} [un livre [de minéraux]CDN]COD.", "[Les spectateurs]S applaudissent{applaudir|3p} [les artistes]COD."],
 182: ["[Les enfants]S jouent{jouer|3p} [près de la rivière]CCL.", "[Le professeur]S explique{expliquer|3s} [les règles [du tournoi]CDN]COD.", "[Camille]Sf admire{admirer|3s} [une statue [en marbre]CDN]COD."],
 183: ["[Hugo]S téléphone{téléphoner|3s} [à son cousin]COI.", "[Dans quelques instants]CCT, [les cloches]Sf sonneront{sonner|3p|fut} [midi]COD.", "[Les visiteurs]S découvrent{découvrir|3p} [un château [du Moyen Âge]CDN]COD."],
 184: ["[Les élèves]S réfléchissent{réfléchir|3p} [à cette énigme]COI.", "[Le guide]S présente{présenter|3s} [une carte [de la région]CDN]COD.", "[Après le repas]CCT, [les randonneurs]S reprendront{reprendre|3p|fut} [leur marche]COD."],
 185: ["[Sous les grands sapins]CCL, [les campeurs]S installent{installer|3p} [leur tente]COD.", "[Zoé]Sf feuillette{feuilleter|3s} [un album [de photographies]CDN]COD.", "[Les chercheurs]S participent{participer|3p} [à une conférence]COI."],
 186: ["[Le marin]S raconte{raconter|3s} [son voyage]COD [à ses amis]COI.", "[Les touristes]S admirent{admirer|3p} [un pont [de pierre]CDN]COD.", "[Hier soir]CCT, [la pluie]Sf a{rafraîchir|3s|pc|aux} rafraîchi/PPA [l'atmosphère]COD."],
 187: ["[Les élèves]S consultent{consulter|3p} [un dictionnaire [de latin]CDN]COD.", "[Au lever du jour]CCT, [les pêcheurs]S quittent{quitter|3p} [le port]COD.", "[Le conférencier]S répond{répondre|3s} [aux journalistes]COI."],
 188: ["[Les archéologues]S étudient{étudier|3p} [les vestiges [d'une ancienne cité]CDN]COD.", "[Avec beaucoup d'attention]CCM, [Inès]Sf recopie{recopier|3s} [sa leçon]COD.", "[Les voyageurs]S montent{monter|3p} [dans le train]CCL."],
 189: ["[Le vétérinaire]S soigne{soigner|3s} [un cheval [de trait]CDN]COD.", "[Les enfants]S pensent{penser|3p} [à leurs grands-parents]COI.", "[Pendant les vacances]CCT, [la famille]Sf visitera{visiter|3s|fut} [la Bretagne]COD."],
})

save("21", "Les fonctions grammaticales", "Indique la fonction grammaticale des groupes en gras.", {
 210: ["[Le vieux chêne]S domine{dominer|3s} [toute la vallée]COD.", "[Les enfants]S jouent{jouer|3p} [dans le jardin]CCL [après la classe]CCT.", "[Ma sœur]Sf est{devenir|3s|pc|aux} devenue/PPA [une excellente pianiste]ATT."],
 211: ["[Les jeunes randonneurs]S traversent{traverser|3p} [le sentier forestier]COD.", "[Le gardien]S ferme{fermer|3s} [la grande grille]COD [chaque soir]CCT.", "[Le ciel]S devient{devenir|3s} [très sombre]ATT [avant l'orage]CCT."],
 212: ["[Les touristes]S admirent{admirer|3p} [la vieille forteresse]COD.", "[Nous]S pique-niquerons{pique-niquer|1p|fut} [au bord de la rivière]CCL.", "[Le livre [de Léa]CDN]S est{être|3s} posé sur la table."],
 213: ["[Ce sportif]S semble{sembler|3s} [en pleine forme]ATT.", "[Le petit avion]S survole{survoler|3s} [les montagnes]COD.", "[Les enfants]S observent{observer|3p} [les étoiles]COD [avec leur télescope]CCM."],
 214: ["[Le professeur]S distribue{distribuer|3s} [les évaluations]COD.", "[Les campeurs]S avancent{avancer|3p} [avec prudence]CCM.", "[Le château médiéval]S domine{dominer|3s} [le village]COD."],
 215: ["[Cette sculpture]Sf est{être|3s} [une œuvre remarquable]ATT.", "[Les élèves]S rangent{ranger|3p} [leurs cahiers]COD avant de partir.", "[Les feuilles [d'automne]CDN]Sf recouvrent{recouvrir|3p} [les chemins]COD."],
 216: ["[Le vétérinaire]S soigne{soigner|3s} [le jeune poulain]COD.", "[Mon voisin]S entretient{entretenir|3s} soigneusement [son potager]COD.", "[Les visiteurs]S reviendront{revenir|3p|fut} [au printemps]CCT."],
 217: ["[Le jardinier]S taille{tailler|3s} [les rosiers]COD.", "[La girafe]Sf paraît{paraître|3s} [très calme]ATT.", "[Le carnet [de voyage]CDN]S contient{contenir|3s} [de nombreux dessins]COD."],
 218: ["[Ces anciens remparts]S protègent{protéger|3p} encore [la ville]COD.", "[Les élèves]S travaillent{travailler|3p} [dans le calme]CCM.", "[Ma cousine]Sf offre{offrir|3s} [un bouquet [de fleurs]CDN]COD [à sa grand-mère]COI."],
 219: ["[Le renard]S observe{observer|3s} [les poules]COD [derrière la clôture]CCL.", "[Notre nouvelle maîtresse]Sf accueille{accueillir|3s} [les élèves]COD [avec le sourire]CCM.", "[Les marins]S naviguent{naviguer|3p} [pendant toute la nuit]CCT."],
})

save("22", "COI ou complément du nom", "Indique si le groupe en gras est un complément du nom (CdN) ou un complément d'objet indirect (COI).", {
 220: ["[Je]S parle{parler|1s} [à mon voisin]COI.", "[Le sac [de mon voisin]CDN]S est{être|3s} [très lourd]ATT.", "[Nous]S pensons{penser|1p} [à nos vacances]COI."],
 221: ["[Nous]S répondons{répondre|1p} [à notre professeur]COI.", "[La toiture [de cette vieille grange]CDN]Sf doit{devoir|3s} être réparée.", "[Les élèves]S obéissent{obéir|3p} [à la maîtresse]COI."],
 222: ["[Les branches [de ce vieux chêne]CDN]Sf abritent{abriter|3p} [des oiseaux]COD.", "[Hugo]S pense{penser|3s} [à son exposé]COI.", "[Le moteur [de cette voiture]CDN]S fonctionne{fonctionner|3s} parfaitement."],
 223: ["[Vous]S téléphonez{téléphoner|2p} [à votre grand-mère]COI chaque dimanche.", "[Les voyageurs]S se souviennent{se souvenir|3p} [de cette magnifique randonnée]COI.", "[Les fenêtres [de la bibliothèque]CDN]Sf sont{être|3p} [très hautes]ATT."],
 224: ["[Le parfum [des roses]CDN]S embaume{embaumer|3s} [le jardin]COD.", "[Les enfants]S rêvent{rêver|3p} [de leurs prochaines vacances]COI.", "[Le sommet [de cette montagne]CDN]S est{être|3s} encore [enneigé]ATT."],
 225: ["[Cette bicyclette]Sf appartient{appartenir|3s} [à mon cousin]COI.", "[Le musée [de la ville]CDN]S accueille{accueillir|3s} [une nouvelle exposition]COD.", "[Nous]S profitons{profiter|1p} [du beau temps]COI pour nous promener."],
 226: ["[Les pages [de ce livre]CDN]Sf sont{être|3p} [très anciennes]ATT.", "[Les élèves]S s'intéressent{s'intéresser|3p} [aux planètes]COI depuis plusieurs semaines.", "[Les couleurs [de l'arc-en-ciel]CDN]Sf émerveillent{émerveiller|3p} toujours [les enfants]COD."],
 227: ["[Je]S me souviens{se souvenir|1s} [de cette journée]COI avec émotion.", "[La porte [de la classe]CDN]Sf est{rester|3s|pc|aux} restée/PPA ouverte.", "[Les spectateurs]S applaudissent{applaudir|3p} puis répondent{répondre|3p} [à l'animateur]COI."],
 228: ["[Les ruines [du vieux château]CDN]Sf attirent{attirer|3p} [de nombreux visiteurs]COD.", "[Vous]S ressemblez{ressembler|2p} [à votre père]COI.", "[Le bruit [de la cascade]CDN]S couvre{couvrir|3s} [toutes les autres voix]COD."],
 229: ["[Les scientifiques]S réfléchissent{réfléchir|3p} [à une nouvelle solution]COI.", "[Le jardin [de mes grands-parents]CDN]S est{être|3s} [magnifique]ATT au printemps.", "[Nous]S parlons{parler|1p} [de notre projet]COI depuis plusieurs jours."],
})
print('ok')
