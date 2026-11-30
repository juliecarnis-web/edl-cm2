# Cahier, groupe D (classes de mots) : phrases du cahier annotées mot à mot.
# Les déterminants ajoutés dans les textes à trous (03), les phrases réécrites (04) et l'adverbe placé (15) sont des propositions de Claude : à valider.
import json
def save(nid, titre, consigne, exs):
    phrases = []
    for n, ps in exs.items():
        for p in ps:
            if isinstance(p, tuple):
                ph, extra = p
                d = {"phrase": ph, "exercice": n, **extra, "validé": False}
            else: d = {"phrase": p, "exercice": n, "validé": False}
            phrases.append(d)
    d = {"id": f"cahier-{nid}", "titre": f"Cahier · {nid} · {titre}", "type": "manuel", "auteur": "", "oeuvre": "Dans mon cahier ! CM2 – Étude de la langue", "editeur": "", "annee": "", "serie": f"Notion {nid}", "consigne": consigne, "droits": "autorisé", "validé": False, "phrases": phrases}
    open(f"/home/claude/langue/corpus/manuel/m{nid}.json", "w").write(json.dumps(d, ensure_ascii=False, indent=2) + "\n")

save("03", "Les déterminants", "Ajoute les déterminants qui manquent dans le texte, indique leur catégorie entre parenthèses.", {
 30: ["En ouvrant la/DA vieille malle du/DA grenier, [Lina]Sf découvrit{découvrir|3s|ps} un/DI étrange carnet.",
      "Sur la/DA première page, [un/DI mystérieux message]S annonçait{annoncer|3s|imp} : « Suis{suivre|2s|imper} ce/DDE chemin jusqu'à la/DA grande horloge. »",
      "Sans hésiter, [elle]Sf glissa{glisser|3s|ps} le/DA carnet dans sa/DPO poche."],
 31: ["En traversant la/DA forêt, [Hugo]S aperçut{apercevoir|3s|ps} un/DI petit renard près d'un/DI ancien chêne.",
      "Sans faire de/DI bruit, [il]S sortit{sortir|3s|ps} son/DPO appareil photo de son/DPO sac pour immortaliser la/DA scène."],
 32: ["Avant le/DA lever du/DA soleil, [les/DA pêcheurs]S installèrent{installer|3p|ps} leurs/DPO filets sur la/DA rive du/DA lac.",
      "Quelques/DIND minutes plus tard, [les/DA premiers poissons]S frétillaient{frétiller|3p|imp} déjà dans leur/DPO embarcation."],
 33: ["En entrant dans la/DA bibliothèque, [Emma]Sf choisit{choisir|3s|ps} un/DI documentaire sur les/DA volcans.",
      "[Elle]Sf lut{lire|3s|ps} les/DA premiers chapitres avec attention puis rangea{ranger|3s|ps} l'/DA ouvrage dans son/DPO cartable avant de rentrer chez elle."],
 34: ["Pendant la/DA visite du/DA château, [le/DA guide]S raconta{raconter|3s|ps} une/DI incroyable légende.",
      "À la/DA fin du/DA parcours, [il]S invita{inviter|3s|ps} les/DA visiteurs à découvrir une/DI salle secrète située sous la/DA vieille tour."],
 35: ["Pour préparer l'/DA expérience, [les/DA élèves]S versèrent{verser|3p|ps} de/DPA l'/DPA eau dans un/DI grand bécher.",
      "Ensuite, [ils]S ajoutèrent{ajouter|3p|ps} une/DI pincée de sel avant de mélanger la/DA solution avec précaution."],
 36: ["Au/DA fond de la/DA grotte, [Lina]Sf remarqua{remarquer|3s|ps} un/DI étrange dessin gravé sur la/DA paroi.",
      "[Elle]Sf prit{prendre|3s|ps} sa/DPO lampe de poche et observa{observer|3s|ps} les/DA détails avec beaucoup d'attention."],
 37: ["Durant la/DA randonnée, [les/DA enfants]S franchirent{franchir|3p|ps} un/DI pont suspendu [qui]S dominait{dominer|3s|imp|rel} la/DA rivière.",
      "Arrivés au/DA sommet, [ils]S admirèrent{admirer|3p|ps} un/DI magnifique panorama tout en partageant leur/DPO pique-nique."],
 38: ["En feuilletant un/DI vieil album, [Paul]S retrouva{retrouver|3s|ps} une/DI photographie de ses/DPO grands-parents.",
      "[Il]S montra{montrer|3s|ps} ce/DDE souvenir à sa/DPO sœur, [qui]Sf reconnut{reconnaître|3s|ps|rel} immédiatement la/DA maison familiale."],
 39: ["Avant de commencer le/DA tournoi, [l'/DA arbitre]S rappela{rappeler|3s|ps} les/DA règles du/DA jeu aux/DA participants.",
      "[Chacun]S prit{prendre|3s|ps} sa/DPO place en silence tandis que [les/DA équipes]Sf attendaient{attendre|3p|imp} le/DA signal du/DA départ."],
})

