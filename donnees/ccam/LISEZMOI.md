# Mettre à jour les tarifs CCAM

Le site de l'Assurance Maladie bloque les téléchargements automatiques : il faut déposer le fichier à la main.
Tout le reste est automatique.

1. Sur ameli.fr (rubrique CCAM, « Téléchargement »), télécharger la dernière version de la CCAM au format Excel
   (ou le .zip proposé, tel quel).
2. Sur GitHub, ouvrir ce dossier `donnees/ccam/`, puis **Add file → Upload files**, déposer le fichier, **Commit changes**.
   Garder la version dans le nom du fichier (ex. `CCAM_V85.xlsx`) : elle s'affichera dans Codage express.
3. GitHub Actions (onglet **Actions**, « Mise à jour des tarifs CCAM ») met à jour les tarifs des actes
   bucco-dentaires, lance les tests, publie sur le site, puis retire le fichier déposé.

Si le fichier ne ressemble pas à la CCAM (trop peu d'actes retrouvés, tarifs incohérents), rien n'est modifié
et le workflow s'affiche en rouge avec la raison.
