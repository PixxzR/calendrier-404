# NOUVEAU BESOIN : SYSTÈME DE GESTION DES JOUEURS

## CONTEXTE

Le calendrier de l'Avent doit maintenant intégrer un système simple d'authentification et de tracking pour :

- Limiter chaque joueur à **1 tentative maximum par jeu**
- Identifier les joueurs parmi une liste fixe (pas d'inscription)
- Permettre à un admin de consulter tous les résultats
- Sauvegarder l'historique des parties jouées

**Contraintes** :

- Reste un site statique (pas de vrai backend)
- Solution légère en JavaScript pur
- Données stockées localement (localStorage)
- Pas de vraie sécurité (c'est pour le fun entre collègues)

---

## ARCHITECTURE TECHNIQUE

### Système de Stockage : localStorage

**Pourquoi localStorage ?**

- Persiste entre les sessions
- Accessible en JS pur
- Suffisant pour un projet interne petit groupe
- Pas besoin de backend

**Structure des données** :

```
localStorage :
{
  "currentUser": "Yannis",              // Utilisateur connecté
  "isAdmin": false,                     // Flag admin
  "gameHistory": {
    "Yannis": {
      "day-2-clicker": {
        "played": true,
        "timestamp": "2024-12-02T14:30:00",
        "result": "win",
        "score": 105,
        "prize": "pingouin"
      },
      "day-3-quiz": {
        "played": true,
        "timestamp": "2024-12-03T09:15:00",
        "result": "win",
        "score": 3,
        "prize": "tux-noel"
      }
    },
    "Marie": {
      "day-2-clicker": {
        "played": true,
        "timestamp": "2024-12-02T16:45:00",
        "result": "lose",
        "score": 87,
        "prize": null
      }
    }
  }
}
```

---

## PHASE 1 : SYSTÈME D'AUTHENTIFICATION

### Tâche 1.1 : Page de Login (login.html)

**Créer une nouvelle page d'authentification simple.**

**Interface** :

- Titre : "🎄 Connexion Bureau 404"
- Sous-titre : "Identifie-toi pour accéder au calendrier"
- Dropdown (select) avec la liste des joueurs :
  - Artem
  - Eric
  - Laurence
  - Marie
  - Michaël - Mike
  - Mickaël L
  - Yann
  - Yannis
- Input password secret pour l'admin (placeholder : "Code admin (optionnel)")
- Bouton "Entrer 🎅"

**Comportement** :

- Si joueur sélectionné → stocke dans `localStorage.currentUser`
- Si password admin correct → stocke `localStorage.isAdmin = true`
- Redirige vers `index.html`
- Si déjà connecté → skip automatiquement cette page

**Password Admin** :

- Valeur simple hardcodée : `"404-noel-2024"` (pas besoin de haute sécurité)
- Visible dans le code, on s'en fout, c'est interne

**Style** :

- Même identité visuelle Noël × Geek
- Centré sur la page
- Animation de flocons en arrière-plan
- Carte avec effet glitch

---

### Tâche 1.2 : js/auth.js - Gestion de l'Authentification

**Créer un module JavaScript pour gérer l'authentification.**

**Fonctions principales** :

1. **`checkAuth()`**

   - Vérifie si `localStorage.currentUser` existe
   - Si non → redirige vers `login.html`
   - Si oui → retourne l'objet utilisateur

2. **`login(username, adminPassword)`**

   - Stocke `currentUser` dans localStorage
   - Si adminPassword === "404-noel-2024" → `isAdmin = true`
   - Initialise l'historique du joueur s'il n'existe pas

3. **`logout()`**

   - Supprime `currentUser` de localStorage
   - Supprime `isAdmin`
   - Redirige vers `login.html`

4. **`getCurrentUser()`**

   - Retourne le nom de l'utilisateur connecté

5. **`isAdmin()`**
   - Retourne `true` si admin connecté

**Liste des joueurs** (constante exportée) :

```javascript
const PLAYERS = [
  "Artem",
  "Eric",
  "Laurence",
  "Marie",
  "Michaël - Mike",
  "Mickaël L",
  "Yann",
  "Yannis",
];
```

**Intégration** :

- Toutes les pages doivent appeler `checkAuth()` au chargement
- Header de chaque page doit afficher : "Connecté : [Username]" + bouton logout

---

## PHASE 2 : TRACKING DES PARTIES

### Tâche 2.1 : js/gameTracker.js - Suivi des Parties

**Créer un module pour tracker l'historique des parties.**

**Structure de données** :

Chaque partie enregistrée contient :

- `played` : boolean (a joué ou non)
- `timestamp` : ISO string de la date/heure
- `result` : "win" | "lose"
- `score` : number (score obtenu, si applicable)
- `prize` : string | null (ID du gain, si gagné)

**Fonctions principales** :

1. **`hasPlayed(username, dayNumber, gameType)`**

   - Vérifie si le joueur a déjà joué à ce jeu
   - Retourne `true` ou `false`
   - Clé : `"day-{dayNumber}-{gameType}"` (ex: "day-2-clicker")

2. **`canPlay(username, dayNumber, gameType)`**

   - Vérifie si le joueur PEUT jouer
   - Retourne `false` si déjà joué
   - Retourne `true` si admin (admin bypass)
   - Retourne `true` si première tentative

3. **`recordGame(username, dayNumber, gameType, result, score, prize)`**

   - Enregistre le résultat d'une partie
   - Stocke dans `localStorage.gameHistory[username][gameKey]`
   - Timestamp automatique

4. **`getPlayerHistory(username)`**

   - Retourne tout l'historique d'un joueur
   - Format : objet avec toutes ses parties

5. **`getAllHistory()`**
   - Retourne l'historique complet de tous les joueurs
   - Utilisé par le panel admin

**Intégration dans les jeux** :

Avant de lancer un jeu, chaque module doit :

```javascript
const currentUser = getCurrentUser();
const dayNumber = getDayNumber(); // depuis dateCheck.js
const gameType = "clicker"; // nom du jeu

if (!canPlay(currentUser, dayNumber, gameType)) {
  showAlreadyPlayedMessage();
  return;
}

// ... lancer le jeu normalement

// À la fin du jeu :
recordGame(currentUser, dayNumber, gameType, "win", 105, "pingouin");
```

---

### Tâche 2.2 : Composant "Déjà Joué"

**Créer un overlay qui s'affiche si le joueur a déjà joué.**

**Interface** :

- Modale centrée
- Icône : 🎄 ou 🔒
- Message : "Tu as déjà joué à ce jeu !"
- Sous-message : "Une seule tentative par personne pour laisser sa chance à tout le monde 🎅"
- Affiche le résultat de la tentative précédente :
  - Date/heure
  - Résultat (gagné/perdu)
  - Score obtenu
  - Gain remporté (si applicable)
- Bouton : "Retour au calendrier"

**Style** :

- Overlay sombre (opacity 0.9)
- Animation shake douce
- Bordure rouge (côté "interdit")

**Comportement** :

- Remplace le contenu du jeu
- Impossible de bypass (sauf admin)
- Admin voit un bandeau discret : "Mode Admin : restrictions désactivées"

---

## PHASE 3 : PANEL ADMIN

### Tâche 3.1 : admin.html - Dashboard Administrateur

**Créer une page d'administration complète.**

**Accès** :

- Accessible via lien dans le header (visible seulement si `isAdmin()`)
- URL : `/admin.html`
- Protégée : redirige vers login si pas admin

**Structure** :

1. **Section : Vue d'ensemble**

   - Nombre total de parties jouées
   - Nombre de gains distribués
   - Joueur le plus actif
   - Taux de victoire global

2. **Section : Tableau de bord par joueur**

   - Liste déroulante pour sélectionner un joueur
   - Affiche son historique complet :
     - Jour | Jeu | Résultat | Score | Gain | Date/Heure
   - Statistiques du joueur :
     - Nombre de parties jouées
     - Nombre de victoires
     - Gains remportés (liste)

3. **Section : Tableau de bord par jour**

   - Affiche pour chaque jour :
     - Nombre de joueurs qui ont participé
     - Taux de réussite
     - Liste des gagnants

4. **Section : Export de données**

   - Bouton "Télécharger CSV"
   - Génère un fichier CSV avec toutes les données :
     - Colonnes : Joueur | Jour | Jeu | Résultat | Score | Gain | Timestamp
   - Format lisible Excel/Google Sheets

5. **Section : Outils admin**
   - Bouton "Réinitialiser l'historique" (avec confirmation)
   - Bouton "Réinitialiser un joueur spécifique"
   - Toggle "Mode Debug" (affiche les données brutes JSON)

**Style** :

- Layout dashboard avec cards
- Graphiques simples en CSS (barres de progression)
- Thème admin : plus sobre que le reste du site
- Couleurs : Vert/Rouge pour résultats

---

### Tâche 3.2 : js/admin.js - Logique du Panel

**Créer le script pour faire fonctionner le dashboard.**

**Fonctions principales** :

1. **`generateStats()`**

   - Analyse `localStorage.gameHistory`
   - Calcule toutes les statistiques globales
   - Retourne un objet structuré

2. **`renderPlayerStats(username)`**

   - Génère le HTML du tableau d'historique du joueur
   - Affiche ses statistiques

3. **`renderDayStats(dayNumber)`**

   - Affiche les stats d'un jour spécifique
   - Liste des participants et résultats

4. **`exportToCSV()`**

   - Convertit `gameHistory` en format CSV
   - Crée un blob downloadable
   - Déclenche le téléchargement

5. **`resetHistory(confirmPassword)`**

   - Supprime tout `localStorage.gameHistory`
   - Demande confirmation avec password admin
   - Log l'action avec timestamp

6. **`resetPlayer(username, confirmPassword)`**
   - Supprime l'historique d'un joueur spécifique
   - Demande confirmation

**Interactions** :

- Dropdowns interactifs
- Filtres sur les tableaux
- Animations de transition entre vues

---

## PHASE 4 : INTÉGRATION DANS LES JEUX EXISTANTS

### Tâche 4.1 : Modifier Tous les Modules de Jeux

**Pour chaque jeu (clicker, memory, snake, pixelHunt, quiz), ajouter :**

**Au début de la fonction d'initialisation** :

```javascript
// Exemple pour clicker.js
function initClicker(target, time, prize) {
  const currentUser = getCurrentUser();
  const dayNumber = getDayNumberFromURL();

  // Vérification si déjà joué
  if (!canPlay(currentUser, dayNumber, "clicker")) {
    showAlreadyPlayedModal(currentUser, dayNumber, "clicker");
    return; // Empêche le lancement du jeu
  }

  // ... reste du code du jeu
}
```

**À la fin du jeu (victoire ou défaite)** :

```javascript
// Enregistrer le résultat
const result = hasWon ? "win" : "lose";
const finalScore = getScore();
const prizeWon = hasWon ? prize : null;

recordGame(currentUser, dayNumber, "clicker", result, finalScore, prizeWon);

// Afficher le résultat au joueur (modale existante)
showResultModal(result, prizeWon);
```

**Fonctions helper nécessaires** :

1. **`getDayNumberFromURL()`**

   - Parse l'URL pour extraire le numéro du jour
   - Ex: `/day/5.html` → retourne `5`

2. **`showAlreadyPlayedModal(username, dayNumber, gameType)`**
   - Récupère l'historique de cette partie
   - Affiche la modale "Déjà joué" avec les infos

---

### Tâche 4.2 : Modifier lottery.js

**Spécificité de la loterie** :

La loterie nécessite un traitement particulier car :

- Pas de "score" à proprement parler
- Résultat binaire : gain ou rien

**Modifications** :

```javascript
function initLottery(prizes, odds) {
  const currentUser = getCurrentUser();
  const dayNumber = getDayNumberFromURL();

  if (!canPlay(currentUser, dayNumber, "lottery")) {
    showAlreadyPlayedModal(currentUser, dayNumber, "lottery");
    return;
  }

  // ... logique de tirage aléatoire

  // Enregistrement :
  const hasWon = Math.random() < odds;
  const prizeWon = hasWon ? selectRandomPrize(prizes) : null;

  recordGame(
    currentUser,
    dayNumber,
    "lottery",
    hasWon ? "win" : "lose",
    hasWon ? 1 : 0, // Score binaire
    prizeWon
  );

  // Affichage résultat
  revealBoxes(prizeWon);
}
```

---

## PHASE 5 : UX & POLISH

### Tâche 5.1 : Header Global avec Info Utilisateur

**Modifier le header de toutes les pages pour afficher :**

**Structure** :

```
┌─────────────────────────────────────────────────┐
│  🎄 Calendrier de l'Avent Bureau 404            │
│                                                 │
│  Connecté : Yannis 👤                          │
│  [Déconnexion] [Admin 👑]                       │
└─────────────────────────────────────────────────┘
```

**Éléments** :

- Nom de l'utilisateur connecté (récupéré via `getCurrentUser()`)
- Bouton "Déconnexion" → appelle `logout()`
- Bouton "Admin" (visible seulement si `isAdmin()`)
- Badge admin stylé avec icône couronne

**Style** :

- Position sticky en haut de page
- Background semi-transparent
- Texte blanc sur fond sombre
- Animations subtiles au hover

---

### Tâche 5.2 : Indicateurs Visuels sur le Calendrier (index.html)

**Ajouter des indicateurs sur chaque case du calendrier :**

**Pour chaque jour, afficher** :

- ✅ Badge vert si le joueur a DÉJÀ joué ce jour
- ❌ Badge rouge si le joueur a joué mais PERDU
- 🏆 Badge doré si le joueur a joué et GAGNÉ
- 🔒 Cadenas si jour verrouillé (comme avant)

**Implémentation** :

- Au chargement de `index.html` :
  1. Récupère `currentUser`
  2. Parcourt `gameHistory[currentUser]`
  3. Pour chaque jour, ajoute le badge correspondant

**Hover sur badge** :

- Tooltip affiche : "Joué le [date] - [Résultat]"

**Style** :

- Badges en position absolute, coin supérieur droit de la case
- Petites tailles (20×20px)
- Animations pulse pour nouveaux résultats

---

### Tâche 5.3 : Statistiques Personnelles dans le Footer

**Ajouter un footer sur index.html avec stats du joueur :**

**Contenu** :

- "Tes stats 📊"
- Jours joués : X/18
- Victoires : X
- Gains remportés : [liste avec icônes]
- Bouton "Voir mon historique détaillé"

**Modal d'historique détaillé** :

- Tableau avec toutes les parties du joueur
- Format : Jour | Jeu | Résultat | Score | Gain | Date
- Possibilité de filtrer par résultat (tout/gagné/perdu)

**Style** :

- Footer sticky en bas
- Repliable (toggle show/hide)
- Graphique simple de progression (barre)

---

## PHASE 6 : PERSISTENCE & SYNC

### Tâche 6.1 : Système de Backup Automatique

**Créer un mécanisme de sauvegarde des données.**

**Fonctionnalité** :

- Bouton "Sauvegarder les données" dans le panel admin
- Génère un fichier JSON avec tout `localStorage.gameHistory`
- Téléchargement automatique du fichier : `backup-YYYY-MM-DD.json`

**Restauration** :

- Bouton "Restaurer depuis un backup"
- Upload d'un fichier JSON
- Parse et merge avec les données existantes
- Confirmation avant écrasement

**Format du fichier backup** :

```json
{
  "exportDate": "2024-12-15T10:30:00Z",
  "version": "1.0",
  "gameHistory": {
    // ... tout le gameHistory
  }
}
```

---

### Tâche 6.2 : Protection Contre la Perte de Données

**Ajouter des sécurités** :

1. **Auto-sauvegarde** :

   - Chaque fois qu'une partie est enregistrée
   - Clone `gameHistory` dans `localStorage.gameHistoryBackup`
   - Garde les 3 dernières versions

2. **Détection de corruption** :

   - Au chargement, vérifie l'intégrité du JSON
   - Si corrompu → restaure depuis `gameHistoryBackup`
   - Log l'erreur dans console

3. **Confirmation avant reset** :
   - Double confirmation pour "Réinitialiser l'historique"
   - Affiche un aperçu de ce qui va être supprimé
   - Demande le password admin

---

## PHASE 7 : FONCTIONNALITÉS BONUS (OPTIONNEL)

### Tâche 7.1 : Classement des Joueurs (Leaderboard)

**Créer une page `/leaderboard.html` accessible à tous.**

**Contenu** :

- Tableau classant tous les joueurs
- Critères de classement :
  1. Nombre de gains remportés (priorité 1)
  2. Nombre de victoires (priorité 2)
  3. Taux de réussite (priorité 3)
- Affichage avec podium (1er/2e/3e)
- Mise à jour en temps réel

**Style** :

- Top 3 en grand avec médailles 🥇🥈🥉
- Reste de la liste en tableau
- Animation confettis pour le 1er

---

### Tâche 7.2 : Notifications de Nouveaux Gains

**Système de notifications pour les joueurs :**

**Fonctionnalité** :

- Quand un joueur gagne un gain, enregistre une "notification"
- Au prochain login, affiche popup : "🎉 Tu as gagné [gain] le [date] !"
- Liste des gains non-vus
- Badge notification (pastille rouge) sur l'icône profil

**Implémentation** :

- Nouvel objet dans localStorage : `notifications`
- Structure : `{ username: [{ type, message, seen, timestamp }] }`
- Fonction `markAsRead(notificationId)`

---

## INTÉGRATION COMPLÈTE - CHECKLIST

- [ ] Page `login.html` créée et stylée
- [ ] Module `auth.js` fonctionnel
- [ ] Module `gameTracker.js` fonctionnel
- [ ] Tous les jeux intègrent la vérification "déjà joué"
- [ ] Modale "Déjà joué" affichée correctement
- [ ] Header global avec info utilisateur sur toutes les pages
- [ ] Panel admin (`admin.html`) complet et fonctionnel
- [ ] Export CSV opérationnel
- [ ] Statistiques globales calculées correctement
- [ ] Indicateurs visuels sur le calendrier (badges)
- [ ] Footer avec stats personnelles
- [ ] Système de backup/restore
- [ ] Protection contre perte de données
- [ ] Tests avec tous les joueurs de la liste
- [ ] Mode admin avec bypass des restrictions
- [ ] Leaderboard fonctionnel (optionnel)
- [ ] Système de notifications (optionnel)

---

## CONSIDÉRATIONS TECHNIQUES

### Limites de localStorage

- **Capacité** : ~5-10MB selon navigateurs
- **Suffisant ?** : Oui largement pour 8 joueurs × 18 jours
- **Estimation** : ~50 KB max de données

### Gestion Multi-Onglets

- localStorage est partagé entre onglets
- Utiliser `storage` event pour sync :

```javascript
window.addEventListener("storage", (e) => {
  if (e.key === "gameHistory") {
    // Rafraîchir l'affichage
    location.reload();
  }
});
```

### Compatibilité Navigateurs

- localStorage supporté par tous les navigateurs modernes
- Fallback si désactivé : mode "invité" sans sauvegarde

### Sécurité (ou plutôt son absence)

- **Aucune vraie sécurité** : c'est assumé
- N'importe qui peut éditer localStorage dans DevTools
- Pas grave : contexte interne, entre collègues de confiance
- Si triche détectée → discussion d'équipe 😄

---

## ORDRE D'IMPLÉMENTATION RECOMMANDÉ

1. **Auth basique** : `login.html` + `auth.js` (30 min)
2. **Tracking** : `gameTracker.js` + intégration dans 1 jeu test (45 min)
3. **Modale "Déjà joué"** (15 min)
4. **Intégration dans tous les jeux** (30 min)
5. **Header global** avec user info (20 min)
6. **Panel admin base** : stats globales (1h)
7. **Panel admin avancé** : tableaux détaillés (1h)
8. **Export CSV** (30 min)
9. **Indicateurs visuels calendrier** (30 min)
10. **Footer stats perso** (30 min)
11. **Backup/Restore** (45 min)
12. **Polish & tests** (1h)

**Total estimé** : ~7-8h de dev supplémentaire

---

## TEST FINAL

Avant validation, tester :

- [ ] Login avec chaque joueur de la liste
- [ ] Login admin avec password
- [ ] Jouer à un jeu → vérifier enregistrement
- [ ] Tenter de rejouer → vérifier blocage
- [ ] Admin peut jouer plusieurs fois
- [ ] Panel admin affiche bonnes données
- [ ] Export CSV télécharge fichier valide
- [ ] Backup/Restore fonctionne
- [ ] Header user info correct partout
- [ ] Déconnexion fonctionne
- [ ] Badges sur calendrier corrects
- [ ] Stats footer à jour

---

Voilà ! Architecture complète pour transformer ton calendrier statique en système avec gestion des joueurs, tracking et admin panel, tout en restant 100% front-end. 🎄👥📊