def g(ph, vers): return (ph, {"vers": {"type": "genre", "phrase": vers}})
save("04", "Masculin et féminin", "Recopie les phrases. Souligne les noms, entoure les adjectifs, puis réécris chaque phrase en changeant le genre.", {
 40: [g("[Le/DA jeune/ADJ explorateur/N courageux/ADJ]S gravit{gravir|3s} un/DI sentier/N escarpé/ADJ malgré/PREP le/DA vent/N glacé/ADJ.", "La jeune exploratrice courageuse gravit un sentier escarpé malgré le vent glacé."),
      g("[Cette/DDE brillante/ADJ scientifique/N australienne/ADJ]Sf présente{présenter|3s} une/DI découverte/N exceptionnelle/ADJ devant/PREP toute/DIND l'/DA équipe/N.", "Ce brillant scientifique australien présente une découverte exceptionnelle devant toute l'équipe.")],
 41: [g("[Le/DA talentueux/ADJ musicien/N italien/ADJ]S interprète{interpréter|3s} un/DI magnifique/ADJ concerto/N devant/PREP un/DI public/N enthousiaste/ADJ.", "La talentueuse musicienne italienne interprète un magnifique concerto devant un public enthousiaste."),
      g("[Cette/DDE jeune/ADJ sportive/N déterminée/ADJ]Sf franchit{franchir|3s} une/DI impressionnante/ADJ haie/N sous/PREP un/DI soleil/N éclatant/ADJ.", "Ce jeune sportif déterminé franchit une impressionnante haie sous un soleil éclatant.")],
 42: [g("[Un/DI habile/ADJ boulanger/N]S prépare{préparer|3s} un/DI délicieux/ADJ gâteau/N dans/PREP son/DPO ancien/ADJ four/N.", "Une habile boulangère prépare un délicieux gâteau dans son ancien four."),
      g("[Cette/DDE courageuse/ADJ vétérinaire/N]Sf soigne{soigner|3s} une/DI lionne/N blessée/ADJ avec/PREP une/DI patience/N remarquable/ADJ.", "Ce courageux vétérinaire soigne un lion blessé avec une patience remarquable.")],
 43: [g("[Le/DA célèbre/ADJ écrivain/N canadien/ADJ]S publie{publier|3s} un/DI passionnant/ADJ roman/N historique/ADJ.", "La célèbre écrivaine canadienne publie un passionnant roman historique."),
      g("[Cette/DDE discrète/ADJ espionne/N anglaise/ADJ]Sf transmet{transmettre|3s} une/DI précieuse/ADJ information/N à/PREP son/DPO supérieur/N.", "Ce discret espion anglais transmet une précieuse information à sa supérieure.")],
 44: [g("[Ce/DDE brillant/ADJ astronome/N français/ADJ]S observe{observer|3s} un/DI étrange/ADJ phénomène/N céleste/ADJ avec/PREP un/DI puissant/ADJ télescope/N.", "Cette brillante astronome française observe un étrange phénomène céleste avec un puissant télescope."),
      g("[La/DA jeune/ADJ danseuse/N espagnole/ADJ]Sf présente{présenter|3s} une/DI élégante/ADJ chorégraphie/N devant/PREP un/DI large/ADJ public/N.", "Le jeune danseur espagnol présente une élégante chorégraphie devant un large public.")],
 45: [g("[Un/DI alpiniste/N suisse/ADJ expérimenté/ADJ]S escalade{escalader|3s} une/DI impressionnante/ADJ paroi/N rocheuse/ADJ malgré/PREP un/DI vent/N glacial/ADJ.", "Une alpiniste suisse expérimentée escalade une impressionnante paroi rocheuse malgré un vent glacial."),
      g("[Cette/DDE talentueuse/ADJ illustratrice/N japonaise/ADJ]Sf dessine{dessiner|3s} un/DI magnifique/ADJ paysage/N enneigé/ADJ.", "Ce talentueux illustrateur japonais dessine un magnifique paysage enneigé.")],
 46: [g("[Le/DA nouvel/ADJ infirmier/N attentif/ADJ]S rassure{rassurer|3s} un/DI patient/N inquiet/ADJ avant/PREP une/DI délicate/ADJ intervention/N.", "La nouvelle infirmière attentive rassure une patiente inquiète avant une délicate intervention."),
      g("[Cette/DDE célèbre/ADJ exploratrice/N norvégienne/ADJ]Sf découvre{découvrir|3s} un/DI ancien/ADJ village/N abandonné/ADJ.", "Ce célèbre explorateur norvégien découvre un ancien village abandonné.")],
 47: [g("[Le/DA généreux/ADJ pâtissier/N]S prépare{préparer|3s} un/DI savoureux/ADJ dessert/N pour/PREP un/DI jeune/ADJ voisin/N malade/ADJ.", "La généreuse pâtissière prépare un savoureux dessert pour une jeune voisine malade."),
      g("[Cette/DDE brillante/ADJ chercheuse/N allemande/ADJ]Sf dirige{diriger|3s} un/DI ambitieux/ADJ projet/N scientifique/ADJ international/ADJ.", "Ce brillant chercheur allemand dirige un ambitieux projet scientifique international.")],
 48: [g("[Le/DA discret/ADJ comédien/N britannique/ADJ]S interprète{interpréter|3s} un/DI courageux/ADJ chevalier/N dans/PREP un/DI célèbre/ADJ film/N historique/ADJ.", "La discrète comédienne britannique interprète un courageux chevalier dans un célèbre film historique."),
      g("[Cette/DDE jeune/ADJ mécanicienne/N expérimentée/ADJ]Sf répare{réparer|3s} un/DI puissant/ADJ moteur/N avec/PREP une/DI grande/ADJ précision/N.", "Ce jeune mécanicien expérimenté répare un puissant moteur avec une grande précision.")],
 49: [g("[Le/DA patient/ADJ jardinier/N passionné/ADJ]S entretient{entretenir|3s} un/DI magnifique/ADJ rosier/N dans/PREP un/DI vaste/ADJ jardin/N botanique/ADJ.", "La patiente jardinière passionnée entretient un magnifique rosier dans un vaste jardin botanique."),
      g("[Cette/DDE habile/ADJ sculptrice/N grecque/ADJ]Sf façonne{façonner|3s} une/DI imposante/ADJ statue/N de/PREP marbre/N devant/PREP des/DI visiteurs/N admiratifs/ADJ.", "Cet habile sculpteur grec façonne une imposante statue de marbre devant des visiteurs admiratifs.")],
})

