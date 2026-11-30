# Cahier, groupe B (la phrase) : phrases du cahier annotées. Transformations écrites par Claude : à valider.
import json
def save(nid, titre, consigne, exs):
    phrases = []
    for n, ps in exs.items():
        for p in ps:
            if isinstance(p, tuple): phrases.append({"phrase": p[0], "exercice": n, "vers": {"type": p[1], "phrase": p[2]}, "validé": False})
            else: phrases.append({"phrase": p, "exercice": n, "validé": False})
    d = {"id": f"cahier-{nid}", "titre": f"Cahier · {nid} · {titre}", "type": "manuel", "auteur": "", "oeuvre": "Dans mon cahier ! CM2 – Étude de la langue", "editeur": "", "annee": "", "serie": f"Notion {nid}", "consigne": consigne, "droits": "autorisé", "validé": False, "phrases": phrases}
    open(f"/home/claude/langue/corpus/manuel/m{nid}.json", "w").write(json.dumps(d, ensure_ascii=False, indent=2))

save("00", "Phrases affirmatives et négatives", "Lis ces phrases, indique leur forme (affirmative / négative), puis transpose-les dans l'autre forme.", {
 0: ["Après plusieurs semaines d'entraînement, [les jeunes nageurs]S remportent{remporter|3p} enfin une victoire importante lors de la compétition départementale.", "Malgré les explications du guide, [les visiteurs]S ne remarquent{remarquer|3p} pas les petits détails gravés sur les pierres du monument ancien."],
 1: ["Depuis plusieurs semaines, [les élèves]S préparent{préparer|3p} soigneusement leur spectacle de fin d'année et [ils]S répètent{répéter|3p} chaque scène avec beaucoup d'application.", "Malgré les nombreuses explications du professeur, [certains élèves]S ne comprennent{comprendre|3p} pas encore la consigne et [ils]S ne commencent{commencer|3p} pas leur travail."],
 2: ["[Le gardien]S ouvre{ouvrir|3s} les portes du château dès le lever du soleil, puis [les premiers visiteurs]S découvrent{découvrir|3p} les anciennes salles du monument.", "[Les randonneurs]S ne suivent{suivre|3p} pas le sentier balisé et [ils]S ne retrouvent{retrouver|3p} pas facilement leur point de départ."],
 3: ["[Les scientifiques]S observent{observer|3p} les étoiles avec un puissant télescope et [ils]S notent{noter|3p} leurs découvertes dans un carnet.", "Malgré le vent violent, [les marins]S ne renoncent{renoncer|3p} pas à leur expédition, mais [ils]S ne s'éloignent{s'éloigner|3p} jamais des côtes."],
 4: ["Chaque mercredi, [la bibliothécaire]Sf accueille{accueillir|3s} les enfants avec le sourire et [elle]Sf leur conseille{conseiller|3s} des romans adaptés à leur âge.", "[Les visiteurs]S ne photographient{photographier|3p} pas les œuvres du musée et [ils]S ne franchissent{franchir|3p} jamais les barrières de sécurité."],
 5: ["[Les bénévoles]S ramassent{ramasser|3p} les déchets sur la plage, puis [ils]S trient{trier|3p} soigneusement les matériaux recyclables.", "[Les automobilistes]S ne respectent{respecter|3p} pas toujours les limitations de vitesse et [ils]S ne ralentissent{ralentir|3p} pas à l'approche des passages piétons."],
 6: ["Pendant la visite, [le guide]S raconte{raconter|3s} l'histoire du monument et [il]S répond{répondre|3s} avec précision aux questions des touristes.", "[Les élèves]S n'oublient{oublier|3p} jamais leur matériel de géométrie et [ils]S ne rendent{rendre|3p} pas leurs exercices en retard."],
 7: ["[Les jeunes musiciens]S accordent{accorder|3p} leurs instruments avant le concert, puis [ils]S interprètent{interpréter|3p} les morceaux avec beaucoup d'assurance.", "[Les pompiers]S ne quittent{quitter|3p} pas immédiatement les lieux et [ils]S ne baissent{baisser|3p} jamais leur vigilance tant que [le danger]S existe{exister|3s}."],
 8: ["[Les archéologues]S dégagent{dégager|3p} délicatement les vestiges anciens et [ils]S découvrent{découvrir|3p} peu à peu les fondations d'un ancien temple.", "[Les élèves]S ne bavardent{bavarder|3p} plus pendant l'évaluation et [ils]S ne regardent{regarder|3p} jamais le travail de leurs voisins."],
 9: ["[Les habitants]S décorent{décorer|3p} les rues du village avant la fête, puis [ils]S installent{installer|3p} les derniers stands sur la place principale.", "Malgré les nuages menaçants, [les organisateurs]S n'annulent{annuler|3p} pas la compétition et [ils]S ne modifient{modifier|3p} pas le programme prévu."],
})

