# 📦 Assets à Ajouter

## 🎁 Images de Gains (`assets/gains/`)

Les fichiers suivants doivent être ajoutés avec les images des objets 3D :

1. **pingouin.png** - Pingouin Tux habillé en Père Noël
2. **tux-noel.png** - Logo Linux version sapin de Noël
3. **porte-cles.png** - Porte-clés Bureau 404
4. **badge-geek.png** - Badge "I ❤️ Open Source"
5. **usb-noel.png** - Clé USB 8Go thème Noël

### Recommandations
- Format : PNG avec fond transparent
- Taille : 400x400px minimum
- Résolution : 72 DPI minimum
- Poids : < 500 KB par image

---

## 🖼️ Images Diverses (`assets/images/`)

Dossiers à créer selon les besoins :

### `images/noel/`
- Décorations de Noël pixelisées
- Sapins, cadeaux, etc.

### `images/glitch/`
- Effets glitch pour les blagues
- GIFs animés

### `images/ascii/`
- ASCII art de Noël
- Sapins, rennes, etc. en caractères

### Exemples d'usage
```json
// Dans blagues.json
{
  "blague-1": {
    "texte": "...",
    "image": "sapin-bug.gif"  // → assets/images/sapin-bug.gif
  }
}
```

---

## 🎵 Sons Optionnels (`assets/sounds/`)

Si vous souhaitez ajouter des effets sonores :

1. **win.mp3** - Son de victoire (utilisé dans jeux et loterie)
2. **click.mp3** - Son de clic (optionnel)
3. **confetti.mp3** - Son de confettis (optionnel)

### Recommandations
- Format : MP3 (meilleure compatibilité)
- Durée : < 3 secondes
- Poids : < 100 KB
- Volume : Normalisé à -3dB

---

## 📱 QR Codes (`qr-codes/`)

### Génération Automatique

Installer la dépendance :
```bash
npm install qrcode
```

Créer le script `tools/generate-qr.js` :
```javascript
const QRCode = require('qrcode');
const fs = require('fs');

const baseURL = 'https://votre-domaine.fr/day/';
const workingDays = [1,2,3,4,5,8,9,10,11,12,15,16,17,18,19,22,23,24];

// Crée le dossier qr-codes s'il n'existe pas
if (!fs.existsSync('qr-codes')) {
  fs.mkdirSync('qr-codes');
}

workingDays.forEach(day => {
  QRCode.toFile(`qr-codes/day-${day}.png`, `${baseURL}${day}.html`, {
    color: {
      dark: '#D32F2F',  // Rouge Noël
      light: '#F5F5F5'  // Blanc
    },
    width: 300,
    margin: 2
  }, (err) => {
    if (err) {
      console.error(`Erreur génération QR ${day}:`, err);
    } else {
      console.log(`✅ QR code jour ${day} généré`);
    }
  });
});
```

Exécuter :
```bash
node tools/generate-qr.js
```

### Impression des QR Codes

1. Taille recommandée : 5cm × 5cm minimum
2. Résolution : 300 DPI
3. Papier : Autocollant ou papier photo
4. Disposition : Grille 4×6 sur le calendrier mural

---

## 🎨 Images de Placeholder

En attendant les vraies images, vous pouvez utiliser :

### Services en ligne
- [Placeholder.com](https://placeholder.com/) : `https://via.placeholder.com/400x400/D32F2F/FFFFFF?text=Pingouin`
- [Lorem Picsum](https://picsum.photos/) : `https://picsum.photos/400/400`
- [UI Avatars](https://ui-avatars.com/) : `https://ui-avatars.com/api/?name=Tux&size=400`

### Générer avec Canvas
Créer `tools/generate-placeholders.html` et ouvrir dans un navigateur :
```html
<!DOCTYPE html>
<html>
<head><title>Générateur de Placeholders</title></head>
<body>
<canvas id="canvas" width="400" height="400"></canvas>
<script>
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

// Fond
ctx.fillStyle = '#D32F2F';
ctx.fillRect(0, 0, 400, 400);

// Texte
ctx.fillStyle = '#FFFFFF';
ctx.font = 'bold 40px Arial';
ctx.textAlign = 'center';
ctx.fillText('PINGOUIN', 200, 200);

// Télécharger
canvas.toBlob(blob => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'pingouin.png';
  a.click();
});
</script>
</body>
</html>
```

---

## ✅ Checklist Avant Mise en Production

- [ ] Toutes les images de gains ajoutées
- [ ] QR codes générés et imprimés
- [ ] Sons ajoutés (optionnel)
- [ ] Images des blagues ajoutées
- [ ] URL de base configurée dans dateCheck.js
- [ ] Tests sur mobile (scan QR)
- [ ] Tests navigateurs (Chrome, Firefox, Safari)
- [ ] Calendrier physique imprimé et collé
- [ ] Équipe informée du lancement
- [ ] Document explicatif distribué

---

**Bon courage pour la préparation des assets ! 🎨🎄**










