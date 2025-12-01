# 🎄 Calendrier de l'Avent Bureau 404 - France Travail

> *404: Christmas Spirit Not Found... Until Now!* 🎅🤓

Un calendrier de l'Avent interactif pour le Département Innovation de France Travail, combinant l'esprit de Noël avec la culture geek et l'ASCII art.

---

## 📋 Table des Matières

- [Description](#-description)
- [Fonctionnalités](#-fonctionnalités)
- [Technologies](#-technologies)
- [Structure du Projet](#-structure-du-projet)
- [Installation](#-installation)
- [Utilisation](#-utilisation)
- [Contenu des Jours](#-contenu-des-jours)
- [Personnalisation](#-personnalisation)
- [Maintenance](#-maintenance)
- [Crédits](#-crédits)

---

## 🎯 Description

Calendrier de l'Avent numérique avec **18 jours ouvrés** (du 1er au 24 décembre, hors weekends). Chaque jour est accessible via un **QR code physique** collé sur le calendrier mural du bureau, dirigeant vers une page web unique contenant :

- 🎮 **Mini-jeux** interactifs (Clicker, Memory, Snake, Pixel Hunt)
- 😄 **Blagues geek** sur le thème Noël × Dev × Open Source
- 📝 **Quiz** (Open Source, Innovation France Travail)
- 🎁 **Loteries** pour gagner des objets imprimés en 3D
- 🎬 **Vidéos** et contenus rigolos
- 🗺️ **Chasse au trésor** dans le bureau

### Identité Visuelle

**Thème : Noël × Geek × ASCII × Terminal Rétro**

- Police monospace (Courier New, Monaco)
- Palette : Rouge/Vert Noël + Cyan/Violet Geek
- Effets glitch, pixels, animations LED
- Style terminal avec effet CRT

---

## ✨ Fonctionnalités

### 🔒 Contrôle Temporel
- ✅ Accès uniquement le jour J (ou jours passés pour consultation)
- ❌ Redirection 404 custom si tentative d'accès anticipé
- 🚫 Weekends désactivés automatiquement

### 🎮 5 Mini-Jeux Codés
1. **Clicker** : Atteindre X clics en Y secondes
2. **Memory Cards** : Trouver toutes les paires (thème Noël × Geek)
3. **Pixel Hunt** : Trouver le pixel rouge caché avec système d'indices chaud/froid
4. **Snake** : Manger 10 cadeaux sans mourir
5. **Quiz** : Système de questions/réponses avec correction détaillée

### 🎁 Système de Gains
- Gestion des stocks en JSON
- Loterie avec probabilités configurables
- Modale de gain avec confettis animés
- Validation par screenshot à envoyer dans la discussion d'équipe

### 🐣 Easter Eggs
- **Konami Code** dans la page 404 (↑↑↓↓←→←→BA) révèle un message secret
- Messages de console stylés
- Animations surprises

### 📱 Responsive
- Mobile-first design
- Contrôles tactiles pour les jeux
- Adapté aux scans de QR codes sur téléphone

---

## 🛠️ Technologies

### Stack 100% Vanilla
- **HTML5** sémantique
- **CSS3** moderne (Grid, Flexbox, Animations, Custom Properties)
- **JavaScript ES6+** pur (aucune bibliothèque externe)
- **Canvas API** pour les jeux
- **JSON** pour les données

### Hébergement
- Site statique (pas de backend, pas de BDD)
- Compatible avec n'importe quel serveur web (Apache, Nginx, Hostinger, GitHub Pages, etc.)

---

## 📁 Structure du Projet

```
calendrier/
├── index.html                    # Accueil avec grille calendrier 24 cases
├── 404.html                      # Page 404 custom + Konami Code
├── day/                          # Pages de jour
│   ├── template.html             # Template réutilisable
│   ├── 1.html                    # Jour 1
│   ├── 2.html                    # Jour 2
│   └── ...                       # (18 jours ouvrés)
├── js/
│   ├── calendar.js               # Génère la grille calendrier
│   ├── dateCheck.js              # Contrôle temporel
│   ├── contentLoader.js          # Charge le contenu dynamiquement
│   ├── prizeModal.js             # Modale de gain
│   ├── lottery.js                # Système de loterie
│   ├── 404.js                    # Page 404 + Konami Code
│   └── games/                    # Mini-jeux
│       ├── clicker.js
│       ├── memory.js
│       ├── pixelHunt.js
│       ├── snake.js
│       └── quiz.js
├── css/
│   ├── main.css                  # Styles globaux (Noël × Geek × ASCII)
│   ├── games.css                 # Styles des mini-jeux
│   └── 404.css                   # Style page 404
├── assets/
│   ├── data/                     # Données JSON
│   │   ├── days.json             # Configuration de chaque jour
│   │   ├── gains.json            # Liste des gains avec stocks
│   │   ├── blagues.json          # Pool de blagues
│   │   └── quiz.json             # Questions des quiz
│   ├── gains/                    # Images des gains
│   │   ├── pingouin.png
│   │   ├── tux-noel.png
│   │   ├── porte-cles.png
│   │   ├── badge-geek.png
│   │   └── usb-noel.png
│   └── images/                   # Images diverses
├── README.md                     # Ce fichier
├── projet.md                     # Documentation du concept
└── plan.md                       # Plan d'architecture
```

---

## 🚀 Installation

### Prérequis
- Aucun ! Site 100% statique
- Navigateur moderne (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

### Étapes

1. **Cloner le projet**
```bash
git clone https://github.com/votre-repo/calendrier-avent-404.git
cd calendrier-avent-404
```

2. **Ouvrir localement**
```bash
# Méthode 1 : Ouvrir directement dans le navigateur
open index.html

# Méthode 2 : Serveur local avec Python
python3 -m http.server 8000
# Puis ouvrir http://localhost:8000

# Méthode 3 : Serveur local avec Node.js
npx http-server -p 8000
```

3. **Déployer sur un serveur**
```bash
# Exemple avec rsync (VPS)
rsync -avz --delete ./ user@server:/var/www/calendrier/

# Exemple avec Git + hook de déploiement
git push origin main
```

---

## 🎮 Utilisation

### Navigation
1. Accède à `index.html` (page d'accueil)
2. Scanne le QR code du jour sur le calendrier physique OU clique sur la case du jour
3. Découvre le contenu : jeu, blague, quiz, loterie...
4. Si tu gagnes un prix, screenshot la page et envoie-la dans la discussion d'équipe !

### Pour Tester en Dehors de Décembre

Dans `js/dateCheck.js`, décommente la ligne :
```javascript
// return { allowed: true, reason: 'test', message: 'Mode test activé' };
```

Dans `js/calendar.js`, change la date simulée :
```javascript
// return { currentDay: 5, currentMonth: 11 }; // Simule le 5 décembre
```

---

## 📅 Contenu des Jours

### Jours Ouvrés
**18 jours** : 1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24

### Weekends (Désactivés)
**6 jours** : 6, 7, 13, 14, 20, 21

### Répartition du Contenu
- 🎮 **4 jeux** : Clicker (J2), Memory (J8), Pixel Hunt (J16), Snake (J23)
- 😄 **4 blagues** : J1, J5, J11, J17
- 📝 **3 quiz** : Open Source (J3), France Travail (J15), Interview (J22)
- 🎁 **3 loteries** : J4, J12, J19
- 🎬 **2 vidéos** : J9, J10
- 🗺️ **1 chasse au trésor** : J18
- 🎉 **1 surprise finale** : J24

---

## 🎨 Personnalisation

### Ajouter un Nouveau Jour

1. **Modifier `assets/data/days.json`**
```json
{
  "25": {
    "type": "blague",
    "blague_id": "nouvelle-blague"
  }
}
```

2. **Créer la page HTML**
```bash
cd day/
cp template.html 25.html
# Remplacer {DAY} par 25 dans le fichier
```

3. **Ajouter le contenu correspondant**
- Pour une blague : ajouter dans `assets/data/blagues.json`
- Pour un jeu : utiliser un jeu existant ou en créer un nouveau
- Pour un quiz : ajouter dans `assets/data/quiz.json`

### Ajouter un Nouveau Gain

1. **Ajouter l'image dans `assets/gains/`**
```bash
cp mon-nouveau-gain.png assets/gains/
```

2. **Ajouter l'entrée dans `assets/data/gains.json`**
```json
{
  "mon-gain": {
    "nom": "Mon Super Gain",
    "image": "mon-nouveau-gain.png",
    "stock": 5,
    "description": "Description du gain"
  }
}
```

3. **Référencer dans un jour ou une loterie**
```json
{
  "12": {
    "type": "lottery",
    "prizes": ["mon-gain", "pingouin"],
    "odds": 0.3
  }
}
```

### Modifier les Blagues

Éditer `assets/data/blagues.json` :
```json
{
  "ma-blague": {
    "texte": "Pourquoi... ?\n\nParce que... !",
    "image": "optionnel.gif"
  }
}
```

### Créer un Nouveau Quiz

Éditer `assets/data/quiz.json` :
```json
{
  "mon-quiz": {
    "titre": "Titre du Quiz 🎯",
    "questions": [
      {
        "question": "Question ?",
        "options": ["Réponse 1", "Réponse 2", "Réponse 3", "Réponse 4"],
        "correct": 0
      }
    ],
    "prize": "badge-geek",
    "passScore": 2
  }
}
```

---

## 🔧 Maintenance

### Réinitialiser les Stocks

Modifier manuellement `assets/data/gains.json` :
```json
{
  "pingouin": {
    "stock": 5
  }
}
```

### Ajouter une Nouvelle Année

1. Dupliquer le projet
2. Modifier les dates dans `dateCheck.js`
3. Remplacer les contenus (blagues, quiz, gains)
4. Générer de nouveaux QR codes

### Génération des QR Codes

**Script Node.js** (à créer si besoin) :
```javascript
const QRCode = require('qrcode');
const workingDays = [1,2,3,4,5,8,9,10,11,12,15,16,17,18,19,22,23,24];
const baseURL = 'https://votre-domaine.fr/day/';

workingDays.forEach(day => {
  QRCode.toFile(`qr-codes/day-${day}.png`, `${baseURL}${day}.html`, {
    color: {
      dark: '#D32F2F',
      light: '#F5F5F5'
    },
    width: 300
  });
});
```

---

## 🎓 Stack Technique Détaillée

### CSS
- **Variables CSS** pour thème cohérent
- **Grid Layout** pour le calendrier
- **Flexbox** pour les composants
- **Animations keyframes** pour effets visuels
- **Media queries** pour responsive
- **Custom properties** pour personnalisation

### JavaScript
- **ES6 Modules** (via fonctions IIFE)
- **Async/Await** pour chargement JSON
- **Canvas API** pour jeux graphiques
- **LocalStorage/SessionStorage** pour cache
- **Event Delegation** pour performance
- **Fetch API** pour requêtes JSON

### Accessibilité
- **ARIA labels** sur éléments interactifs
- **Focus visible** customisé
- **Navigation clavier** complète
- **Ratio de contraste** WCAG AA minimum
- **Textes alternatifs** sur images
- **Préférence de mouvement réduit** respectée

---

## 📝 Licence

MIT License - Libre d'utilisation et modification

---

## 👨‍💻 Crédits

**Créé avec 💚 par le Département Innovation**  
France Travail - Bureau 404  
Décembre 2025

### Contributeurs
- Équipe Innovation France Travail
- Département 404

### Technologies Open Source Utilisées
- HTML5, CSS3, JavaScript ES6+
- Police : Courier New, Monaco (system fonts)
- Emojis : Unicode Consortium

---

## 🐛 Support & Contact

Pour toute question ou problème :
- 📧 Email : [votre-email]
- 💬 Discussion d'équipe interne
- 🐛 Issues : GitHub (si projet public)

---

## 📚 Documentation Annexe

- `projet.md` : Concept détaillé du projet
- `plan.md` : Architecture technique complète
- Commentaires dans le code source

---

**Joyeux Noël et bon dev ! 🎄🤓**

*Ho ho ho, let's code!* 🎅💻