save("05", "Les types de phrases", "Indique le type de chaque phrase, puis transpose-la dans le type indiqué.", {
 50: [("[Les randonneurs]S atteignent{atteindre|3p} enfin le sommet avant le coucher du soleil.", "interrogative", "Les randonneurs atteignent-ils enfin le sommet avant le coucher du soleil ?"),
      ("Fermez{fermer|2p|imper} soigneusement le portail avant de partir.", "exclamative", "Comme vous fermez soigneusement le portail avant de partir !")],
 51: [("[Les jeunes scientifiques]S installent{installer|3p} soigneusement leur matériel avant le début de l'expérience.", "impérative", "Installez soigneusement votre matériel avant le début de l'expérience."),
      ("Pourquoi [les oiseaux migrateurs]S reviennent{revenir|3p}-ils chaque printemps dans cette région ?", "déclarative", "Les oiseaux migrateurs reviennent chaque printemps dans cette région.")],
 52: [("Comme [ce panorama]S est{être|3s} magnifique au lever du soleil !", "interrogative", "Ce panorama est-il magnifique au lever du soleil ?"),
      ("Refermez{refermer|2p|imper} délicatement cette ancienne malle après avoir observé son contenu.", "déclarative", "Vous refermez délicatement cette ancienne malle après avoir observé son contenu.")],
 53: [("[Le conservateur]S présente{présenter|3s} les nouvelles collections du musée aux visiteurs.", "exclamative", "Comme le conservateur présente bien les nouvelles collections du musée aux visiteurs !"),
      ("Avez{retrouver|2p|pc|aux}-[vous]S retrouvé/PPA tous les documents nécessaires à votre exposé ?", "impérative", "Retrouvez tous les documents nécessaires à votre exposé.")],
 54: [("N'oubliez{oublier|2p|imper} jamais de vérifier vos calculs avant de rendre votre travail.", "interrogative", "Oubliez-vous de vérifier vos calculs avant de rendre votre travail ?"),
      ("Quel incroyable exploit [cette jeune alpiniste]Sf vient{venir|3s} de réaliser !", "déclarative", "Cette jeune alpiniste vient de réaliser un incroyable exploit.")],
 55: [("[Les archéologues]S découvrent{découvrir|3p} une vaste salle souterraine sous les anciennes fondations.", "interrogative", "Les archéologues découvrent-ils une vaste salle souterraine sous les anciennes fondations ?"),
      ("Comme [les vagues]Sf sont{être|3p} impressionnantes pendant cette tempête !", "impérative", "Observez les vagues impressionnantes pendant cette tempête.")],
 56: [("[Les randonneurs]S atteindront{atteindre|3p|fut} bientôt le refuge situé au sommet de la montagne.", "exclamative", "Comme les randonneurs atteindront bientôt le refuge situé au sommet de la montagne !"),
      ("Écoutez{écouter|2p|imper} attentivement les explications du guide avant d'entrer dans la grotte.", "déclarative", "Vous écoutez attentivement les explications du guide avant d'entrer dans la grotte.")],
 57: [("Pourquoi [ce jeune chercheur]S observe{observer|3s}-t-il cette étrange roche avec autant d'attention ?", "exclamative", "Comme ce jeune chercheur observe cette étrange roche avec attention !"),
      ("Comme [cette œuvre]Sf paraît{paraître|3s} fascinante sous cet éclairage !", "déclarative", "Cette œuvre paraît fascinante sous cet éclairage.")],
 58: [("Approchez{s'approcher|2p|imper}-vous doucement de l'observatoire afin de ne pas déranger les animaux.", "exclamative", "Comme vous vous approchez doucement de l'observatoire !"),
      ("[Les élèves]S terminent{terminer|3p} leur maquette avant la présentation devant toute la classe.", "interrogative", "Les élèves terminent-ils leur maquette avant la présentation devant toute la classe ?")],
 59: [("Quel remarquable travail [cette équipe de sauveteurs]Sf accomplit{accomplir|3s} chaque jour !", "interrogative", "Quel travail cette équipe de sauveteurs accomplit-elle chaque jour ?"),
      ("[Les techniciens]S vérifient{vérifier|3p} minutieusement chaque appareil avant son utilisation.", "impérative", "Vérifiez minutieusement chaque appareil avant son utilisation.")],
})

