# Annotation des fonctions dans les phrases longues des tapuscrits (réglage « Support : phrases longues »).
# Chaque entrée : (fichier, n° de phrase (0 = première), [(texte exact à entourer, étiquette, occurrence)], fonctions complètes ?)
# Les groupes extérieurs sont posés avant les groupes intérieurs. Le script vérifie que le texte ne change pas.
import json, re, sys
SPEC = [
 ('s1-01-princesse-desert-1', 2, [('trois/DNU grandes filles','COD'),('grandes','EPI'),('tout/DIND? le/DA temps','CCT'),('la/DA morale','COD')], False),
 ('s1-01-princesse-desert-1', 7, [('les/DA sourcils','COD'),('des/DI éclairs','COD'),('de rage','CC')], True),
 ('s1-02-princesse-desert-2', 0, [('de prison','CDN'),('son/DPO endurance, sa/DPO témérité et son/DPO goût de la/DA simplicité','COD'),('de la/DA simplicité','CDN')], True),
 ('s1-02-princesse-desert-2', 17, [('Dans une/DI pièce de leur/DPO maison','CCL'),('de leur/DPO maison','CDN'),('de sages','CDN'),('le/DA roi','COD')], True),
 ('s1-03-montagne-1', 35, [('des/DI parois lisses','COD'),('lisses','EPI'),('à travers pierrailles et nuages','CCL')], False),
 ('s1-04-montagne-2', 17, [('la/DA forêt','COD'),('vers le/DA pied de la/DA Montagne','CCL'),('de la/DA Montagne','CDN'),('à la/DA tombée du/DA jour','CCT'),('du/DA jour','CDN'),('à la/DA ferme isolée de son/DPO premier hôte','CCL'),('isolée','EPI'),('de son/DPO premier hôte','CDN'),('premier','EPI')], True),
 ('s1-04-montagne-2', 19, [('Dans la/DA cour','CCL'),('jeune','EPI'),('de soie','CDN'),('fanée','EPI'),('du/DPA grain','COD'),('aux/DA poulets','COI')], True),
 ('s1-05-bufflon-blanc-1', 0, [('Dans cette/DDE petite ferme au/DA bord de la/DA rivière des/DA Perles','CCL'),('petite','EPI'),('de la/DA rivière des/DA Perles','CDN'),('des/DA Perles','CDN'),('au/DA pied du/DA mont Nanling','CCL'),('du/DA mont Nanling','CDN'),('des/DI buffles noirs','COD'),('noirs','EPI')], True),
 ('s1-05-bufflon-blanc-1', 1, [('une/DI nuit de pleine lune','CCT'),('de pleine lune','CDN'),('pleine','EPI'),('effaré','EPI'),('des/DA habitants du/DA village','CDN'),('du/DA village','CDN'),('noire','EPI'),('de la/DA ferme de Li','CDN'),('de Li','CDN'),('blanc','EPI')], False),
 ('s1-05-bufflon-blanc-1', 2, [('de sa/DPO queue','CDN'),('entièrement/ADV blanc','ATT')], False),
 ('s1-05-bufflon-blanc-1', 3, [('Le/DA même jour','CCT'),('même','EPI'),('très/ADV inquiet','EPI'),('près du/DA Pic des/DA Cigognes','CCL'),('des/DA Cigognes','CDN'),('au/DA milieu des/DA brumes','CCL'),('des/DA brumes','CDN')], False),
 ('s1-05-bufflon-blanc-1', 8, [('étranges','EPI'),('gris','EPI')], False),
 ('s1-05-bufflon-blanc-1', 11, [('Le/DA lendemain matin','CCT'),('à tout/DIND? le/DA village','COI'),('blanc','EPI'),('un/DI bon présage','ATT'),('bon','EPI')], False),
 ('s1-05-bufflon-blanc-1', 16, [('en direction du/DA Pic des/DA Cigognes','CCL'),('du/DA Pic des/DA Cigognes','CDN'),('des/DA Cigognes','CDN')], False),
 ('s1-05-bufflon-blanc-1', 19, [('au/DA petit matin','CCT'),('petit','EPI'),("dans l'/DA herbe fraîche du/DA jardin",'CCL'),('fraîche','EPI'),('du/DA jardin','CDN')], False),
 ('s1-06-bufflon-blanc-2', 0, [('Une/DI semaine plus tard/ADV','CCT'),('au/DA loin','CCL'),('des/DI roulements menaçants','COD'),('menaçants','EPI'),('de fumée','CDN'),('le/DA ciel de la/DA vallée','COD'),('de la/DA vallée','CDN')], True),
 ('s1-06-bufflon-blanc-2', 6, [('égarés','EPI'),('à travers des/DI champs saccagés','CCL'),('saccagés','EPI'),("en quête d'un/DI brin d'herbe ou d'un/DI refuge",'CC'),("d'herbe",'CDN')], True),
 ('s1-06-bufflon-blanc-2', 8, [('Par une/DI nuit de pleine lune','CCT'),('de pleine lune','CDN'),('pleine','EPI'),('derniers','EPI'),('de tambours','CDN'),('dans le/DA silence étoilé','CCL'),('étoilé','EPI')], False),
 ('s1-06-bufflon-blanc-2', 15, [('la/DA source du/DA parfum','COD'),('du/DA parfum','CDN')], False),
 ('s1-06-bufflon-blanc-2', 21, [('de la/DA vallée','CDN'),('une/DI tasse de thé','COD'),('de thé','CDN')], False),
 ('s1-07-homme-pierres-1', 1, [('Dès le/DA matin','CCT'),('entières','EPI'),('sur les/DA gradins de bois','CCL'),('de bois','CDN')], False),
 ('s1-07-homme-pierres-1', 3, [('Pour les/PRP faire patienter','CC'),('en chœur et dans la/DA langue du/DA pays','CCM'),('du/DA pays','CDN'),('la/DA chanson de Ruper','COD'),('de Ruper','CDN')], False),
 ('s1-07-homme-pierres-1', 7, [('énorme','EPI'),('de la/DA remorque','CCL'),('dans la/DA terre','CCL'),('avec un/DI bruit sourd et profond','CCM'),('sourd','EPI'),('profond','EPI')], True),
 ('s1-08-homme-pierres-2', 23, [('À la/DA fin','CCT'),('de ses/DPO bras','CDN')], False),
 ('s1-08-homme-pierres-2', 24, [('Cinq/DNU ans plus tard/ADV exactement/ADV','CCT'),('à la/DA même heure','CCT'),('sa/DPO mobylette','COD'),('dans la/DA cour de Ruper Oaza','CCL'),('de Ruper Oaza','CDN')], False),
 ('s1-09-dix-soleils-1', 4, [('Le/DA jour','CCT'),('ses/DPO fils','COD'),('dans les/DA eaux de Tanggu','CCL'),('de Tanggu','CDN'),('très/ADV proprement/ADV','CCM')], False),
 ('s1-09-dix-soleils-1', 5, [('de Tanggu','CDN'),('bouillantes','ATT')], False),
 ('s1-09-dix-soleils-1', 8, [('Au/DA chant du/DA coq de jade','CCT'),('du/DA coq de jade','CDN'),('de jade','CDN'),('un/DI char doré mené par six/DNU dragons','COD'),('doré','EPI'),("l'/DA? un de ses/DPO fils",'COD'),('dans le/DA ciel','CCL')], True),
 ('s1-09-dix-soleils-1', 9, [("d'est en ouest",'CCL'),('éblouissante','EPI'),('endormi','EPI')], False),
 ('s1-09-dix-soleils-1', 11, [("Depuis des/DI dizaines de milliers d'années",'CCT'),('de la/DA douce lumière des/DA soleils','COI'),('douce','EPI'),('des/DA soleils','CDN')], True),
 ('s1-10-dix-soleils-2', 0, [("Sous l'/DA effet des/DA rayons décuplés des/DA soleils",'CC'),('des/DA rayons décuplés des/DA soleils','CDN'),('décuplés','EPI'),('des/DA soleils','CDN')], True),
 ('s1-10-dix-soleils-2', 3, [('à Yi','COI'),('un/DI arc rouge magnifique et un/DI carquois de flèches magiques toutes blanches','COD'),('rouge','EPI'),('magnifique','EPI'),('de flèches magiques toutes blanches','CDN'),('magiques','EPI'),('à maintes reprises','CCT')], False),
 ('s1-10-dix-soleils-2', 5, [('lentement/ADV','CCM'),('une/DI flèche blanche','COD'),('blanche','EPI'),('de son/DPO carquois','CCL'),('sur son/DPO grand arc rouge','CCL'),('grand','EPI'),('rouge','EPI'),("l'/DA? un des/DA soleils",'COD')], False),
 ('s1-10-dix-soleils-2', 7, [('Au/DA cours de sa/DPO chute','CCT'),('de sa/DPO chute','CDN'),('immense','EPI'),('doré','EPI'),('à trois/DNU pattes','CDN')], False),
 ('s1-10-dix-soleils-2', 12, [('À cet/DDE instant','CCT'),('la/DA situation','COD'),('la/DA fuite','COD'),("de part et d'autre du/DA firmament",'CCL')], True),
 ('s1-10-dix-soleils-2', 13, [('les/DA unes après les/DA autres','CCM'),("de la/DA corde de l'/DA arc",'CCL'),("de l'/DA arc",'CDN')], True),
 ('s1-10-dix-soleils-2', 17, [('sur Terre','CCL'),('verte','EPI'),('dans les/DA champs','CCL'),('sur les/DA rives des/DA ruisseaux','CCL'),('des/DA ruisseaux','CDN'),('une/DI vie heureuse','COD'),('heureuse','EPI')], False),
 ('s1-12-canard-2', 8, [('de la/DA forêt','CDN'),('jaunes et brunes','ATT')], False),
 ('s1-12-canard-2', 12, [('un/DI vacarme épouvantable','COD'),('épouvantable','EPI'),('leurs/DPO larges ailes','COD'),('larges','EPI'),('des/DA froids marécages','CCL'),('froids','EPI'),('vers des/DI contrées plus chaudes','CCL'),('plus chaudes','EPI')], True),
 ('s1-16-cyrano-2', 3, [('Tous/DIND? les/DA jours','CCT'),('des/DI lettres de silence et de beauté','COD'),('de silence et de beauté','CDN')], False),
 ('s1-17-coyote-soleil', 3, [('Là','CCL'),('la/DA Terre','COD'),('pendant le/DA jour','CCT'),('pendant la/DA nuit','CCT')], True),
 ('s1-17-coyote-soleil', 4, [("dès l'/DA aube jusqu'au/DA crépuscule",'CCT')], True),
 ('s1-17-coyote-soleil', 13, [('à côté de lui','CCL')], False),
 ('s1-17-coyote-soleil', 15, [('le/DA soleil','COD'),('à ses/DPO amis et au/DA chef de la/DA tribu','COI'),('de la/DA tribu','CDN')], False),
 ('s1-17-coyote-soleil', 18, [('le/DA soleil','COD')], False),
 ('s1-18-six-aveugles', 4, [("auprès de l'/DA éléphant",'CCL'),('pour le/PRP sentir et le/PRP toucher','CC')], False),
 ('s1-18-six-aveugles', 6, [("vers l'/DA animal",'CCL'),('entre ses/DPO mains','CCL'),('la/DA trompe ondulante','COD'),('ondulante','EPI')], True),
]
strip = lambda s: re.sub(r'\](?:Sf|S|COD|COI|ATT|CCL|CCT|CCM|CC|CDN|EPI|GV|APP)', '', s).replace('[', '')
errors = []
for name, i, groups, full in SPEC:
    f = f'corpus/textes/{name}.json'; d = json.load(open(f)); ph = d['phrases'][i]; s0 = ph['phrase']; s = s0
    for sub, lab in groups:
        # occurrence : la première qui n'est pas déjà directement entourée par ce même groupe
        k = s.find(sub)
        if k < 0: errors.append(f'{name}#{i}: introuvable « {sub} »'); continue
        if s.count(sub) > 1 and lab not in ('EPI',):
            # plusieurs occurrences : on prend celle qui n'est pas déjà annotée avec ce label
            ks = [m.start() for m in re.finditer(re.escape(sub), s)]
            ks = [x for x in ks if not s[x + len(sub):].startswith(']' + lab)]
            k = ks[0]
        if lab == 'EPI':
            # un adjectif seul : mot entier, non déjà annoté
            m = [x for x in re.finditer(r'(?<![\w/])' + re.escape(sub) + r'(?![\w/{])', s) if not s[x.end():].startswith(']EPI')]
            if not m: errors.append(f'{name}#{i}: épithète introuvable « {sub} »'); continue
            k = m[0].start()
        s = s[:k] + '[' + sub + ']' + lab + s[k + len(sub):]
    if strip(s) != strip(s0): errors.append(f'{name}#{i}: le texte a changé'); continue
    ph['phrase'] = s
    if full: ph['fonctions'] = True
    json.dump(d, open(f, 'w'), ensure_ascii=False, indent=2); open(f, 'a').write('\n')
print('\n'.join(errors) or f'{len(SPEC)} phrases annotées')
