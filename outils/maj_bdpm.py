#!/usr/bin/env python3
"""Reconstruit bdpm.json depuis la base de données publique des médicaments (ANSM).

Fichiers officiels (mis à jour par l'ANSM, librement téléchargeables) :
  CIS_bdpm.txt        spécialités (dénomination, état de commercialisation)
  CIS_COMPO_bdpm.txt  composition (substances actives)
  CIS_GENER_bdpm.txt  groupes génériques (pour reconnaître le princeps)

Format produit (lu par medicaments.js > chargerBDPM) :
  noms : [nom commercial, substances jointes par « | », CIS de référence,
          1 si au moins une présentation est commercialisée, formes commercialisées jointes par « | »]
  dci  : [substance, CIS de référence, formes commercialisées jointes par « | »]
         (une entrée par substance vendue seule)

Usage :
  python3 outils/maj_bdpm.py                 télécharge puis écrit bdpm.json
  python3 outils/maj_bdpm.py --dossier DIR   utilise des fichiers déjà téléchargés
  python3 outils/maj_bdpm.py --verifier      n'écrit rien, affiche le bilan
Sort avec le code 2 (sans rien écrire) si la base téléchargée paraît incomplète.
"""
import argparse
import collections
import json
import os
import re
import sys
import tempfile
import unicodedata
import urllib.request

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CIBLE = os.path.join(RACINE, 'bdpm.json')
URL = 'https://base-donnees-publique.medicaments.gouv.fr/download/file/'
FICHIERS = ['CIS_bdpm.txt', 'CIS_COMPO_bdpm.txt', 'CIS_GENER_bdpm.txt']
MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
        'septembre', 'octobre', 'novembre', 'décembre']


def telecharger(dossier):
    for f in FICHIERS:
        req = urllib.request.Request(URL + f, headers={'User-Agent': 'Drill-maj-donnees'})
        with urllib.request.urlopen(req, timeout=120) as r, open(os.path.join(dossier, f), 'wb') as o:
            o.write(r.read())


def lire(dossier, f):
    brut = open(os.path.join(dossier, f), 'rb').read()
    try:
        txt = brut.decode('utf-8')
    except UnicodeDecodeError:
        txt = brut.decode('latin-1')
    for ligne in txt.splitlines():
        if ligne.strip():
            yield [c.strip() for c in ligne.split('\t')]


def sans_accent(s):
    return unicodedata.normalize('NFD', s).encode('ascii', 'ignore').decode()


def couper(den):
    """« AMOXICILLINE ARROW 500 mg, gélule » -> (« AMOXICILLINE ARROW », « 500 mg, gélule »)."""
    den = re.sub(r'\s+', ' ', den).strip()
    m = re.search(r',\s|\s(?=\d)', den)
    if not m:
        return den, ''
    if den[m.start()] == ',':
        return den[:m.start()].strip(), den[m.end():].strip()
    return den[:m.start()].strip(), den[m.start():].strip()


def forme(p):
    p = re.sub(r'\s*\([^()]*\)\s*$', '', p)            # précision finale entre parenthèses
    p = re.sub(r'(?<=[\d\s/])ml\b', 'mL', p)            # unité homogène
    p = re.sub(r'(?<=\d) POUR CENT\b', ' %', p, flags=re.I)
    return re.sub(r'\s+', ' ', p).strip(' ,')


SELS = ('chlorhydrate|dichlorhydrate|chlorure|bromure|bromhydrate|nitrate|maléate|acétate|fumarate|hémifumarate|'
        'tartrate|sulfate|furoate|phosphate|propionate|dipropionate|pivalate|carbonate|citrate|mésilate|succinate|'
        'bésilate|gluconate|énantate|valérate|décanoate|palmitate')
SEL_AVANT = re.compile(r"^(?:%s) (?:de |d')" % SELS)
SEL_APRES = re.compile(r' (?:base|anhydre|sodique|disodique|monosodique|potassique|calcique|trométamol|arginine|'
                       r'(?:mono|di|tri|hémi|sesqui)?hydratée?)$')


def substance(n):
    """Nom de la molécule sans le sel ni l'hydrate : « CHLORHYDRATE DE TRAMADOL » -> « tramadol »."""
    n = re.sub(r'\([^()]*\)', '', n.lower())
    n = re.sub(r'\s+', ' ', n).strip(' ,')
    n = SEL_AVANT.sub('', n)
    while True:
        m = SEL_APRES.sub('', n)
        if m == n:
            return n
        n = m


