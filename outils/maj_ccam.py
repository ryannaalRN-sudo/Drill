#!/usr/bin/env python3
"""Met à jour les tarifs de ccam-dentaire.json depuis le fichier officiel de la CCAM (Assurance Maladie).

Le site ameli bloque les téléchargements automatiques : le fichier est déposé à la main
dans donnees/ccam/ (Excel .xlsx/.xls, CSV, ou le .zip tel que téléchargé), puis
GitHub Actions lance ce script, les tests, et publie.

  python3 outils/maj_ccam.py donnees/ccam/CCAM_V85.xlsx [--version V85] [--date 01/01/2027] [--verifier]

- Ne touche qu'aux tarifs des 685 actes bucco-dentaires déjà connus (libellés et familles inchangés).
- Prend la colonne « Tarif secteur 1 / OPTAM » (tarifs opposables) ; à défaut, la colonne
  numérique qui correspond le mieux aux tarifs actuels.
- Refuse d'écrire (code 2) si le fichier ne ressemble pas à la CCAM : trop peu d'actes
  retrouvés, ou des tarifs incohérents avec les actuels.
- Met à jour CCAM_VERSION et CCAM_DATE dans index.html (affichés dans Codage express).
"""
import argparse
import csv
import datetime
import io
import json
import os
import re
import statistics
import sys
import zipfile

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JSON_CCAM = os.path.join(RACINE, 'ccam-dentaire.json')
INDEX = os.path.join(RACINE, 'index.html')
CODE = re.compile(r'^[A-Z]{4}\d{3}$')


def cellule(v):
    if v is None:
        return ''
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    return str(v).strip()


def lignes_csv(brut):
    for enc in ('utf-8-sig', 'cp1252', 'latin-1'):
        try:
            txt = brut.decode(enc)
            break
        except UnicodeDecodeError:
            continue
    sep = max(';\t,|', key=txt[:5000].count)
    return [[c.strip() for c in r] for r in csv.reader(io.StringIO(txt), delimiter=sep)]


def lignes_xlsx(brut):
    import openpyxl
    wb = openpyxl.load_workbook(io.BytesIO(brut), read_only=True, data_only=True)
    out = []
    for ws in wb.worksheets:
        out.extend([cellule(v) for v in r] for r in ws.iter_rows(values_only=True))
    return out


def lignes_xls(brut):
    import xlrd
    wb = xlrd.open_workbook(file_contents=brut)
    out = []
    for ws in wb.sheets():
        out.extend([cellule(v) for v in ws.row_values(i)] for i in range(ws.nrows))
    return out


def lire(chemin):
    brut = open(chemin, 'rb').read()
    ext = os.path.splitext(chemin)[1].lower()
    if ext == '.zip':
        z = zipfile.ZipFile(io.BytesIO(brut))
        noms = [n for n in z.namelist() if os.path.splitext(n)[1].lower() in ('.xlsx', '.xls', '.csv', '.txt')]
        if not noms:
            raise SystemExit('Archive sans fichier Excel ou CSV.')
        noms.sort(key=lambda n: ('.xlsx', '.xls', '.csv', '.txt').index(os.path.splitext(n)[1].lower()))
        return lire_brut(z.read(noms[0]), os.path.splitext(noms[0])[1].lower())
    return lire_brut(brut, ext)


def lire_brut(brut, ext):
    if ext == '.xlsx' or brut[:2] == b'PK':
        return lignes_xlsx(brut)
    if ext == '.xls' or brut[:4] == b'\xd0\xcf\x11\xe0':
        return lignes_xls(brut)
    return lignes_csv(brut)


def nombre(s):
    s = str(s).replace(' ', '').replace('€', '').replace(' ', '').strip()
    if not s:
        return None
    if ',' in s and '.' in s:
        s = s.replace('.', '').replace(',', '.')
    else:
        s = s.replace(',', '.')
    try:
        return round(float(s), 2)
    except ValueError:
        return None


