# 🎮 Système de Gestion des Joueurs - Documentation

## Vue d'ensemble

Le calendrier de l'Avent intègre maintenant un système complet d'authentification et de tracking des parties pour gérer les joueurs et leur progression.

## 📋 Fonctionnalités Implémentées

### ✅ Phase 1 : Authentification
- **Page de login** (`login.html`) avec sélection du joueur
- **Mode admin** avec mot de passe : `404-noel-2024`
- **Vérification automatique** sur toutes les pages
- **Liste fixe de joueurs** :
  - Artem
  - Eric
  - Laurence
  - Marie
  - Michaël - Mike
  - Mickaël L
  - Yann
  - Yannis

### ✅ Phase 2 : Tracking des Parties
- **Historique complet** de toutes les parties jouées
- **Limitation** : 1 partie par jeu et par joueur
- **Système de backup** automatique (3 dernières versions)
- **Stockage** : localStorage avec gestion d'erreurs

### ✅ Phase 3 : Intégration dans les Jeux
- **Tous les jeux modifiés** :
  - Clicker
  - Memory
  - Snake
  - Pixel Hunt
  - Quiz
  - Lottery
- **Modale "Déjà joué"** avec historique de la tentative précédente
- **Mode admin** : bypass des restrictions

### ✅ Phase 4 : Header Utilisateur
- **Header global** sur toutes les pages
- **Affichage** du nom d'utilisateur
- **Badge admin** pour les administrateurs
- **Boutons** : Calendrier, Admin (si admin), Déconnexion

### ✅ Phase 5 : Panel Admin
- **Statistiques globales** :
  - Joueurs actifs
  - Parties jouées
  - Victoires/Défaites
  - Taux de victoire
  - Gains distribués
  - Joueur le plus actif
- **Historique par joueur** avec tableau détaillé
- **Export CSV** pour analyse
- **Backup/Restore** JSON
- **Réinitialisation** (joueur ou tout)

### ✅ Phase 6 : Export & Backup
- **Export CSV** : données pour Excel/Google Sheets
- **Backup JSON** : sauvegarde complète
- **Import** : restauration depuis backup
- **Protection** : confirmation avec mot de passe

### ✅ Phase 7 : Indicateurs Visuels
- **Badges sur le calendrier** :
  - 🏆 Victoire
  - ❌ Défaite
  - ✅ Partie jouée
- **Footer avec stats personnelles** :
  - Jours joués
  - Parties totales
  - Victoires
  - Taux de réussite
  - Liste des gains
  - Barre de progression

## 🔧 Architecture Technique

### Structure des Données (localStorage)

```javascript
{
  "currentUser": "Yannis",
  "isAdmin": false,
  "gameHistory": {
    "Yannis": {
      "day-2-clicker": {
        "played": true,
        "timestamp": "2024-12-02T14:30:00Z",
        "result": "win",
        "score": 105,
        "prize": "pingouin",
        "dayNumber": 2,
        "gameType": "clicker"
      }
    }
  }
}
```

### Fichiers Créés

#### JavaScript
- `js/auth.js` - Gestion authentification
- `js/gameTracker.js` - Suivi des parties
- `js/alreadyPlayedModal.js` - Modale "Déjà joué"
- `js/userHeader.js` - Header utilisateur
- `js/admin.js` - Logique panel admin
- `js/playerProgressIndicators.js` - Badges et stats

#### HTML
- `login.html` - Page de connexion
- `admin.html` - Panel administrateur

#### Modifications
- Tous les jeux dans `js/games/`
- `js/lottery.js`
- `index.html`
- `day/template.html`
- `js/dateCheck.js` (helper getDayNumber)

## 🚀 Utilisation

### Pour les Joueurs

1. **Première visite** : Aller sur le site → Redirection automatique vers login
2. **Sélectionner son nom** dans la liste
3. **Cliquer sur "Entrer"**
4. **Accès au calendrier** avec indication de sa progression
5. **Cliquer sur une case** pour jouer au jeu du jour
6. **Une seule tentative** par jeu (modale si déjà joué)
7. **Voir ses stats** dans le footer du calendrier

### Pour l'Admin

1. **Login** avec mot de passe : `404-noel-2024`
2. **Bouton "Admin"** visible dans le header
3. **Accès au panel** :
   - Vue d'ensemble globale
   - Historique détaillé par joueur
   - Export des données
   - Gestion complète

