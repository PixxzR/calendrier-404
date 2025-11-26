# 📋 Plan d'Architecture – Calendrier de l'Avent Bureau 404

## Structure des Fichiers

```
advent-404/
├── index.html                    # Accueil : grille calendrier visuel
├── 404.html                      # Page 404 custom (blagues, vidéos, easter eggs)
├── day/
│   ├── 1.html                    # Pages par jour (18 jours ouvrés)
│   ├── 2.html
│   ├── ...
│   └── 24.html
├── js/
│   ├── dateCheck.js              # Vérifie date + redirige si pas le bon jour
│   ├── contentLoader.js          # Charge le JSON du jour et injecte le contenu
│   ├── games/
│   │   ├── clicker.js            # Jeu: clicker de Noël
│   │   ├── memory.js             # Memory cards
│   │   ├── pixelHunt.js          # Trouve le pixel caché
│   │   ├── snake.js              # Snake mini
│   │   └── quiz.js               # Quiz interactif
│   └── lottery.js                # Système de loterie avec probabilités
├── css/
│   ├── main.css                  # Styles globaux (Noël × Geek × ASCII)
│   ├── games.css                 # Styles des mini-jeux
│   └── 404.css                   # Style spécifique page 404
├── assets/
│   ├── gains/
│   │   ├── pingouin.png
│   │   ├── tux-noel.png
│   │   └── porte-cles.png
│   ├── images/
│   │   ├── noel/                 # Déco Noël pixels
│   │   ├── glitch/               # Effets glitch
│   │   └── ascii/                # ASCII art
│   ├── sounds/                   # Sons 8-bit Noël (optionnel)
│   └── data/
│       ├── days.json             # Config de chaque jour
│       ├── gains.json            # Liste des gains disponibles
│       ├── blagues.json          # Pool de blagues
│       └── quiz.json             # Questions quiz
├── qr-codes/                     # QR codes générés (script séparé)
│   ├── day-1.png
│   ├── day-2.png
│   └── ...
└── tools/
    ├── generate-qr.js            # Script Node.js pour générer tous les QR
    └── deploy.sh                 # Script git push + rsync
```

---

## Structure des JSON

### assets/data/days.json

Configuration centrale : type de contenu par jour.

**Jours ouvrés** : 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24

**Types de contenu** :

- `blague` : blague geek depuis blagues.json
- `game` : mini-jeu (clicker, memory, pixelHunt, snake)
- `quiz` : quiz interactif depuis quiz.json
- `lottery` : loterie aléatoire avec gains
- `video` : lien vidéo YouTube/GIF
- `treasure-hunt` : chasse au trésor avec indices
- `final-surprise` : contenu spécial jour 24

**Format** :

```json
{
  "days": {
    "1": {
      "type": "blague",
      "blague_id": "dev-noel-1"
    },
    "2": {
      "type": "game",
      "game": "clicker",
      "config": {
        "target": 100,
        "time": 30,
        "prize": "pingouin"
      }
    },
    "3": {
      "type": "quiz",
      "quiz_id": "opensource-1",
      "prize": "tux-noel"
    }
  }
}
```

---

### assets/data/gains.json

Liste des objets 3D disponibles avec gestion des stocks.

```json
{
  "pingouin": {
    "nom": "Pingouin Tux Noël",
    "image": "pingouin.png",
    "stock": 5,
    "description": "Un petit Tux habillé en Père Noël"
  },
  "tux-noel": {
    "nom": "Logo Tux Festif",
    "image": "tux-noel.png",
    "stock": 3,
    "description": "Le logo Linux version sapin"
  },
  "porte-cles": {
    "nom": "Porte-clés 404",
    "image": "porte-cles.png",
    "stock": 10,
    "description": "Porte-clés avec le logo du bureau"
  }
}
```

---

### assets/data/blagues.json

Pool de blagues geek × Noël.

```json
{
  "dev-noel-1": {
    "texte": "Pourquoi les devs détestent Noël ?\n\nParce qu'ils passent leur temps à débugger des sapins. 🎄🐛",
    "image": "sapin-bug.gif"
  },
  "geek-noel-2": {
    "texte": "Comment le Père Noël optimise-t-il sa tournée ?\n\nAvec un algorithme de tri par cheminée. 🎅📦",
    "image": "santa-algo.png"
  }
}
```

---

### assets/data/quiz.json

Questions de quiz avec système de score.