def analyser(lignes, actuels):
    # Colonne du code : celle où l'on trouve le plus de codes CCAM
    compte = {}
    for r in lignes:
        for i, v in enumerate(r):
            if CODE.match(v):
                compte[i] = compte.get(i, 0) + 1
    if not compte:
        raise SystemExit('Aucun code CCAM trouvé dans le fichier.')
    col_code = max(compte, key=compte.get)

    # En-tête : dernière ligne avant le premier code qui contient « tarif »
    entete, debut = [], 0
    for k, r in enumerate(lignes):
        if len(r) > col_code and CODE.match(r[col_code]):
            debut = k
            break
        if any('tarif' in v.lower() for v in r):
            entete = [v.lower() for v in r]
    col_act = next((i for i, h in enumerate(entete) if h.startswith('activit')), None)
    col_phase = next((i for i, h in enumerate(entete) if h.startswith('phase')), None)

    # Une ligne par code : activité 1 et phase 0 de préférence
    par_code = {}
    for r in lignes[debut:]:
        if len(r) <= col_code or not CODE.match(r[col_code]):
            continue
        c = r[col_code]
        rang = 0
        if col_act is not None and col_act < len(r) and r[col_act] not in ('', '1'):
            rang += 2
        if col_phase is not None and col_phase < len(r) and r[col_phase] not in ('', '0'):
            rang += 1
        if c not in par_code or rang < par_code[c][0]:
            par_code[c] = (rang, r)

    # Colonne du tarif
    def accord(i):
        ok = n = 0
        for c, p in actuels.items():
            if p is None or c not in par_code:
                continue
            r = par_code[c][1]
            v = nombre(r[i]) if i < len(r) else None
            n += 1
            ok += v is not None and abs(v - p) < 0.005
        return ok / n if n else 0

    candidates = [i for i, h in enumerate(entete) if 'tarif' in h and i != col_code]
    opposables = [i for i in candidates if re.search(r'secteur 1|optam|opposable', entete[i])
                  and not re.search(r'hors|non adh|secteur 2', entete[i])]
    if opposables:
        col_tarif = opposables[0]
    elif candidates:
        col_tarif = max(candidates, key=accord)
    else:
        largeur = max(len(r) for _, r in par_code.values())
        col_tarif = max((i for i in range(largeur) if i != col_code), key=accord)
    return par_code, col_tarif, accord(col_tarif), entete[col_tarif] if col_tarif < len(entete) else f'colonne {col_tarif + 1}'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('fichier')
    ap.add_argument('--version', help='ex. V85 (sinon lu dans le nom du fichier)')
    ap.add_argument('--date', help="date d'application, ex. 01/01/2027 (sinon : aujourd'hui)")
    ap.add_argument('--verifier', action='store_true', help="n'écrit rien")
    a = ap.parse_args()

    liste = json.load(open(JSON_CCAM, encoding='utf-8'))
    actuels = {x['c']: x['p'] for x in liste}
    par_code, col, taux, nom_col = analyser(lire(a.fichier), actuels)

    trouves = [c for c in actuels if c in par_code]
    print(f'Colonne des tarifs : « {nom_col} » ; tarifs identiques aux actuels : {taux:.0%}')
    print(f'Actes dentaires retrouvés : {len(trouves)} / {len(actuels)}')

    changes, ratios = [], []
    for x in liste:
        if x['c'] not in par_code:
            continue
        r = par_code[x['c']][1]
        v = nombre(r[col]) if col < len(r) else None
        v = v if v else None                                     # 0 ou vide : non remboursable
        if v != x['p']:
            changes.append((x['c'], x['p'], v, x['l']))
            if v and x['p']:
                ratios.append(v / x['p'])

    # Garde-fous
    erreurs = []
    if len(trouves) < 0.8 * len(actuels):
        erreurs.append('moins de 80 % des actes dentaires retrouvés')
    if ratios and not 0.7 <= statistics.median(ratios) <= 1.6:
        erreurs.append(f'tarifs incohérents (rapport médian {statistics.median(ratios):.2f})')
    if len(changes) > 0.6 * len(trouves) and taux < 0.3:
        erreurs.append('la plupart des tarifs changeraient : mauvaise colonne ?')
    if erreurs:
        print('Rien n’est écrit : ' + ' ; '.join(erreurs), file=sys.stderr)
        sys.exit(2)

    print(f'Tarifs modifiés : {len(changes)}')
    for c, avant, apres, l in changes[:60]:
        print(f'  {c}  {avant} -> {apres}  {l[:70]}')
    absents = [c for c in actuels if c not in par_code]
    if absents:
        print(f'Actes absents du fichier (inchangés) : {len(absents)} ; ex. {", ".join(absents[:10])}')
    nouveaux = sorted(c for c in par_code if c.startswith('HB') and c not in actuels)
    if nouveaux:
        print(f'Nouveaux codes HB* non intégrés (à ajouter à la main) : {", ".join(nouveaux[:30])}')

    version = a.version or (re.search(r'V\d{2,3}', os.path.basename(a.fichier), re.I) or [None])[0]
    date = a.date or datetime.date.today().strftime('%d/%m/%Y')
    if a.verifier:
        return
    nouveau = {c: apres for c, _, apres, _ in changes}
    for x in liste:
        if x['c'] in nouveau:
            x['p'] = nouveau[x['c']]
    with open(JSON_CCAM, 'w', encoding='utf-8') as f:
        json.dump(liste, f, ensure_ascii=False, separators=(',', ':'))
    html = open(INDEX, encoding='utf-8').read()
    remplace = f"const CCAM_VERSION = '{(version or '').upper() or 'à jour'}', CCAM_DATE = '{date}';"
    html, n = re.subn(r"const CCAM_VERSION = '[^']*', CCAM_DATE = '[^']*';", remplace, html)
    if n != 1:
        print('CCAM_VERSION introuvable dans index.html', file=sys.stderr)
        sys.exit(1)
    open(INDEX, 'w', encoding='utf-8').write(html)
    print('ccam-dentaire.json et index.html mis à jour', f'({version or "version inconnue"}, {date}).')


if __name__ == '__main__':
    main()
