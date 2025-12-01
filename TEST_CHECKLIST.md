# ✅ Checklist de Tests - Système de Gestion des Joueurs

## 🎯 Tests Basiques

### Test 1 : Login avec chaque joueur
- [ ] **Artem** - Login réussi
- [ ] **Eric** - Login réussi
- [ ] **Laurence** - Login réussi
- [ ] **Marie** - Login réussi
- [ ] **Michaël - Mike** - Login réussi
- [ ] **Mickaël L** - Login réussi
- [ ] **Yann** - Login réussi
- [ ] **Yannis** - Login réussi

### Test 2 : Login admin
- [ ] Login avec password `404-noel-2024`
- [ ] Badge "👑 Administrateur" visible dans header
- [ ] Bouton "Admin" visible dans header

### Test 3 : Jouer à un jeu
- [ ] Connecté en tant que joueur normal
- [ ] Aller sur une page de jour (ex: day/2.html)
- [ ] Le jeu se charge correctement
- [ ] Jouer et terminer le jeu
- [ ] Vérifier l'enregistrement (console ou panel admin)

### Test 4 : Tenter de rejouer
- [ ] Retourner sur la même page de jour
- [ ] La modale "Déjà joué" s'affiche
- [ ] Les détails de la partie précédente sont corrects
- [ ] Impossible de rejouer (pas de bouton "Commencer")
- [ ] Bouton "Retour au calendrier" fonctionne

### Test 5 : Admin peut jouer plusieurs fois
- [ ] Se déconnecter
- [ ] Se reconnecter en mode admin
- [ ] Aller sur une page de jour déjà jouée
- [ ] Banner "Mode Admin : restrictions désactivées" visible
- [ ] Peut rejouer autant de fois qu'on veut

### Test 6 : Panel admin affiche bonnes données
- [ ] Cliquer sur "Admin" dans le header
- [ ] **Statistiques globales** :
  - [ ] Nombre de joueurs actifs correct
  - [ ] Nombre de parties correct
  - [ ] Victoires/Défaites corrects
  - [ ] Taux de victoire correct
  - [ ] Gains distribués correct
  - [ ] Joueur le plus actif correct

- [ ] **Historique par joueur** :
  - [ ] Sélectionner un joueur dans la liste
  - [ ] Tableau d'historique s'affiche
  - [ ] Toutes les colonnes sont remplies (Date, Jour, Jeu, Résultat, Score, Gain)
  - [ ] Les données correspondent à ce qui a été joué

### Test 7 : Export CSV
- [ ] Cliquer sur "Télécharger CSV"
- [ ] Fichier CSV se télécharge
- [ ] Nom du fichier : `calendrier-404-export-YYYY-MM-DD.csv`
- [ ] Ouvrir dans Excel/Google Sheets
- [ ] Colonnes : Joueur, Jour, Jeu, Résultat, Score, Gain, Date/Heure
- [ ] Données correctes et lisibles

### Test 8 : Backup/Restore
- [ ] **Créer un backup** :
  - [ ] Cliquer sur "Créer un backup JSON"
  - [ ] Fichier JSON se télécharge
  - [ ] Nom : `calendrier-404-backup-YYYY-MM-DD.json`
  - [ ] Ouvrir le fichier, structure JSON valide

- [ ] **Restaurer un backup** :
  - [ ] Cliquer sur "Restaurer un backup"
  - [ ] Sélectionner le fichier JSON
  - [ ] Toast "Backup importé avec succès"
  - [ ] Données restaurées visibles dans le panel