def a(ph, adv, mot): return (ph, {"adverbe": {"mot": adv, "complète": mot}})
save("15", "Les adverbes", "Recopie les phrases en plaçant correctement l'adverbe proposé. Indique le mot qu'il complète par une flèche.", {
 150: [a("[Le/DA vieux/ADJ pont/N]S semblait{sembler|3s|imp} toujours/ADV solide/ADJ malgré/PREP la/DA tempête/N.", "toujours", "semblait"),
       a("[Cette/DDE énigme/N]Sf est{être|3s} très/ADV difficile/ADJ à/PREP résoudre/INF.", "très", "difficile"),
       a("[L'/DA explorateur/N]S avançait{avancer|3s|imp} extrêmement/ADV prudemment/ADV dans/PREP la/DA grotte/N.", "extrêmement", "prudemment")],
 151: ["Chaque/DIND soir/N, [les/DA habitants/N]S admirent{admirer|3p} les/DA illuminations/N du/DA château/N pendant/PREP le/DA festival/N.",
       a("[Le/DA sentier/N]S devient{devenir|3s} particulièrement/ADV glissant/ADJ après/PREP l'/DA orage/N.", "particulièrement", "glissant"),
       a("[Les/DA randonneurs/N]S progressaient{progresser|3p|imp} très/ADV lentement/ADV dans/PREP la/DA neige/N épaisse/ADJ.", "très", "lentement")],
 152: [a("[Les/DA bibliothécaires/N]S rangent{ranger|3p} soigneusement/ADV les/DA nouveaux/ADJ ouvrages/N dans/PREP les/DA rayonnages/N.", "soigneusement", "rangent"),
       a("[Cette/DDE maquette/N]Sf semble{sembler|3s} assez/ADV complexe/ADJ à/PREP construire/INF.", "assez", "complexe"),
       a("[Le/DA jeune/ADJ musicien/N]S interpréta{interpréter|3s|ps} incroyablement/ADV délicatement/ADV cette/DDE mélodie/N.", "incroyablement", "délicatement")],
 153: [a("[Les/DA voiliers/N]S quittent{quitter|3p} toujours/ADV le/DA port/N avant/PREP le/DA lever/N du/DA soleil/N.", "toujours", "quittent"),
       a("[Cette/DDE démonstration/N]Sf paraît{paraître|3s} vraiment/ADV convaincante/ADJ.", "vraiment", "convaincante"),
       a("[Les/DA secouristes/N]S avancèrent{avancer|3p|ps} extrêmement/ADV prudemment/ADV sur/PREP la/DA falaise/N.", "extrêmement", "prudemment")],
 154: [a("[Les/DA scientifiques/N]S observent{observer|3p} régulièrement/ADV les/DA étoiles/N depuis/PREP l'/DA observatoire/N.", "régulièrement", "observent"),
       a("[Cette/DDE sculpture/N]Sf est{être|3s} particulièrement/ADV impressionnante/ADJ.", "particulièrement", "impressionnante"),
       a("[Les/DA abeilles/N]Sf butinent{butiner|3p} très/ADV paisiblement/ADV autour/PREP des/DA fleurs/N.", "très", "paisiblement")],
 155: [a("[Les/DA élèves/N]S relisent{relire|3p} attentivement/ADV leurs/DPO productions/N avant/PREP de/PREP les/PRP rendre/INF.", "attentivement", "relisent"),
       a("[Ce/DDE problème/N]S paraît{paraître|3s} vraiment/ADV difficile/ADJ à/PREP résoudre/INF.", "vraiment", "difficile"),
       a("[Le/DA navigateur/N]S dirigeait{diriger|3s|imp} remarquablement/ADV habilement/ADV son/DPO voilier/N entre/PREP les/DA récifs/N.", "remarquablement", "habilement")],
 156: [a("[Les/DA écureuils/N]S cachent{cacher|3p} souvent/ADV leurs/DPO provisions/N avant/PREP l'/DA hiver/N.", "souvent", "cachent"),
       a("[Cette/DDE cathédrale/N]Sf demeure{demeurer|3s} toujours/ADV majestueuse/ADJ malgré/PREP les/DA siècles/N.", "toujours", "demeure"),
       a("[Les/DA archéologues/N]S fouillaient{fouiller|3p|imp} extrêmement/ADV minutieusement/ADV le/DA site/N antique/ADJ.", "extrêmement", "minutieusement")],
 157: [a("[Les/DA pompiers/N]S interviennent{intervenir|3p} rapidement/ADV en/PREP quelques/DIND minutes/N après/PREP l'/DA alerte/N.", "rapidement", "interviennent"),
       a("[Ce/DDE sentier/N]S devient{devenir|3s} très/ADV dangereux/ADJ après/PREP les/DA fortes/ADJ pluies/N.", "très", "dangereux"),
       a("[Les/DA acteurs/N]S répétaient{répéter|3p|imp} particulièrement/ADV consciencieusement/ADV leurs/DPO répliques/N avant/PREP la/DA représentation/N.", "particulièrement", "consciencieusement")],
 158: [a("[Les/DA nageurs/N]S s'/PRP échauffent{s'échauffer|3p} systématiquement/ADV avant/PREP le/DA départ/N de/PREP la/DA course/N.", "systématiquement", "échauffent"),
       a("[Cette/DDE expérience/N]Sf semble{sembler|3s} vraiment/ADV étonnante/ADJ.", "vraiment", "étonnante"),
       a("[Les/DA jardiniers/N]S taillaient{tailler|3p|imp} très/ADV soigneusement/ADV les/DA rosiers/N au/DA printemps/N.", "très", "soigneusement")],
 159: [a("[Les/DA astronomes/N]S consultent{consulter|3p} attentivement/ADV leurs/DPO relevés/N avant/PREP chaque/DIND observation/N.", "attentivement", "consultent"),
       a("[Cette/DDE solution/N]Sf paraît{paraître|3s} assez/ADV efficace/ADJ.", "assez", "efficace"),
       a("[Les/DA alpinistes/N]S grimpaient{grimper|3p|imp} exceptionnellement/ADV lentement/ADV vers/PREP le/DA sommet/N enneigé/ADJ.", "exceptionnellement", "lentement")],
})

