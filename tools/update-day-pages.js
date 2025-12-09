#!/usr/bin/env node
/**
 * Script pour mettre à jour toutes les pages day/*.html
 * avec les nouveaux scripts d'authentification
 */

const fs = require('fs');
const path = require('path');

// Liste des jours ouvrés
const WORKING_DAYS = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24];

// Nouveaux scripts à ajouter
const NEW_SCRIPTS = `    <!-- Scripts d'authentification et tracking -->
    <script src="../js/auth.js"></script>
    <script src="../js/gameTracker.js"></script>
    <script src="../js/alreadyPlayedModal.js"></script>
    <script src="../js/userHeader.js"></script>
    
    <!-- Scripts de contenu et jeux -->
    <script src="../js/dateCheck.js"></script>
    <script src="../js/prizeModal.js"></script>
    <script src="../js/contentLoader.js"></script>
    
    <!-- Scripts des jeux (chargés selon le type de contenu) -->
    <script src="../js/games/clicker.js"></script>
    <script src="../js/games/memory.js"></script>
    <script src="../js/games/snake.js"></script>
    <script src="../js/games/pixelHunt.js"></script>
    <script src="../js/games/quiz.js"></script>
    <script src="../js/lottery.js"></script>`;

console.log('🔄 Mise à jour des pages day/*.html...\n');

let updatedCount = 0;
let errorCount = 0;

WORKING_DAYS.forEach(day => {
    const filePath = path.join(__dirname, '..', 'day', `${day}.html`);
    
    // Vérifie si le fichier existe
    if (!fs.existsSync(filePath)) {
        console.log(`⏭️  day/${day}.html n'existe pas encore (normal)`);
        return;
    }
    
    try {
        let content = fs.readFileSync(filePath, 'utf-8');
        
        // Vérifie si les scripts sont déjà présents
        if (content.includes('js/auth.js')) {
            console.log(`✅ day/${day}.html déjà à jour`);
            return;
        }
        
        // Remplace les anciens scripts
        const scriptPattern = /<!-- Scripts -->[\s\S]*?<\/body>/;
        
        if (scriptPattern.test(content)) {
            content = content.replace(scriptPattern, `<!-- Scripts -->\n${NEW_SCRIPTS}\n    \n    <script>\n        // Récupère le numéro du jour depuis le nom du fichier\n        const dayNumber = parseInt(window.location.pathname.match(/\\/day\\/(\\d+)\\.html/)?.[1] || 0);\n        \n        // Met à jour l'affichage du numéro\n        const dayNumberEl = document.getElementById('day-number');\n        if (dayNumberEl) {\n            dayNumberEl.textContent = dayNumber;\n        }\n        \n        // Charge le contenu du jour\n        if (window.ContentLoader && dayNumber) {\n            window.ContentLoader.loadDayContent(dayNumber);\n        }\n    </script>\n</body>`);
            
            fs.writeFileSync(filePath, content, 'utf-8');
            console.log(`✅ day/${day}.html mis à jour`);
            updatedCount++;
        } else {
            console.log(`⚠️  day/${day}.html : structure non reconnue (vérifier manuellement)`);
            errorCount++;
        }
    } catch (error) {
        console.error(`❌ Erreur avec day/${day}.html:`, error.message);
        errorCount++;
    }
});

console.log(`\n📊 Résultat :`);
console.log(`   ✅ ${updatedCount} fichier(s) mis à jour`);
if (errorCount > 0) {
    console.log(`   ⚠️  ${errorCount} fichier(s) à vérifier manuellement`);
}
console.log('\n🎉 Terminé !');