### Test 9 : Header user info
- [ ] **Sur index.html** : Header visible avec nom d'utilisateur
- [ ] **Sur day/*.html** : Header visible avec nom d'utilisateur
- [ ] **Sur admin.html** : Header visible avec nom d'utilisateur
- [ ] Bouton "Calendrier" fonctionne
- [ ] Bouton "Admin" fonctionne (si admin)
- [ ] Bouton "Déconnexion" fonctionne

### Test 10 : Déconnexion
- [ ] Cliquer sur "Déconnexion"
- [ ] Confirmation demandée
- [ ] Après confirmation, redirection vers login.html
- [ ] Impossible d'accéder aux pages sans se reconnecter

### Test 11 : Badges sur calendrier
- [ ] **Jour non joué** : Pas de badge
- [ ] **Jour joué et gagné** : Badge 🏆 doré
- [ ] **Jour joué et perdu** : Badge ❌ rouge
- [ ] Hover sur badge : Tooltip avec détails

### Test 12 : Stats footer
- [ ] Footer visible en bas du calendrier
- [ ] Cliquer sur "📊 Tes statistiques"
- [ ] Section se déploie avec animation
- [ ] **Cards visibles** :
  - [ ] Jours joués (X / 18)
  - [ ] Parties totales
  - [ ] Victoires
  - [ ] Taux de réussite
  - [ ] Gains
- [ ] **Liste des gains** affichée si gains > 0
- [ ] **Barre de progression** avec pourcentage correct
- [ ] Re-cliquer pour refermer

---

## 🎮 Tests par Jeu

### Clicker
- [ ] Vérification auth au chargement
- [ ] Modale "Déjà joué" si rejeu
- [ ] Enregistrement à la fin (win/lose)
- [ ] Admin peut rejouer

### Memory
- [ ] Vérification auth au chargement
- [ ] Modale "Déjà joué" si rejeu
- [ ] Enregistrement à la fin (toujours win)
- [ ] Admin peut rejouer

### Snake
- [ ] Vérification auth au chargement
- [ ] Modale "Déjà joué" si rejeu
- [ ] Enregistrement à la fin (win/lose)
- [ ] Admin peut rejouer

### Pixel Hunt
- [ ] Vérification auth au chargement
- [ ] Modale "Déjà joué" si rejeu
- [ ] Enregistrement à la fin (win/lose)
- [ ] Admin peut rejouer

### Quiz
- [ ] Vérification auth au chargement
- [ ] Modale "Déjà joué" si rejeu
- [ ] Enregistrement à la fin (win/lose selon score)
- [ ] Admin peut rejouer

### Lottery
- [ ] Vérification auth au chargement
- [ ] Modale "Déjà joué" si rejeu
- [ ] Enregistrement à la fin (win/lose)
- [ ] Admin peut rejouer

---

## 📱 Tests Mobile

- [ ] Login fonctionne sur mobile
- [ ] Calendrier responsive
- [ ] Jeux jouables sur mobile
- [ ] Header sticky fonctionne
- [ ] Footer stats lisible
- [ ] Panel admin utilisable

---

## 🐛 Tests d'Erreurs

### localStorage désactivé
- [ ] Message d'avertissement visible
- [ ] Mode lecture seule activé
- [ ] Pas de crash

### Données corrompues
- [ ] Détection automatique
- [ ] Restauration depuis backup
- [ ] Message en console

### Fichier backup invalide
- [ ] Import échoue proprement
- [ ] Message d'erreur clair
- [ ] Pas de crash

---

## 🔒 Tests Admin

### Réinitialisation joueur
- [ ] Sélectionner un joueur
- [ ] Cliquer "Réinitialiser ce joueur"
- [ ] Demande de password admin
- [ ] Double confirmation
- [ ] Historique du joueur effacé
- [ ] Toast de confirmation

### Réinitialisation totale
- [ ] Cliquer "TOUT RÉINITIALISER"
- [ ] Demande de password admin
- [ ] Double confirmation TRÈS claire
- [ ] Tout l'historique effacé
- [ ] Toast de confirmation

---

## 🎨 Tests Visuels

### Design cohérent
- [ ] Palette Noël × Geek respectée
- [ ] Typographie monospace partout
- [ ] Effets glitch présents
- [ ] Animations fluides
- [ ] Pas de décalage visuel

### Responsive
- [ ] Desktop : tout parfait
- [ ] Tablette : layout adapté
- [ ] Mobile : interface tactile optimale

---

## ⚡ Tests Performance

- [ ] Chargement rapide des pages
- [ ] Pas de lag dans les animations
- [ ] Jeux fluides (60 fps)
- [ ] Export CSV instantané
- [ ] Aucune erreur console

---

## 🔄 Tests de Session

### Persistance
- [ ] Connecté, fermer onglet, rouvrir → toujours connecté
- [ ] Connecté, fermer navigateur, rouvrir → toujours connecté
- [ ] Historique persiste entre sessions

### Multi-onglets
- [ ] Ouvrir 2 onglets connectés
- [ ] Jouer dans onglet 1
- [ ] Rafraîchir onglet 2 → historique à jour

---

## 📊 Résumé

**Total tests** : ~80 points de vérification

**Temps estimé** : 30-45 minutes pour tout tester

**Priorité haute** :
- ✅ Tests 1-5 (auth et tracking)
- ✅ Tests 6-8 (panel admin)
- ✅ Tests 11-12 (indicateurs visuels)

**Priorité moyenne** :
- Tests par jeu
- Tests mobile

**Priorité basse** :
- Tests d'erreurs (si tout fonctionne bien)
- Tests performance

---

## 🎯 Validation Finale

Une fois tous les tests ✅, le système est **PRÊT POUR LA PRODUCTION** ! 🎉

---

**Date de test** : ________________

**Testeur** : ________________

**Statut** : [ ] ✅ Validé  [ ] ⚠️ Corrections nécessaires  [ ] ❌ Échec