save("06", "Phrases simples et complexes", "Souligne le(s) verbe(s) conjugué(s). Indique si chaque phrase est simple (S) ou complexe (C).", {
 60: ["[L'archéologue]S écarta{écarter|3s|ps} délicatement la poussière [qui]Sf recouvrait{recouvrir|3s|imp|rel} la pierre gravée.", "[Il]S découvrit{découvrir|3s|ps} une inscription que [personne]S n'avait{avoir|3s|x} encore remarquée.", "À la tombée de la nuit, [les chercheurs]S rangèrent{ranger|3p|ps} soigneusement leur matériel."],
 61: ["[Le boulanger]S enfourna{enfourner|3s|ps} les pains avant l'aube.", "[Les premiers clients]S arrivèrent{arriver|3p|ps} lorsque [les viennoiseries]Sf commencèrent{commencer|3p|ps} à dorer.", "[Une agréable odeur]Sf envahit{envahir|3s|ps} toute la rue."],
 62: ["Lorsque [le feu]S passa{passer|3s|ps} au vert, [les cyclistes]S s'élancèrent{s'élancer|3p|ps} avec énergie.", "[Les spectateurs]S applaudirent{applaudir|3p|ps} leur départ.", "[Les bénévoles]S distribuèrent{distribuer|3p|ps} des bouteilles d'eau."],
 63: ["[Les élèves]S installèrent{installer|3p|ps} leur matériel de peinture sur les grandes tables.", "[Chacun]S choisit{choisir|3s|ps} soigneusement ses couleurs.", "[Le professeur]S observa{observer|3s|ps} les productions pendant que [les artistes]S travaillaient{travailler|3p|imp} en silence."],
 64: ["[Le vétérinaire]S examina{examiner|3s|ps} le chiot [qui]S boitait{boiter|3s|imp|rel} depuis plusieurs jours.", "[Il]S rassura{rassurer|3s|ps} immédiatement la famille.", "Lorsque [le traitement]S fut{être|3s|x} expliqué, [chacun]S écouta{écouter|3s|ps} attentivement les conseils."],
 65: ["[Le jardinier]S tailla{tailler|3s|ps} les rosiers avec précision.", "[Les abeilles]Sf revinrent{revenir|3p|ps} dès que [les premières fleurs]Sf s'ouvrirent{s'ouvrir|3p|ps}.", "[Les visiteurs]S admirèrent{admirer|3p|ps} les massifs [qui]S embaumaient{embaumer|3p|imp|rel} tout le parc."],
 66: ["Comme [le vent]S soufflait{souffler|3s|imp} avec violence, [les voiliers]S restèrent{rester|3p|ps} au port.", "[Les pêcheurs]S réparèrent{réparer|3p|ps} leurs filets pendant que [la pluie]Sf tombait{tomber|3s|imp} sans interruption.", "[Le calme]S revint{revenir|3s|ps} en fin d'après-midi."],
 67: ["[Le cuisinier]S prépara{préparer|3s|ps} une pâte légère pour le dessert.", "[Les apprentis]S pesèrent{peser|3p|ps} soigneusement tous les ingrédients.", "[Chacun]S goûta{goûter|3s|ps} la préparation avant qu'[elle]Sf ne soit{être|3s|x} enfournée."],
 68: ["Dès que [la répétition]Sf commença{commencer|3s|ps}, [les musiciens]S retrouvèrent{retrouver|3p|ps} leur concentration.", "[Le chef]S leva{lever|3s|ps} sa baguette.", "[Les instruments]S se turent{se taire|3p|ps} lorsqu'[il]S abaissa{abaisser|3s|ps} lentement les bras."],
 69: ["[Le garde forestier]S inspecta{inspecter|3s|ps} les sentiers dès le lever du jour.", "[Il]S remarqua{remarquer|3s|ps} plusieurs branches [qui]Sf obstruaient{obstruer|3p|imp|rel} le passage.", "[Les promeneurs]S poursuivirent{poursuivre|3p|ps} ensuite leur balade en toute sécurité."],
})

