# Compléments d'annotation (01/12) pour que chaque longueur de phrase ait assez d'exercices :
#  A. épithètes, attributs, compléments du nom dans des phrases MOYENNES (notions 11, 13, 22) ;
#  B. classes de tous les mots + réécriture au genre opposé (notion 04, phrases courtes et longues) ;
#  C. adverbe et mot complété (notion 15, phrases longues).
# À lancer après tools/annot_longues.py. Le texte des phrases n'est jamais modifié (contrôlé).
import json, re, sys
sys.path.insert(0, 'tools')
GROUPS = [
 ('s1-03-montagne-1', 13, [('étroit','EPI')]),
 ('s1-03-montagne-1', 24, [('à travers une/DI forêt sombre et épaisse','CCL'),('sombre','EPI'),('épaisse','EPI')]),
 ('s1-05-bufflon-blanc-1', 6, [('vieux','EPI'),('un/DI long moment','CCT'),('long','EPI')]),
 ('s1-05-bufflon-blanc-1', 10, [('vieux','EPI')]),
 ('s1-06-bufflon-blanc-2', 12, [('pauvres','EPI'),('sourdes','EPI')]),
 ('s1-06-bufflon-blanc-2', 9, [('Le/DA lendemain matin','CCT'),('de printemps','CDN'),('autour de la/DA ferme','CCL')]),
 ('s1-07-homme-pierres-1', 6, [('de fonte','CDN')]),
 ('s1-09-dix-soleils-1', 3, [('La/DA nuit','CCT'),('sur les/DA branches du/DA grand arbre','CCL'),('du/DA grand arbre','CDN'),('grand','EPI')]),
 ('s1-09-dix-soleils-1', 6, [('grand','EPI'),('de jade','CDN'),('du/DA mûrier','CDN')]),
 ('s1-11-canard-1', 11, [('grand et laid','ATT')]),
 ('s1-12-canard-2', 1, [('grand','EPI'),('sauvages','EPI')]),
 ('s1-12-canard-2', 4, [('vieille','EPI')]),
 ('s1-12-canard-2', 11, [('pauvre','EPI'),('glaciales','EPI')]),
 ('s1-12-canard-2', 15, [('jolis','EPI')]),
 ('s1-15-cyrano-1', 2, [('jolies','ATT')]),
 ('s1-16-cyrano-2', 9, [('rouge','EPI'),('noire','EPI')]),
 ('s1-14-riquet-2', 2, [('grosse','EPI'),('sous le/DA nez de Papillonne','CCL'),('de Papillonne','CDN')]),
 ('s1-18-six-aveugles', 8, [('impatiente','EPI')]),
 ('s1-14-riquet-2', 20, [('longue','EPI')]),
 ('s1-15-cyrano-1', 20, [('petit','EPI')]),
]
# B. (fichier, phrase, [(mot sans classe, classe)… dans l'ordre], réécriture au genre opposé)
GENRE = [
 ('s1-03-montagne-1', 17, [('étudiant','N'),('trempé','ADJ'),("jusqu'",'PREP'),('à','PREP'),('os','N')], "L'étudiante est trempée jusqu'à l'os."),
 ('s1-03-montagne-1', 19, [('vieil','ADJ'),('homme','N'),('yeux','N'),('tristes','ADJ'),('lui','PRP')], 'Une vieille femme aux yeux tristes lui ouvre.'),
 ('s1-03-montagne-1', 21, [('vieillard','N')], 'La vieille soupire.'),
 ('s1-03-montagne-1', 34, [('jeune','ADJ'),('homme','N'),('dans','PREP'),('brouillard','N')], 'La jeune femme disparaît dans le brouillard.'),
 ('s1-03-montagne-1', 30, [('étudiant','N')], "L'étudiante sursaute."),
 ('s1-11-canard-1', 21, [('pauvre','ADJ'),('canard','N'),('ne','ADV'),('où','ADV'),('aller','INF')], 'La pauvre cane ne savait où aller.'),
 ('s1-12-canard-2', 14, [('vilain','ADJ'),('petit','ADJ'),('canard','N'),('cœur','N'),('battre','INF')], 'La vilaine petite cane sentit son cœur battre.'),
 ('s1-13-riquet-1', 22, [('petite','ADJ'),('fille','N'),('damoiselle','N')], 'Le petit garçon devint damoiseau.'),
 ('s1-01-princesse-desert-1', 9, [('roi','N'),('jeter','INF'),('fille','N'),('en','PREP'),('prison','N')], 'La reine fit jeter son fils en prison.'),
 ('s1-01-princesse-desert-1', 2, [('souverain','N'),('grandes','ADJ'),('filles','N'),('à','PREP'),('qui','PRR'),('temps','N'),('morale','N')], 'La souveraine avait trois grands fils, à qui elle faisait tout le temps la morale.'),
 ('s1-02-princesse-desert-2', 5, [('princesse','N'),('se','PRP'),('à','PREP'),('rire','INF'),('si','ADV'),('heureuse','ADJ'),('de','PREP'),("n'",'ADV'),('avoir','INF'),('trahi','PPA'),('convictions','N')], "Le prince se mit à rire, si heureux de n'avoir jamais trahi ses convictions."),
 ('s1-09-dix-soleils-1', 4, [('jour','N'),('Impératrice','N'),('fils','N'),('dans','PREP'),('eaux','N'),('de','PREP'),('Tanggu','NP'),('chacun','PRO'),('afin','CSU?'),("qu'",'CSU?'),("d'",'PREP'),('clarté','N'),('étincelante','ADJ')], "Le jour, l'Empereur lavait ses fils dans les eaux de Tanggu, il les nettoyait chacun très proprement afin qu'ils brillent d'une clarté étincelante."),
 ('s1-05-bufflon-blanc-1', 3, [('même','ADJ'),('jour','N'),('fermier','N'),('inquiet','ADJ'),("d'",'PREP'),('aller','INF'),('consulter','INF'),('sage','N'),('qui','PRR'),('près','PREP?'),('Pic','NP'),('Cigognes','NP'),('milieu','N'),('brumes','N')], "Le même jour, la fermière très inquiète décide d'aller consulter le sage qui vit près du Pic des Cigognes, au milieu des brumes."),
 ('s1-14-riquet-2', 13, [('comte','N'),('lui','PRP'),('fleurette','N'),('et','CCO'),('avec','PREP'),('lui','PRP'),('princesse','N'),('de','PREP?'),('mieux','ADV'),('en','PREP?'),('mieux','ADV')], 'La comtesse lui contait fleurette et, avec elle, le prince parlait de mieux en mieux.'),
 ('s1-17-coyote-soleil', 13, [('femme','N'),('se','PRP'),('à','PREP'),('côté','N?'),('de','PREP'),('lui','PRP'),('et','CCO'),("s'",'PRP'),('à','PREP'),('tour','N')], "Son mari rentra, se coucha à côté d'elle et s'endormit à son tour."),
 ('s1-05-bufflon-blanc-1', 16, [('Sans','PREP'),('plus','ADV'),('attendre','INF'),('Lu','NP'),('fils','N'),('aîné','ADJ'),('de','PREP'),('Li','NP'),('se','PRP'),('en','PREP'),('marche','N'),('en','PREP'),('direction','N'),('Pic','NP'),('Cigognes','NP')], 'Sans plus attendre, Lu, la fille aînée de Li, se met en marche en direction du Pic des Cigognes.'),
 ('s1-03-montagne-1', 6, [('Et','CCO'),('puis','ADV'),('se','PRP'),('berceuse','N'),('que','PRR'),('lui','PRP'),('mère','N'),("lorsqu'",'CSU'),('tout','ADV'),('petit','ADJ')], "Et puis elle se rappelle une berceuse que lui chantait son père, lorsqu'elle était toute petite."),
]
# C. (fichier, phrase, adverbe, mot complété)
ADV = [
 ('s1-05-bufflon-blanc-1', 2, 'entièrement', 'blanc'),
 ('s1-05-bufflon-blanc-1', 3, 'très', 'inquiet'),
 ('s1-10-dix-soleils-2', 5, 'lentement', 'tira'),
 ('s1-09-dix-soleils-1', 4, 'proprement', 'nettoyait'),
 ('s1-09-dix-soleils-1', 11, 'ainsi', 'profitait'),
 ('s1-10-dix-soleils-2', 16, 'ensuite', 'reprit'),
 ('s1-05-bufflon-blanc-1', 18, 'désormais', 'envahit'),
 ('s1-07-homme-pierres-1', 4, 'toujours', 'arrivait'),
 ('s1-11-canard-1', 5, 'partout', 'regardaient'),
 ('s1-06-bufflon-blanc-2', 16, 'enfin', 'ouvrent'),
 ('s1-10-dix-soleils-2', 4, 'aussitôt', 'mirent'),
]
LABELS = r'(?:Sf|S|COD|COI|ATT|CCL|CCT|CCM|CC|CDN|EPI|GV|APP)'
def strip(s):
    s = re.sub(r'\]' + LABELS, '', s).replace('[', '')
    s = re.sub(r'\{[^}]*\}', '', s)
    s = re.sub(r"/[A-Z]+\??", '', s)
    return re.sub(r"'\s+", "'", s)