def construire(dossier):
    cis, ordre = {}, []
    for r in lire(dossier, 'CIS_bdpm.txt'):
        # Seules les autorisations actives (le fichier liste aussi les AMM abrogées, archivées ou retirées)
        if len(r) >= 7 and r[0].isdigit() and r[4].lower().startswith('autorisation active'):
            cis[r[0]] = r
            ordre.append(r[0])

    # Substances : par numéro de liaison, la fraction thérapeutique (FT) prime sur la substance active (SA)
    liaisons = collections.defaultdict(dict)
    for r in lire(dossier, 'CIS_COMPO_bdpm.txt'):
        if len(r) < 8 or r[0] not in cis:
            continue
        nom, nature, lien = substance(r[3]), r[6], r[7] or r[2]
        if not nom:
            continue
        prec = liaisons[r[0]].get(lien)
        if prec is None or (nature == 'FT' and prec[1] != 'FT'):
            liaisons[r[0]][lien] = (nom, nature)
    subs = {}
    for c, L in liaisons.items():
        vus = []
        for nom, _ in L.values():
            if nom not in vus:
                vus.append(nom)
        subs[c] = sorted(vus, key=sans_accent)

    princeps = set()
    if os.path.exists(os.path.join(dossier, 'CIS_GENER_bdpm.txt')):
        for r in lire(dossier, 'CIS_GENER_bdpm.txt'):
            if len(r) >= 4 and r[3] == '0':
                princeps.add(r[2])

    com = lambda c: cis[c][6].lower().startswith('commercialis')

    def reference(cs):
        """CIS dont on lira le RCP : princeps commercialisé, sinon le premier commercialisé, sinon le premier."""
        return next((c for c in cs if com(c) and c in princeps), None) or next((c for c in cs if com(c)), cs[0])

    def formes(cs):
        out = []
        for c in cs:
            if com(c):
                f = forme(couper(cis[c][1])[1])
                if f and f not in out:
                    out.append(f)
        return '|'.join(out)

    groupes = collections.OrderedDict()
    for c in ordre:
        nom = couper(cis[c][1])[0]
        if len(nom) >= 3 and c in subs:
            groupes.setdefault(nom, []).append(c)

    noms = []
    for nom, cs in groupes.items():
        s = []
        for c in cs:
            for x in subs[c]:
                if x not in s:
                    s.append(x)
        noms.append([nom, '|'.join(sorted(s, key=sans_accent)), reference(cs),
                     1 if any(com(c) for c in cs) else 0, formes(cs)])

    par_dci = collections.OrderedDict()
    for c in ordre:
        if len(subs.get(c, [])) == 1:
            par_dci.setdefault(subs[c][0], []).append(c)
    dci = [[d, reference(cs), formes(cs)] for d, cs in par_dci.items()]

    noms.sort(key=lambda x: sans_accent(x[0]).upper())
    dci.sort(key=lambda x: sans_accent(x[0]))
    return noms, dci


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dossier', help='fichiers BDPM déjà téléchargés')
    ap.add_argument('--verifier', action='store_true', help="n'écrit rien")
    ap.add_argument('--date', help='date affichée (par défaut : mois en cours)')
    a = ap.parse_args()

    with tempfile.TemporaryDirectory() as tmp:
        dossier = a.dossier or tmp
        if not a.dossier:
            telecharger(dossier)
        noms, dci = construire(dossier)

    ancien = json.load(open(CIBLE, encoding='utf-8')) if os.path.exists(CIBLE) else {'noms': [], 'dci': []}
    n0, d0 = len(ancien['noms']), len(ancien['dci'])
    print(f'spécialités : {n0} -> {len(noms)} ; substances : {d0} -> {len(dci)}')

    # Garde-fous : une base tronquée ou un format changé ne doit jamais remplacer la bonne
    temoins = ['DOLIPRANE', 'CLAMOXYL', 'AUGMENTIN', 'FLAGYL', 'ADVIL']
    presents = {x[0] for x in noms}
    manquent = [t for t in temoins if t not in presents]
    if len(noms) < 0.85 * n0 or len(dci) < 0.85 * d0 or len(noms) < 5000 or manquent:
        print('Base incomplète ou format inattendu : rien n’est écrit.', 'Manquent :', manquent, file=sys.stderr)
        sys.exit(2)

    anc_noms = {x[0]: x for x in ancien['noms']}
    nouv = [x[0] for x in noms if x[0] not in anc_noms]
    partis = [k for k in anc_noms if k not in presents]
    print(f'nouvelles spécialités : {len(nouv)} ; disparues : {len(partis)}')
    for k in nouv[:15]:
        print('  +', k)
    for k in partis[:15]:
        print('  -', k)

    if a.verifier:
        return
    import datetime
    auj = datetime.date.today()
    date = a.date or f'{MOIS[auj.month - 1]} {auj.year}'
    sortie = {'date': date, 'source': 'Base de données publique des médicaments (ANSM)', 'noms': noms, 'dci': dci}
    contenu_neuf = json.dumps({**sortie, 'date': ''}, ensure_ascii=False, sort_keys=True)
    contenu_ancien = json.dumps({**ancien, 'date': ''}, ensure_ascii=False, sort_keys=True)
    if contenu_neuf == contenu_ancien:
        print('Aucun changement dans la base.')
        return
    with open(CIBLE, 'w', encoding='utf-8') as f:
        json.dump(sortie, f, ensure_ascii=False, separators=(',', ':'))
    print('bdpm.json écrit (' + date + ').')


if __name__ == '__main__':
    main()
