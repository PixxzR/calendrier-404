/**
 * ===================================
 * dateCheck.js - Contrôle Temporel
 * Vérifie si l'utilisateur peut accéder au contenu du jour
 * ===================================
 */

(function(window) {
    'use strict';

    // Configuration
    const WORKING_DAYS = [1, 2, 3, 4, 5, 8, 9, 10, 11, 12, 15, 16, 17, 18, 19, 22, 23, 24];
    const WEEKEND_DAYS = [6, 7, 13, 14, 20, 21];
    const TEST_MODE_KEY = 'advent_test_mode';

    /**
     * Vérifie si le mode test est activé (lecture directe du localStorage)
     * @returns {boolean}
     */
    function isTestMode() {
        return localStorage.getItem(TEST_MODE_KEY) === 'true';
    }

    /**
     * Vérifie si l'accès au jour est autorisé
     * @param {number} dayNumber - Numéro du jour demandé (1-24)
     * @returns {Object} { allowed: boolean, reason: string, message: string }
     */
    function checkDayAccess(dayNumber) {
        // Validation du numéro de jour
        if (!dayNumber || dayNumber < 1 || dayNumber > 24) {
            return {
                allowed: false,
                reason: 'invalid',
                message: 'Numéro de jour invalide'
            };
        }

        // Mode test : autorise l'accès à tous les jours ouvrés
        if (isTestMode()) {
            console.log('%c🔓 MODE TEST DÉTECTÉ', 'color: #9C27B0; font-size: 14px; font-weight: bold;');
            console.log('%cVérification de date désactivée pour le jour ' + dayNumber, 'color: #F57C00;');
            
            // Vérifie uniquement si c'est un weekend
            if (WEEKEND_DAYS.includes(dayNumber)) {
                return {
                    allowed: false,
                    reason: 'weekend',
                    message: 'Même le Père Noël se repose le weekend ! 😴'
                };
            }
            
            // Vérifie si c'est un jour ouvré
            if (!WORKING_DAYS.includes(dayNumber)) {
                return {
                    allowed: false,
                    reason: 'not-working-day',
                    message: 'Ce jour n\'est pas un jour ouvré'
                };
            }
            
            return {
                allowed: true,
                reason: 'test-mode',
                message: '🔓 Mode Test Activé - Accès autorisé'
            };
        }

        // Récupération de la date actuelle
        const now = new Date();
        const currentDay = now.getDate();
        const currentMonth = now.getMonth(); // 0-11 (0 = Janvier, 11 = Décembre)
        const currentYear = now.getFullYear();

        // Vérification du mois (doit être décembre)
        if (currentMonth !== 11) {
            return {
                allowed: false,
                reason: 'wrong-month',
                message: 'Le calendrier de l\'Avent n\'est accessible qu\'en décembre'
            };
        }

        // Vérification si c'est un weekend
        if (WEEKEND_DAYS.includes(dayNumber)) {
            return {
                allowed: false,
                reason: 'weekend',
                message: 'Même le Père Noël se repose le weekend ! 😴'
            };
        }

        // Vérification si c'est un jour ouvré
        if (!WORKING_DAYS.includes(dayNumber)) {
            return {
                allowed: false,
                reason: 'not-working-day',
                message: 'Ce jour n\'est pas un jour ouvré'
            };
        }

        // Vérification si le jour est dans le futur
        if (dayNumber > currentDay) {
            return {
                allowed: false,
                reason: 'future',
                message: `Trop pressé ! Ce jour n'est pas encore arrivé 🔮 (nous sommes le ${currentDay} décembre)`
            };
        }

        // Vérification si le jour est dans le passé
        if (dayNumber < currentDay) {
            return {
                allowed: true,
                reason: 'past',
                message: '📜 Vous consultez un contenu archivé'
            };
        }

        // Le jour est aujourd'hui !
        return {
            allowed: true,
            reason: 'current',
            message: '🎉 Bienvenue au contenu du jour !'
        };
    }

    /**
     * Redirige vers la page 404 avec la raison
     * @param {string} reason - Raison de la redirection
     * @param {number} dayNumber - Numéro du jour
     */
    function redirectTo404(reason, dayNumber) {
        const url = `/404.html?reason=${reason}&day=${dayNumber}`;
        window.location.href = url;
    }

    /**
     * Affiche une bannière d'avertissement en haut de page
     * @param {string} message - Message à afficher
     * @param {string} type - Type de bannière ('warning', 'info', 'error')
     */
    function showBanner(message, type = 'info') {
        // Supprime l'ancienne bannière si elle existe
        const oldBanner = document.getElementById('access-banner');
        if (oldBanner) {
            oldBanner.remove();
        }

        // Crée la bannière
        const banner = document.createElement('div');
        banner.id = 'access-banner';
        banner.className = `banner banner--${type}`;
        banner.textContent = message;
        banner.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            padding: 1rem;
            text-align: center;
            font-weight: bold;
            z-index: 10000;
            animation: slideDown 0.3s ease-out;
        `;

        // Couleurs selon le type
        const colors = {
            info: 'background: #388E3C; color: #F5F5F5;',
            warning: 'background: #F57C00; color: #F5F5F5;',
            error: 'background: #D32F2F; color: #F5F5F5;'
        };
        banner.style.cssText += colors[type] || colors.info;

        // Ajoute l'animation
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideDown {
                from {
                    transform: translateY(-100%);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(style);

        // Insère la bannière
        document.body.insertBefore(banner, document.body.firstChild);

        // Ajuste le padding du body pour éviter le contenu caché
        document.body.style.paddingTop = banner.offsetHeight + 'px';
    }

    /**
     * Initialise le contrôle d'accès pour une page de jour
     * @param {number} dayNumber - Numéro du jour de la page
     * @param {Object} options - Options de configuration
     */
    function initDayCheck(dayNumber, options = {}) {
        const defaults = {
            redirectOnDenied: true,
            showBannerOnPast: true,
            onAccessGranted: null,
            onAccessDenied: null
        };

        const config = { ...defaults, ...options };

        // Vérifie l'accès
        const accessCheck = checkDayAccess(dayNumber);

        // Message de sécurité dans la console
        console.log(`%c🔒 Security Check - Jour ${dayNumber}`, 'color: #00FFFF; font-size: 14px; font-weight: bold;');
        console.log(`%cStatut: ${accessCheck.allowed ? '✅ ACCÈS AUTORISÉ' : '❌ ACCÈS REFUSÉ'}`, 
            `color: ${accessCheck.allowed ? '#388E3C' : '#D32F2F'}; font-weight: bold;`);
        console.log(`Raison: ${accessCheck.reason}`);
        console.log(`Message: ${accessCheck.message}`);

        // Message anti-triche rigolo
        if (!accessCheck.allowed) {
            console.log('%c⚠️ Tentative de triche détectée ! 🎅', 'color: #D32F2F; font-size: 12px;');
            console.log('%cLe Père Noël voit tout... même ton DevTools ! 👀', 'color: #F57C00;');
            console.log('%c(Mais bon, on est entre devs, on sait que c\'est contournable 😉)', 'color: #9C27B0; font-style: italic;');
        }

        // Gestion de l'accès refusé
        if (!accessCheck.allowed) {
            if (config.onAccessDenied) {
                config.onAccessDenied(accessCheck);
            }
            
            if (config.redirectOnDenied) {
                redirectTo404(accessCheck.reason, dayNumber);
            }
            
            return accessCheck;
        }

        // Gestion de l'accès autorisé
        if (config.onAccessGranted) {
            config.onAccessGranted(accessCheck);
        }

        // Affiche une bannière si c'est un jour passé
        if (accessCheck.reason === 'past' && config.showBannerOnPast) {
            showBanner(accessCheck.message, 'warning');
        }

        // Affiche une bannière si c'est aujourd'hui
        if (accessCheck.reason === 'current') {
            showBanner(accessCheck.message, 'info');
        }

        // Affiche une bannière si c'est en mode test
        if (accessCheck.reason === 'test-mode') {
            showBanner(accessCheck.message, 'warning');
        }

        return accessCheck;
    }

    /**
     * Récupère le numéro de jour depuis l'URL
     * @returns {number|null} Numéro du jour ou null si non trouvé
     */
    function getDayNumberFromURL() {
        const path = window.location.pathname;
        const match = path.match(/\/day\/(\d+)\.html/);
        return match ? parseInt(match[1], 10) : null;
    }

    /**
     * Alias public pour getDayNumberFromURL (utilisé par les jeux)
     * @returns {number|null}
     */
    function getDayNumber() {
        return getDayNumberFromURL();
    }

    /**
     * Auto-initialise si on est sur une page de jour
     */
    function autoInit() {
        const dayNumber = getDayNumberFromURL();
        if (dayNumber) {
            initDayCheck(dayNumber);
        }
    }

    // Export des fonctions
    window.DateCheck = {
        checkDayAccess,
        initDayCheck,
        getDayNumberFromURL,
        getDayNumber,
        redirectTo404,
        showBanner
    };

    // Auto-initialisation au chargement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', autoInit);
    } else {
        autoInit();
    }

})(window);