def wrap(s, sub, lab):
    if lab == 'EPI':
        m = [x for x in re.finditer(r'(?<![\w/])' + re.escape(sub) + r'(?![\w/{])', s) if not s[x.end():].startswith(']EPI')]
        if not m: raise ValueError(f'introuvable « {sub} »')
        k = m[0].start()
    else:
        ks = [m.start() for m in re.finditer(re.escape(sub), s) if not s[m.end():].startswith(']' + lab)]
        if not ks: raise ValueError(f'introuvable « {sub} »')
        k = ks[0]
    return s[:k] + '[' + sub + ']' + lab + s[k + len(sub):]
SUBJ = {'je', "j'", 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles'}
WORD = re.compile(r"[A-Za-zÀ-ÖØ-öø-ÿœŒ0-9-]+'?")
def tag_all(s, expected):
    out, i, todo = [], 0, list(expected)
    while i < len(s):
        c = s[i]
        if c == '{':
            j = s.index('}', i); out.append(s[i:j + 1]); i = j + 1; continue
        if c == ']':
            m = re.match(r'\]' + LABELS, s[i:]); out.append(m.group(0)); i += len(m.group(0)); continue
        if c == '/':
            m = re.match(r'/[A-Z]+\??', s[i:]); out.append(m.group(0)); i += len(m.group(0)); continue
        m = WORD.match(s, i)
        if not m: out.append(c); i += 1; continue
        w = m.group(0)
        if not w.endswith("'") and "'" in w:  # jusqu'à : on coupe après l'apostrophe
            w = w[:w.index("'") + 1]
        j = i + len(w); nxt = s[j:j + 1]
        alone_subj = w.lower() in SUBJ and s[i - 1:i] == '[' and re.match(r'\]Sf?', s[j:])
        if nxt in ('/', '{') or alone_subj:
            out.append(w); i = j; continue
        if not todo: raise ValueError(f'mot sans classe non prévu : « {w} »')
        ew, et = todo.pop(0)
        if ew != w: raise ValueError(f'attendu « {ew} », trouvé « {w} »')
        out.append(w + '/' + et + (' ' if w.endswith("'") and nxt not in (' ', '') else ''))
        i = j
    if todo: raise ValueError(f'mots prévus non trouvés : {todo}')
    return ''.join(out)
files, errors = {}, []
def get(name):
    if name not in files: files[name] = json.load(open(f'corpus/textes/{name}.json'))
    return files[name]
for name, i, groups in GROUPS:
    ph = get(name)['phrases'][i]; s0 = ph['phrase']; s = s0
    try:
        for sub, lab in groups: s = wrap(s, sub, lab)
        assert strip(s) == strip(s0), 'texte modifié'
        ph['phrase'] = s
    except Exception as e: errors.append(f'{name}#{i} : {e}')
for name, i, exp, vers in GENRE:
    ph = get(name)['phrases'][i]; s0 = ph['phrase']
    try:
        s = tag_all(s0, exp)
        assert strip(s) == strip(s0), f'texte modifié : {strip(s)} / {strip(s0)}'
        ph['phrase'] = s; ph['vers'] = {'type': 'genre', 'phrase': vers}
    except Exception as e: errors.append(f'{name}#{i} : {e}')
for name, i, mot, comp in ADV:
    ph = get(name)['phrases'][i]
    ph['adverbe'] = {'mot': mot, 'complète': comp}
    if (name, i) == ('s1-05-bufflon-blanc-1', 2): ph['phrase'] = ph['phrase'].replace('entièrement/ADV blanc]ATT', 'entièrement/ADV blanc/ADJ]ATT')
for name, d in files.items():
    with open(f'corpus/textes/{name}.json', 'w') as f: json.dump(d, f, ensure_ascii=False, indent=2); f.write('\n')
print('\n'.join(errors) or f'{len(GROUPS)} phrases moyennes, {len(GENRE)} phrases genre, {len(ADV)} adverbes')