```json
{
  "opensource-1": {
    "titre": "Quiz Open Source de Noël 🎁",
    "questions": [
      {
        "question": "Quel est le langage de programmation créé par Guido van Rossum ?",
        "options": ["Python", "Ruby", "Perl", "Java"],
        "correct": 0
      }
    ],
    "prize": "tux-noel",
    "passScore": 3
  }
}
```

---

## Logique Technique

### dateCheck.js

**Rôle** : Sécurise l'accès aux pages de jour.

**Fonctionnement** :

1. Récupère la date actuelle
2. Extrait le numéro de jour depuis l'URL (ex: `day/5.html` → jour 5)
3. Compare date actuelle avec jour demandé
4. Si jour > date actuelle OU si weekend → redirige vers `/404.html`
5. Si jour < date actuelle → affiche message "Contenu expiré" (optionnel)
6. Si jour = date actuelle → affiche contenu

**Gestion des week-ends** :

- Jours 6, 7, 13, 14, 20, 21 → redirection automatique vers 404

---

### contentLoader.js

**Rôle** : Charge dynamiquement le contenu du jour.

**Workflow** :

1. Fetch `assets/data/days.json`
2. Récupère config du jour actuel
3. Selon `type` :
   - `blague` → fetch `blagues.json` → injecte texte + image
   - `game` → charge module JS correspondant (ex: `games/clicker.js`)
   - `quiz` → fetch `quiz.json` → initialise `quiz.js`
   - `lottery` → initialise `lottery.js` avec liste prizes
   - `video` → injecte iframe YouTube
4. Affiche loader pendant chargement
5. Gère erreurs (JSON invalide, fichier manquant)

---

## Mini-Jeux

### 1. Clicker Game (`games/clicker.js`)

**Objectif** : Atteindre X clics en Y secondes.

**Config JSON** :

```json
{
  "target": 100,
  "time": 30,
  "prize": "pingouin"
}
```

**Interface** :

- Canvas 400×300px
- Bouton géant au centre
- Compteur de clics en temps réel
- Timer compte à rebours
- Animations particules à chaque clic

**Victoire** : Si `clics >= target` avant fin du temps → affiche gain.

---

### 2. Memory Game (`games/memory.js`)

**Objectif** : Trouver toutes les paires de cartes.

**Config JSON** :

```json
{
  "pairs": 6,
  "prize": "tux-noel"
}
```

**Interface** :

- Grille 3×4 (6 paires)
- Cartes face cachée (thème Noël/Geek)
- Clic → retourne carte
- 2 cartes visibles → compare
- Si identiques → reste visible
- Sinon → retourne après 1s

**Victoire** : Toutes les paires trouvées → affiche gain.

---

### 3. Pixel Hunt (`games/pixelHunt.js`)

**Objectif** : Trouver le pixel rouge caché dans une image.

**Interface** :

- Canvas avec image pixelisée de Noël
- 1 pixel rouge caché parmi des milliers
- Clic sur canvas → détecte coordonnées
- Feedback visuel (cercle autour du clic)
- Timer 60 secondes

**Victoire** : Clic sur le bon pixel → gain.

---

### 4. Snake Mini (`games/snake.js`)

**Objectif** : Manger 10 cadeaux sans mourir.

**Interface** :

- Canvas 400×400px
- Snake contrôlé au clavier (flèches)
- Cadeaux 🎁 apparaissent aléatoirement
- Score : nombre de cadeaux mangés
- Game over si mur ou auto-collision

**Victoire** : 10 cadeaux mangés → gain.

---

### 5. Quiz System (`games/quiz.js`)

**Objectif** : Score parfait pour gagner.

**Fonctionnement** :

1. Charge questions depuis `quiz.json`
2. Affiche question par question
3. Radio buttons pour réponses
4. Bouton "Valider" → passe à question suivante
5. Score final comparé à `passScore`
6. Si score >= passScore → gain

---

## Système de Loterie (`lottery.js`)

**Fonctionnement** :

1. Affiche 5 boîtes cadeaux cliquables
2. Génère aléatoirement la "bonne boîte" selon `odds` (ex: 0.3 = 30% de chance)
3. Utilisateur clique sur une boîte
4. Animation shake + révélation
5. Si bonne boîte → affiche gain depuis `gains.json`
6. Sinon → message "Dommage, réessaie demain !"

**Gestion stock** :

- Vérifie `stock` dans `gains.json`
- Si stock = 0 → affiche "Gain épuisé" au lieu du nom