save("20", "Les classes grammaticales", "Indique précisément la classe grammaticale de tous les mots de ces phrases.", {
 200: ["[Ma/DPO cousine/N]Sf joue{jouer|3s} souvent/ADV au/DA basket/N avec/PREP ses/DPO amies/N.",
       "[Le/DA petit/ADJ écureuil/N]S grimpe{grimper|3s} rapidement/ADV dans/PREP le/DA grand/ADJ chêne/N.",
       "Demain/ADV, [nous/PRP]S préparerons{préparer|1p|fut} un/DI délicieux/ADJ gâteau/N pour/PREP mamie/N."],
 201: ["[Notre/DPO professeur/N]S explique{expliquer|3s} patiemment/ADV cette/DDE nouvelle/ADJ leçon/N.",
       "[Les/DA courageux/ADJ pompiers/N]S éteignent{éteindre|3p} rapidement/ADV un/DI incendie/N.",
       "Hier/ADV, [ils/PRP]S ont{retrouver|3p|pc|aux} retrouvé/PPA leurs/DPO fidèles/ADJ compagnons/N."],
 202: ["[Cette/DDE jeune/ADJ scientifique/N]Sf observe{observer|3s} attentivement/ADV les/DA étoiles/N.",
       "[Vous/PRP]S franchirez{franchir|2p|fut} bientôt/ADV ce/DDE long/ADJ pont/N suspendu/ADJ.",
       "[Les/DA visiteurs/N]S admirent{admirer|3p} souvent/ADV cette/DDE magnifique/ADJ cathédrale/N."],
 203: ["[Mon/DPO voisin/N]S cultive{cultiver|3s} plusieurs/DIND légumes/N dans/PREP son/DPO jardin/N.",
       "Demain/ADV, [nous/PRP]S découvrirons{découvrir|1p|fut} un/DI ancien/ADJ château/N.",
       "[Les/DA petits/ADJ hérissons/N]S avancent{avancer|3p} lentement/ADV sous/PREP les/DA buissons/N."],
 204: ["[La/DA talentueuse/ADJ violoniste/N]Sf interprète{interpréter|3s} brillamment/ADV ce/DDE morceau/N.",
       "[Nous/PRP]S avons{visiter|1p|pc|aux} visité/PPA plusieurs/DIND villages/N pendant/PREP nos/DPO vacances/N.",
       "Chaque/DIND printemps/N, [ces/DDE magnifiques/ADJ tulipes/N]Sf fleurissent{fleurir|3p} abondamment/ADV."],
 205: ["[Votre/DPO fidèle/ADJ chien/N]S retrouve{retrouver|3s} toujours/ADV son/DPO maître/N.",
       "[Les/DA jeunes/ADJ explorateurs/N]S traversaient{traverser|3p|imp} courageusement/ADV la/DA forêt/N.",
       "[Ce/DDE célèbre/ADJ écrivain/N]S publiera{publier|3s|fut} bientôt/ADV un/DI nouveau/ADJ roman/N."],
 206: ["[Le/DA vieux/ADJ marin/N]S racontait{raconter|3s|imp} souvent/ADV ses/DPO aventures/N.",
       "[Cette/DDE imposante/ADJ montagne/N]Sf domine{dominer|3s} toute/DIND la/DA vallée/N.",
       "[Vous/PRP]S apporterez{apporter|2p|fut} quelques/DIND délicieuses/ADJ pâtisseries/N pour/PREP nos/DPO invités/N."],
 207: ["[Ma/DPO meilleure/ADJ amie/N]Sf dessine{dessiner|3s} facilement/ADV des/DI paysages/N.",
       "[Les/DA élèves/N]S observeront{observer|3p|fut} attentivement/ADV cette/DDE expérience/N.",
       "Autrefois/ADV, [les/DA courageux/ADJ chevaliers/N]S protégeaient{protéger|3p|imp} le/DA royaume/N."],
 208: ["[Nos/DPO grands-parents/N]S cultivent{cultiver|3p} soigneusement/ADV leurs/DPO rosiers/N.",
       "[Le/DA jeune/ADJ astronaute/N]S contemplera{contempler|3s|fut} bientôt/ADV la/DA Terre/NP.",
       "Aujourd'hui/ADV, [elles/PRP]Sf préparent{préparer|3p} un/DI excellent/ADJ repas/N."],
 209: ["[Ces/DDE habiles/ADJ artisans/N]S fabriquent{fabriquer|3p} des/DI meubles/N en/PREP bois/N.",
       "[Nous/PRP]S avons{rencontrer|1p|pc|aux} rencontré/PPA plusieurs/DIND sympathiques/ADJ randonneurs/N.",
       "Demain/ADV, [ton/DPO petit/ADJ frère/N]S recevra{recevoir|3s|fut} un/DI magnifique/ADJ cadeau/N."],
})