save("08", "La forme interrogative", "Recopie les phrases en les transformant à la forme interrogative.", {
 80: ["[Les pompiers]S inspectent{inspecter|3p} soigneusement le bâtiment avant d'autoriser le retour des habitants.", "[Les élèves]S termineront{terminer|3p|fut} leur maquette avant la présentation de vendredi."],
 81: ["[Les musiciens]S accordent{accorder|3p} leurs instruments quelques minutes avant le début du concert.", "[Les bénévoles]S prépareront{préparer|3p|fut} les stands dès l'ouverture de la fête du village."],
 82: ["[Les jardiniers]S plantent{planter|3p} les jeunes arbres près de l'étang communal.", "[Les cyclistes]S franchiront{franchir|3p|fut} le col avant la tombée de la nuit."],
 83: ["[Le vétérinaire]S examine{examiner|3s} attentivement le cheval avant la compétition.", "[Les élèves]S rangent{ranger|3p} soigneusement leur matériel après chaque expérience."],
 84: ["[Les habitants]S décorent{décorer|3p} les rues pour la fête du printemps.", "[Le facteur]S distribuera{distribuer|3s|fut} les colis dans tout le quartier demain matin."],
 85: ["[Les chercheurs]S observent{observer|3p} les étoiles depuis l'observatoire installé sur la montagne.", "[Les pâtissiers]S réaliseront{réaliser|3p|fut} les desserts pour le banquet de samedi."],
 86: ["[Les élèves de la chorale]S répètent{répéter|3p} chaque semaine dans la salle polyvalente.", "[Les kayakistes]S descendront{descendre|3p|fut} la rivière sous la surveillance de leur moniteur."],
 87: ["[Les bibliothécaires]S classent{classer|3p} les nouveaux ouvrages dans les rayonnages.", "[Les pompiers]S interviendront{intervenir|3p|fut} rapidement en cas d'alerte."],
 88: ["[Les photographes]S installent{installer|3p} leur matériel au bord du lac avant le lever du soleil.", "[Les artisans]S présenteront{présenter|3p|fut} leurs créations pendant le marché médiéval."],
 89: ["[Les soigneurs]S nourrissent{nourrir|3p} les animaux sauvages recueillis au centre de protection.", "[Les navigateurs]S quitteront{quitter|3p|fut} le port au lever du jour si [la mer]Sf reste{rester|3s} calme."],
})
print("ok")
