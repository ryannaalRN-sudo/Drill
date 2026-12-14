# Drill — notes pour Claude

Application web statique (GitHub Pages) pour étudiants en chirurgie dentaire : Prescri'Dent, comptes rendus, Codage express (CCAM), Médicodex, Scanner, Assistant IA, recommandations HAS.

## Règles de travail
- Publier directement chaque changement (branche de travail puis `main`), sans demander de validation.
- Répondre en français, de façon concise, en signalant les choix faits.
- Ne jamais écrire de nom de patient, ni dans l'appli ni dans les exemples. Aucune donnée patient n'est stockée.
- Pas d'ordonnance imprimable avec en-tête du praticien (choix RGPD de l'utilisateur).
- La version téléphone est la référence ; l'ordinateur et l'iPad (≥ 768 px) ont leur propre mise en page.
- Lancer `npm test` (dossier `tests/`) avant chaque publication.
- Données : `outils/maj_bdpm.py` (BDPM, workflow mensuel) et `outils/maj_ccam.py` (tarifs CCAM, déclenché par un fichier déposé dans `donnees/ccam/` ; ameli bloque les robots, ne pas contourner sa vérification).
- Relais IA : `worker/worker.js`, déployé sur Cloudflare (`drill-ia`).
- Dictée : `lexique.js` (termes du métier, confusions entendues, clé phonétique ; mots courants protégés). Ajouter une confusion = une ligne dans `ENTENDUS`.

## En attente du retour de l'utilisateur
- **Mode sombre** (bouton Apparence : automatique, clair, sombre) : retour attendu.
- **Rappel du jour** sur l'accueil (`RAPPELS` dans index.html) : à garder ou à retirer selon son avis.

## Idées gardées pour plus tard (demandées par l'utilisateur)
- **Fiche de conseils pour le patient** : générée depuis le compte rendu (après avulsion, endo, prothèse…), à imprimer ou à scanner par QR code. Cohérent avec la phrase « conseils post-opératoires remis par écrit » des comptes rendus.
- **Mode urgence** : de la douleur au diagnostic et à la conduite à tenir (carte « Bientôt » de l'accueil).
- **Logbook de clinique** : actes validés, niveau, séries (carte « Bientôt » de l'accueil).

## Idées écartées
- Raccourcis clavier sur ordinateur (jugés inutiles).
- Ordonnance imprimable avec en-tête (RGPD).
