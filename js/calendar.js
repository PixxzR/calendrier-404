// Génération et gestion du calendrier de l'Avent
(function() {
    'use strict';

    // Configuration
    const TOTAL_DAYS = 24;
    const WORKING_DAYS = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24];
    const WEEKEND_DAYS = [6, 7, 13, 14, 20, 21];
    const TEST_MODE_KEY = 'advent_test_mode';
    
    // Icônes décoratives selon le jour
    const DAY_ICONS = {
        1: '🎁', 2: '🎅', 3: '🎄', 4: '⛄', 5: '🔔',
        8: '✨', 9: '🎁', 10: '🎅', 11: '🎄', 12: '⛄',
        15: '🔔', 16: '✨', 17: '🎁', 18: '🎅', 19: '🎄',
        22: '⛄', 23: '🔔', 24: '🎁'
    };

    /**
     * Vérifie si le mode test est activé
     * @returns {boolean}
     */
    function isTestMode() {
        return localStorage.getItem(TEST_MODE_KEY) === 'true';
    }

    /**
     * Active ou désactive le mode test
     * @param {boolean} enabled
     */
    function setTestMode(enabled) {
        localStorage.setItem(TEST_MODE_KEY, enabled.toString());
        console.log(`🔓 Mode Test ${enabled ? 'ACTIVÉ' : 'DÉSACTIVÉ'}`);
    }

    /**
     * Obtient la date actuelle et le jour du mois
     * @returns {Object} { currentDay, currentDate }
     */
    function getCurrentDate() {
        const now = new Date();
        const currentDay = now.getDate();
        const currentMonth = now.getMonth(); // 0-11 (0 = Janvier)
        
        // Pour les tests, décommenter et ajuster :
        // return { currentDay: 5, currentMonth: 11 }; // Simule le 5 décembre
        
        return { currentDay, currentMonth };
    }

    /**
     * Détermine le statut d'une case du calendrier
     * @param {number} dayNumber - Numéro du jour (1-24)
     * @returns {string} - 'past', 'current', 'future', 'weekend'
     */
    function getDayStatus(dayNumber) {
        // Mode test : tous les jours ouvrés sont accessibles
        if (isTestMode()) {
            if (WEEKEND_DAYS.includes(dayNumber)) {
                return 'weekend';
            }
            if (!WORKING_DAYS.includes(dayNumber)) {
                return 'weekend';
            }
            return 'current'; // Tous les jours ouvrés sont considérés comme accessibles
        }
        
        const { currentDay, currentMonth } = getCurrentDate();
        
        // Si on n'est pas en décembre, on considère tous les jours comme futurs (sauf en mode test)
        if (currentMonth !== 11) {
            return 'future';
        }
        
        // Vérifie si c'est un weekend
        if (WEEKEND_DAYS.includes(dayNumber)) {
            return 'weekend';
        }
        
        // Vérifie si c'est un jour ouvré
        if (!WORKING_DAYS.includes(dayNumber)) {
            return 'weekend';
        }
        
        // Compare avec la date actuelle
        if (dayNumber < currentDay) {
            return 'past';
        } else if (dayNumber === currentDay) {
            return 'current';
        } else {
            return 'future';
        }
    }

    /**
     * Génère une case du calendrier
     * @param {number} dayNumber - Numéro du jour
     * @returns {HTMLElement} - Élément div de la case
     */
    function createDayCell(dayNumber) {
        const cell = document.createElement('div');
        const status = getDayStatus(dayNumber);
        const isWeekend = WEEKEND_DAYS.includes(dayNumber);
        
        cell.className = `calendar-cell calendar-cell--${status}`;
        cell.setAttribute('data-day', dayNumber);
        
        // Contenu de la case
        const dayNumberEl = document.createElement('div');
        dayNumberEl.className = 'calendar-cell__number';
        dayNumberEl.textContent = dayNumber;
        
        const iconEl = document.createElement('div');
        iconEl.className = 'calendar-cell__icon';
        
        if (isWeekend) {
            iconEl.textContent = '😴';
            cell.setAttribute('aria-label', `Jour ${dayNumber} - Weekend, repos`);
        } else if (status === 'future') {
            iconEl.textContent = '🔒';
            cell.setAttribute('aria-label', `Jour ${dayNumber} - Verrouillé`);
        } else {
            iconEl.textContent = DAY_ICONS[dayNumber] || '🎁';
            cell.setAttribute('aria-label', `Jour ${dayNumber} - ${status === 'current' ? 'Aujourd\'hui !' : 'Disponible'}`);
        }
        
        cell.appendChild(dayNumberEl);
        cell.appendChild(iconEl);
        
        // Gestion des événements
        if (status === 'current' || status === 'past') {
            cell.classList.add('calendar-cell--clickable');
            cell.setAttribute('role', 'button');
            cell.setAttribute('tabindex', '0');
            
            // Click
            cell.addEventListener('click', () => handleDayClick(dayNumber, status));
            
            // Keyboard (Enter ou Espace)
            cell.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleDayClick(dayNumber, status);
                }
            });
        } else if (status === 'future') {
            cell.setAttribute('aria-disabled', 'true');
            cell.style.cursor = 'not-allowed';
            
            // Click sur jour futur → shake animation
            cell.addEventListener('click', () => {
                cell.classList.add('shake');
                showToast('⏳ Patience, ce jour n\'est pas encore arrivé !');
                setTimeout(() => cell.classList.remove('shake'), 500);
            });
        } else if (isWeekend) {
            cell.setAttribute('aria-disabled', 'true');
            cell.style.cursor = 'not-allowed';
        }
        
        return cell;
    }

    /**
     * Gère le clic sur une case de jour
     * @param {number} dayNumber - Numéro du jour
     * @param {string} status - Statut du jour
     */
    async function handleDayClick(dayNumber, status) {
        // Vérifie si le jour est de type "404"
        try {
            const response = await fetch('assets/data/days.json');
            const data = await response.json();
            const dayConfig = data.days[dayNumber.toString()];
            
            if (dayConfig && dayConfig.type === '404') {
                // Redirige directement vers la page 404
                window.location.href = '404.html';
                return;
            }
        } catch (error) {
            console.warn('Impossible de charger la config du jour, redirection normale', error);
        }
        
        // Redirection normale
        if (status === 'past') {
            showToast('📜 Contenu archivé - Vous consultez un jour passé');
            setTimeout(() => {
                window.location.href = `day/${dayNumber}.html`;
            }, 1000);
        } else if (status === 'current') {
            window.location.href = `day/${dayNumber}.html`;
        }
    }

    /**
     * Affiche un message toast
     * @param {string} message - Message à afficher
     */
    function showToast(message) {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.classList.add('toast--visible');
        
        setTimeout(() => {
            toast.classList.remove('toast--visible');
        }, 3000);
    }

    /**
     * Initialise le mode test (switch et badge)
     */
    function initTestMode() {
        const testModeSwitch = document.getElementById('testModeSwitch');
        const testModeInfo = document.getElementById('testModeInfo');
        
        if (!testModeSwitch || !testModeInfo) {
            return; // Pas de switch sur cette page
        }
        
        // Restaure l'état du mode test depuis localStorage
        const testMode = isTestMode();
        testModeSwitch.checked = testMode;
        
        // Affiche le badge si le mode test est activé
        if (testMode) {
            testModeInfo.classList.add('visible');
        }
        
        // Écoute les changements du switch
        testModeSwitch.addEventListener('change', function() {
            const enabled = this.checked;
            setTestMode(enabled);
            
            // Affiche/masque le badge
            if (enabled) {
                testModeInfo.classList.add('visible');
                showToast('🔓 Mode Test Activé - Tous les jours sont accessibles !');
            } else {
                testModeInfo.classList.remove('visible');
                showToast('🔒 Mode Production - Restrictions de date activées');
            }
            
            // Régénère le calendrier avec le nouveau statut
            regenerateCalendar();
        });
    }

    /**
     * Régénère le calendrier (après changement de mode test)
     */
    function regenerateCalendar() {
        const calendarGrid = document.getElementById('calendar');
        calendarGrid.innerHTML = '';
        
        for (let day = 1; day <= TOTAL_DAYS; day++) {
            const cell = createDayCell(day);
            calendarGrid.appendChild(cell);
        }
    }

    /**
     * Génère la grille complète du calendrier
     */
    function generateCalendar() {
        const calendarGrid = document.getElementById('calendar');
        
        for (let day = 1; day <= TOTAL_DAYS; day++) {
            const cell = createDayCell(day);
            calendarGrid.appendChild(cell);
        }
        
        // Initialise le mode test
        initTestMode();
        
        // Effet neige
        createSnowflakes();
    }

    /**
     * Crée des flocons de neige animés
     */
    function createSnowflakes() {
        const snowContainer = document.querySelector('.snow-container');
        const snowflakeCount = 50;
        
        for (let i = 0; i < snowflakeCount; i++) {
            const snowflake = document.createElement('div');
            snowflake.className = 'snowflake';
            snowflake.textContent = '❄';
            snowflake.style.left = `${Math.random() * 100}%`;
            snowflake.style.animationDuration = `${Math.random() * 3 + 2}s`;
            snowflake.style.animationDelay = `${Math.random() * 2}s`;
            snowflake.style.opacity = Math.random();
            snowflake.style.fontSize = `${Math.random() * 10 + 10}px`;
            snowContainer.appendChild(snowflake);
        }
    }

    // Export pour utilisation dans d'autres modules
    window.AdventCalendar = {
        isTestMode: isTestMode,
        TEST_MODE_KEY: TEST_MODE_KEY
    };

    // Initialisation au chargement du DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', generateCalendar);
    } else {
        generateCalendar();
    }
})();

