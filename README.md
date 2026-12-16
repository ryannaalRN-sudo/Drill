# Drill

Outil clinique pour étudiants en chirurgie dentaire :

- **Prescri'Dent** : profil du patient en quelques questions, alertes, ordonnance à recopier
- **Codage express** : actes CCAM par catégories, modificateurs activables, copie en un clic
- **Assistant** : décrire un acte avec ses mots pour trouver le code
- **Comptes rendus** : questionnaire par acte (dents touchées sur le schéma ou tapées au clavier, anesthésie, gestes réalisés, prescription adaptée à l’âge et au poids pour un enfant), étapes obligatoires ajoutées automatiquement, plusieurs dents par acte avec les détails de chacune (faces et matériau d’une restauration, canaux d’une endo, situation d’une dent de sagesse…) et le texte regroupé par réponse, dents concernées cochées sous chaque geste, comptes rendus types enregistrés sur le téléphone et retrouvés depuis l’accueil
- **Ordinateur et iPad** : barre de navigation à gauche, écrans sur deux colonnes (aperçu du compte rendu en direct pendant le questionnaire, sélection du codage toujours visible, conduite à tenir à côté de l’ordonnance)
- **Médicodex** (une fiche par molécule ; topiques buccaux par usage, y compris les dispositifs médicaux comme Hyalugel ; scan d'une ordonnance pour ouvrir la fiche de chaque médicament détecté), **Scanner** et **Recommandations HAS** (antibiotiques en pratique bucco-dentaire, 2026)

- **Dictée vocale** du compte rendu : on dit l'acte, les dents, l'anesthésie et la prescription, le questionnaire se remplit. Les mots du métier mal entendus (« Car pull » → carpules, « sept a nest » → Septanest) sont corrigés en direct grâce au lexique de `lexique.js`, puis l'IA relit la dictée
- **Hors connexion** : l'appli s'installe et fonctionne sans réseau (sauf l'assistant IA, le scanner et la dictée)

Application web statique hébergée sur GitHub Pages. Aucune donnée patient n'est enregistrée.

## Tests et mises à jour automatiques

- `npm install` puis `npm test` : chaque outil est testé sur téléphone et sur ordinateur (Playwright, dossier `tests/`).
  GitHub Actions les relance à chaque publication.
- **Médicaments** : le 3 de chaque mois, `outils/maj_bdpm.py` retélécharge la base de données publique des
  médicaments (ANSM) et reconstruit `bdpm.json` ; la mise à jour n'est publiée que si les tests passent.
- **Tarifs CCAM** : ameli bloque les téléchargements automatiques. Déposer le fichier officiel dans
  `donnees/ccam/` (voir `donnees/ccam/LISEZMOI.md`) : les tarifs sont mis à jour, testés et publiés tout seuls.

> Prototype : protocoles et codes de démonstration, non validés. Ne pas utiliser en clinique.