## 🛡️ Sécurité

**⚠️ IMPORTANT** : Ce système n'a **AUCUNE sécurité réelle**.

- Pas de vrai backend
- Données en localStorage (modifiables)
- Mot de passe en clair dans le code
- **C'est assumé** : projet interne entre collègues

## 🔄 Gestion d'Erreurs

### localStorage Désactivé
- Détection automatique
- Mode lecture seule (pas de sauvegarde)
- Message d'avertissement

### Données Corrompues
- Tentative de restauration depuis backup
- Log en console
- Réinitialisation possible

### Perte de Connexion
- Redirection auto vers login
- Sauvegarde de l'URL de destination
- Retour après connexion

## 📊 Panel Admin - Guide

### Vue d'Ensemble
Statistiques globales de tous les joueurs

### Historique par Joueur
1. Sélectionner un joueur dans la liste
2. Voir toutes ses parties avec détails
3. Option de réinitialisation (destructive)

### Export & Backup
- **CSV** : Pour analyse dans Excel/Sheets
- **JSON** : Backup complet du système
- **Import** : Restauration depuis fichier

### Outils Avancés
- **Rafraîchir** : Recharge les données
- **Reset joueur** : Supprime l'historique d'un joueur (confirmation requise)
- **Reset tout** : SUPPRIME TOUT (double confirmation + password)

## 🧪 Tests à Effectuer

### Test Basique
- [ ] Login avec chaque joueur
- [ ] Jouer à un jeu
- [ ] Vérifier l'enregistrement
- [ ] Tenter de rejouer → modale bloquante
- [ ] Déconnexion
- [ ] Reconnexion

### Test Admin
- [ ] Login admin avec password
- [ ] Badge admin visible
- [ ] Accès panel admin
- [ ] Bypass restrictions (jouer plusieurs fois)
- [ ] Export CSV valide
- [ ] Backup JSON valide

### Test Visuel
- [ ] Badges sur calendrier corrects
- [ ] Stats footer à jour
- [ ] Header sur toutes les pages
- [ ] Animations fluides

## 🐛 Dépannage

### Problème : Pas de redirection vers login
**Solution** : Vérifier que `auth.js` est bien chargé avant les autres scripts

### Problème : Modale "Déjà joué" ne s'affiche pas
**Solution** : Vérifier l'ordre de chargement : `auth.js` → `gameTracker.js` → `alreadyPlayedModal.js`

### Problème : localStorage plein
**Solution** : Export CSV/JSON puis réinitialisation

### Problème : Données perdues
**Solution** : Import depuis backup (s'il existe)

## 📝 Notes de Développement

### Conventions de Nommage
- Modules : PascalCase (ex: `GameTracker`)
- Fonctions : camelCase (ex: `recordGame`)
- Constantes : UPPER_SNAKE_CASE (ex: `STORAGE_KEY`)

### Pattern IIFE
Tous les modules utilisent le pattern IIFE pour éviter les conflits globaux :
```javascript
(function(window) {
    'use strict';
    // Code du module
    window.ModuleName = { /* API publique */ };
})(window);
```

### Gestion d'Erreurs
Tous les accès localStorage sont wrappés dans des try/catch

## 🎯 Checklist de Validation

- [x] Tous les fichiers créés
- [x] Tous les jeux intégrés
- [x] Header sur toutes les pages
- [x] Panel admin fonctionnel
- [x] Export CSV opérationnel
- [x] Backup/Restore fonctionnel
- [x] Badges sur calendrier
- [x] Stats footer
- [x] Mode admin bypass
- [x] Modale "Déjà joué"
- [x] Documentation complète

## 🚀 Prochaines Étapes (Optionnel)

### Fonctionnalités Bonus
- [ ] Leaderboard public
- [ ] Notifications de gains
- [ ] Graphiques de progression
- [ ] Statistiques par jour
- [ ] Comparaison entre joueurs

### Améliorations Techniques
- [ ] Service Worker pour cache
- [ ] IndexedDB au lieu de localStorage
- [ ] Vrai backend (si besoin)
- [ ] Authentification réelle

---

**Développé avec 🎄 pour le Bureau 404**

*Calendrier de l'Avent - Décembre 2025*







