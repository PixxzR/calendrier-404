# 🚀 Guide de Lancement Rapide

## ⏱️ En 5 Minutes

### 1. Tester Localement

```bash
# Ouvrir directement dans le navigateur
open index.html

# OU avec un serveur local Python
python3 -m http.server 8000
# Puis ouvrir http://localhost:8000

# OU avec Node.js
npx http-server -p 8000
```

### 2. Mode Test (Accès à Tous les Jours)

Éditer `js/dateCheck.js`, ligne ~30 :
```javascript
// Décommenter cette ligne pour tester
return { allowed: true, reason: 'test', message: 'Mode test activé' };
```

### 3. Simuler une Date Spécifique

Éditer `js/calendar.js`, ligne ~28 :
```javascript
// Décommenter et ajuster la date
return { currentDay: 5, currentMonth: 11 }; // Simule le 5 décembre
```

---

## 📋 Checklist Avant Production

### Assets Requis
- [ ] Images des gains dans `assets/gains/` (voir `assets/ASSETS_INFO.md`)
- [ ] Générer les QR codes (voir instructions dans `ASSETS_INFO.md`)
- [ ] Imprimer et coller les QR codes sur le calendrier physique

### Configuration
- [ ] Modifier l'URL de base dans le générateur de QR codes
- [ ] Désactiver le mode test dans `dateCheck.js`
- [ ] Désactiver la simulation de date dans `calendar.js`

### Tests
- [ ] Tester chaque jour sur desktop
- [ ] Tester chaque jour sur mobile
- [ ] Vérifier les redirections 404
- [ ] Tester le Konami Code (↑↑↓↓←→←→BA)
- [ ] Vérifier les quiz
- [ ] Vérifier les jeux
- [ ] Vérifier les loteries

---

## 🎮 Tester les Différents Contenus

### Blagues
- Jour 1, 5, 11, 17

### Jeux
- Jour 2 : Clicker
- Jour 8 : Memory
- Jour 16 : Pixel Hunt
- Jour 23 : Snake

### Quiz
- Jour 3 : Open Source
- Jour 15 : France Travail
- Jour 22 : Interview

### Loteries
- Jour 4, 12, 19

### Spéciaux
- Jour 18 : Chasse au trésor
- Jour 24 : Surprise finale

---

## 🔧 Personnalisation Rapide

### Modifier une Blague

`assets/data/blagues.json` :
```json
{
  "dev-noel-1": {
    "texte": "Nouvelle blague...",
    "image": "optionnel.gif"
  }
}
```

### Modifier un Gain

`assets/data/gains.json` :
```json
{
  "pingouin": {
    "stock": 10,  // ← Changer le stock
    "nom": "Nouveau nom"
  }
}
```

### Modifier une Question de Quiz

`assets/data/quiz.json` :
```json
{
  "opensource-1": {
    "questions": [
      {
        "question": "Nouvelle question ?",
        "options": ["A", "B", "C", "D"],
        "correct": 0
      }
    ]
  }
}
```

---

## 🌐 Déploiement

### Sur VPS (rsync)
```bash
rsync -avz --delete ./ user@server:/var/www/calendrier/
```

### Sur GitHub Pages
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/user/repo.git
git push -u origin main
```

Puis activer GitHub Pages dans Settings > Pages > Source : main branch

### Sur Netlify/Vercel
1. Drag & drop le dossier complet
2. C'est tout ! ✨

---

## 📞 Support

### Problèmes Courants

**❌ "Les QR codes ne fonctionnent pas"**
- Vérifier que l'URL dans le QR correspond au domaine de déploiement
- Régénérer les QR codes avec la bonne URL

**❌ "Tous les jours sont verrouillés"**
- Vérifier qu'on est bien en décembre
- Activer le mode test dans `dateCheck.js`

**❌ "Les gains ne s'affichent pas"**
- Vérifier que les images sont bien dans `assets/gains/`
- Vérifier les noms de fichiers dans `gains.json`

**❌ "Le Konami Code ne fonctionne pas"**
- Séquence exacte : ↑↑↓↓←→←→BA
- Tester sur la page 404.html

---

## 🎯 Next Steps

1. ✅ Lire le `README.md` complet
2. ✅ Consulter `assets/ASSETS_INFO.md` pour les assets
3. ✅ Voir `projet.md` pour le concept
4. ✅ Voir `plan.md` pour l'architecture

---

**Prêt à lancer ? Let's go ! 🎄🚀**