**Config JSON** :

```json
{
  "prizes": ["pingouin", "tux-noel"],
  "odds": 0.25
}
```

---

## Design System

### Palette de Couleurs

```css
:root {
  --noel-red: #d32f2f;
  --noel-green: #388e3c;
  --geek-cyan: #00ffff;
  --geek-purple: #9c27b0;
  --ascii-white: #f5f5f5;
  --terminal-black: #0d0d0d;
}
```

### Typographie

```css
font-family: "Courier New", "Monaco", monospace;
```

### Effets

- **Glitch** : text-shadow + animations décalées
- **Pixels** : border-image avec motif pixelisé
- **Clignotement** : keyframes pour jour actuel
- **Neige** : particules CSS en arrière-plan
- **LED** : box-shadow colorés sur les éléments interactifs

---

## Page 404 Custom

**Contenu** :

1. **Message principal** : "404 : Père Noël not found 🎅❌"
2. **Blague aléatoire** : tirée depuis `blagues.json`
3. **GIF rigolo** : sapin en feu, renne glitché, etc.
4. **Vidéo embarquée** : fail de Noël tech
5. **Lien retour** : bouton vers `index.html`
6. **Easter egg** : Konami Code (↑↑↓↓←→←→BA) révèle message secret

**Style** : ASCII art + couleurs Noël + effet terminal cassé

---

## QR Codes

### Génération (`tools/generate-qr.js`)

**Bibliothèque** : `qrcode` (npm)

**Script** :

```javascript
const QRCode = require("qrcode");
const fs = require("fs");

const baseURL = "https://advent.mondomaine.fr/day/";
const workingDays = [
  1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24,
];

workingDays.forEach((day) => {
  QRCode.toFile(`qr-codes/day-${day}.png`, `${baseURL}${day}.html`, {
    color: {
      dark: "#D32F2F", // Rouge Noël
      light: "#F5F5F5", // Blanc
    },
    width: 300,
  });
});
```

**Output** : 18 fichiers PNG dans `/qr-codes/`

---

## Déploiement

### Git Workflow

```bash
# Développement local
git add .
git commit -m "Update day X content"
git push origin main

# Sur VPS
cd /var/www/advent-404
git pull origin main
```

### Script Automatisé (`tools/deploy.sh`)

```bash
#!/bin/bash
git add .
git commit -m "Auto-deploy $(date)"
git push origin main
ssh user@vps-ip "cd /var/www/advent-404 && git pull"
```

---

## Phases de Développement

### Phase 1 – Fondations (1h)

- [ ] Structure HTML de `index.html` (grille calendrier)
- [ ] Style CSS global (Noël × Geek × ASCII)
- [ ] Script `dateCheck.js`
- [ ] Page `404.html` custom avec easter egg
- [ ] Template `day/X.html` réutilisable

### Phase 2 – Système de Contenu (45min)

- [ ] JSON `days.json`, `gains.json`, `blagues.json`, `quiz.json`
- [ ] Script `contentLoader.js`
- [ ] Injection dynamique du contenu selon type

### Phase 3 – Mini-Jeux (1h)

- [ ] `clicker.js` : jeu de clicker
- [ ] `memory.js` : memory cards
- [ ] `pixelHunt.js` : trouve le pixel
- [ ] `snake.js` : snake simplifié
- [ ] `quiz.js` : système de quiz

### Phase 4 – Loterie + Gains (30min)

- [ ] `lottery.js` : système de loterie
- [ ] Popup modale pour affichage des gains
- [ ] Gestion des stocks
- [ ] Message "Screenshot et envoie dans la discussion"

### Phase 5 – Polish + Déploiement (30min)

- [ ] Responsive mobile (media queries)
- [ ] Génération des 18 QR codes
- [ ] Script `deploy.sh`
- [ ] Tests sur VPS
- [ ] Documentation README.md

---

## Checklist Finale

- [ ] 18 pages de jour fonctionnelles
- [ ] Redirection automatique si mauvais jour/weekend
- [ ] 404 custom avec easter egg Konami Code
- [ ] 5 mini-jeux codés et testés
- [ ] Système loterie avec probabilités
- [ ] Affichage gains avec gestion stock
- [ ] Responsive mobile parfait
- [ ] 18 QR codes générés et stylés Noël
- [ ] Git configuré + script deploy
- [ ] Site testé sur VPS
- [ ] Documentation complète
