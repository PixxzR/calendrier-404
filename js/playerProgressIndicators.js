/**
 * ===================================
 * playerProgressIndicators.js - Badges & Stats Footer
 * Affiche la progression du joueur sur le calendrier
 * ===================================
 */

(function(window) {
    'use strict';

    /**
     * Ajoute un badge sur une case du calendrier
     * @param {HTMLElement} cell - La case
     * @param {string} type - Type de badge (played, won, lost)
     * @param {Object} gameData - Données du jeu
     */
    function addBadge(cell, type, gameData) {
        // Vérifie qu'un badge n'existe pas déjà
        const existingBadge = cell.querySelector('.progress-badge');
        if (existingBadge) {
            existingBadge.remove();
        }

        const badge = document.createElement('div');
        badge.className = `progress-badge progress-badge--${type}`;
        
        let icon = '';
        let tooltip = '';
        let color = '';

        switch(type) {
            case 'won':
                icon = '🏆';
                tooltip = `Gagné le ${formatDate(gameData.timestamp)}`;
                color = 'var(--noel-green)';
                break;
            case 'lost':
                icon = '❌';
                tooltip = `Joué le ${formatDate(gameData.timestamp)}`;
                color = 'var(--noel-red)';
                break;
            case 'played':
                icon = '✅';
                tooltip = `Joué le ${formatDate(gameData.timestamp)}`;
                color = 'var(--geek-cyan)';
                break;
        }

        badge.innerHTML = icon;
        badge.setAttribute('title', tooltip);
        badge.style.cssText = `
            position: absolute;
            top: 5px;
            right: 5px;
            width: 28px;
            height: 28px;
            display: flex;
            align-items: center;
            justify-content: center;
            background: ${color};
            border-radius: 50%;
            border: 2px solid var(--ascii-white);
            font-size: 0.9rem;
            z-index: 10;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
            animation: badge-pop 0.3s ease-out;
        `;

        cell.style.position = 'relative';
        cell.appendChild(badge);

        // Ajoute l'animation CSS si elle n'existe pas
        if (!document.getElementById('badge-animation')) {
            const style = document.createElement('style');
            style.id = 'badge-animation';
            style.textContent = `
                @keyframes badge-pop {
                    0% {
                        transform: scale(0) rotate(0deg);
                        opacity: 0;
                    }
                    50% {
                        transform: scale(1.2) rotate(180deg);
                    }
                    100% {
                        transform: scale(1) rotate(360deg);
                        opacity: 1;
                    }
                }
                
                .progress-badge:hover {
                    transform: scale(1.2);
                    transition: transform 0.2s ease;
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Formate une date ISO
     * @param {string} isoDate - Date ISO
     * @returns {string} Date formatée
     */
    function formatDate(isoDate) {
        try {
            const date = new Date(isoDate);
            return date.toLocaleDateString('fr-FR', {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return isoDate;
        }
    }

    /**
     * Ajoute les badges sur le calendrier
     */
    function addBadgesToCalendar() {
        if (!window.Auth || !window.Auth.isAuthenticated()) {
            return;
        }

        if (!window.GameTracker) {
            return;
        }

        const currentUser = window.Auth.getCurrentUser();
        const playerHistory = window.GameTracker.getPlayerHistory(currentUser);

        // Parcourt toutes les cases du calendrier
        const cells = document.querySelectorAll('.calendar-cell');
        
        cells.forEach(cell => {
            const dayNumber = parseInt(cell.getAttribute('data-day'));
            if (!dayNumber) return;

            // Cherche si le joueur a joué ce jour
            const dayGames = Object.entries(playerHistory).filter(([key, data]) => 
                data.dayNumber === dayNumber
            );

            if (dayGames.length > 0) {
                // Prend le dernier jeu joué ce jour (normalement il n'y en a qu'un)
                const [gameKey, gameData] = dayGames[dayGames.length - 1];
                
                const badgeType = gameData.result === 'win' ? 'won' : 'lost';
                addBadge(cell, badgeType, gameData);
            }
        });

        console.log(`%c✅ Badges ajoutés pour ${currentUser}`, 'color: #388E3C; font-weight: bold;');
    }

    /**
     * Crée le footer avec les stats personnelles
     */
    function createStatsFooter() {
        if (!window.Auth || !window.Auth.isAuthenticated()) {
            return;
        }

        if (!window.GameTracker) {
            return;
        }

        const currentUser = window.Auth.getCurrentUser();
        const stats = window.GameTracker.getPlayerStats(currentUser);
        const playerHistory = window.GameTracker.getPlayerHistory(currentUser);

        // Compte les jours uniques joués
        const daysPlayed = new Set(
            Object.values(playerHistory).map(game => game.dayNumber)
        ).size;

        const footer = document.createElement('div');
        footer.id = 'player-stats-footer';
        footer.innerHTML = `
            <div style="
                background: linear-gradient(135deg, var(--dark-gray), var(--medium-gray));
                border-top: 2px solid;
                border-image: linear-gradient(90deg, var(--noel-red), var(--geek-cyan), var(--noel-green)) 1;
                padding: var(--spacing-lg);
                margin-top: var(--spacing-xl);
                border-radius: 12px 12px 0 0;
            ">
                <!-- Toggle button -->
                <div style="text-align: center; margin-bottom: var(--spacing-md);">
                    <button id="toggle-stats-footer" style="
                        background: linear-gradient(135deg, var(--geek-cyan), var(--geek-cyan-bright));
                        color: var(--terminal-black);
                        border: 2px solid var(--ascii-white);
                        border-radius: 20px;
                        padding: 0.5rem 1.5rem;
                        font-weight: bold;
                        cursor: pointer;
                        transition: all var(--transition-normal);
                        font-family: 'Courier New', Monaco, monospace;
                        box-shadow: 0 2px 8px rgba(0, 255, 255, 0.3);
                    " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0, 255, 255, 0.5)';"
                       onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(0, 255, 255, 0.3)';">
                        📊 Tes statistiques
                    </button>
                </div>

                <!-- Stats content (hidden by default) -->
                <div id="stats-content" style="display: none;">
                    <h3 style="
                        text-align: center;
                        color: var(--geek-cyan);
                        font-size: 1.5rem;
                        margin-bottom: var(--spacing-lg);
                        text-transform: uppercase;
                        letter-spacing: 0.1em;
                    ">
                        📊 Tes statistiques
                    </h3>

                    <div style="
                        display: grid;
                        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                        gap: var(--spacing-md);
                        max-width: 1000px;
                        margin: 0 auto var(--spacing-lg);
                    ">
                        <!-- Jours joués -->
                        <div class="card" style="
                            text-align: center;
                            padding: var(--spacing-lg);
                            background: linear-gradient(135deg, var(--terminal-black), var(--dark-gray));
                        ">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📅</div>
                            <div style="
                                font-size: 1.8rem;
                                font-weight: bold;
                                color: var(--geek-cyan);
                                margin-bottom: 0.25rem;
                            ">${daysPlayed} / 18</div>
                            <div style="color: var(--light-gray); font-size: 0.9rem;">Jours joués</div>
                        </div>

                        <!-- Parties totales -->
                        <div class="card" style="
                            text-align: center;
                            padding: var(--spacing-lg);
                            background: linear-gradient(135deg, var(--terminal-black), var(--dark-gray));
                        ">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🎮</div>
                            <div style="
                                font-size: 1.8rem;
                                font-weight: bold;
                                color: var(--geek-cyan);
                                margin-bottom: 0.25rem;
                            ">${stats.totalGames}</div>
                            <div style="color: var(--light-gray); font-size: 0.9rem;">Parties</div>
                        </div>

                        <!-- Victoires -->
                        <div class="card" style="
                            text-align: center;
                            padding: var(--spacing-lg);
                            background: linear-gradient(135deg, rgba(56, 142, 60, 0.2), var(--dark-gray));
                        ">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🏆</div>
                            <div style="
                                font-size: 1.8rem;
                                font-weight: bold;
                                color: var(--noel-green-bright);
                                margin-bottom: 0.25rem;
                            ">${stats.wins}</div>
                            <div style="color: var(--light-gray); font-size: 0.9rem;">Victoires</div>
                        </div>

                        <!-- Taux de réussite -->
                        <div class="card" style="
                            text-align: center;
                            padding: var(--spacing-lg);
                            background: linear-gradient(135deg, var(--terminal-black), var(--dark-gray));
                        ">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">📈</div>
                            <div style="
                                font-size: 1.8rem;
                                font-weight: bold;
                                color: var(--geek-purple-bright);
                                margin-bottom: 0.25rem;
                            ">${stats.winRate}%</div>
                            <div style="color: var(--light-gray); font-size: 0.9rem;">Taux réussite</div>
                        </div>

                        <!-- Gains -->
                        <div class="card" style="
                            text-align: center;
                            padding: var(--spacing-lg);
                            background: linear-gradient(135deg, rgba(211, 47, 47, 0.2), var(--dark-gray));
                        ">
                            <div style="font-size: 2rem; margin-bottom: 0.5rem;">🎁</div>
                            <div style="
                                font-size: 1.8rem;
                                font-weight: bold;
                                color: var(--noel-red-bright);
                                margin-bottom: 0.25rem;
                            ">${stats.prizes.length}</div>
                            <div style="color: var(--light-gray); font-size: 0.9rem;">Gains</div>
                        </div>
                    </div>

                    <!-- Liste des gains -->
                    ${stats.prizes.length > 0 ? `
                    <div style="
                        max-width: 600px;
                        margin: 0 auto;
                        padding: var(--spacing-lg);
                        background: linear-gradient(135deg, var(--terminal-black), var(--dark-gray));
                        border-radius: 8px;
                        border: 2px solid var(--noel-green);
                    ">
                        <h4 style="
                            color: var(--noel-green-bright);
                            margin-bottom: var(--spacing-md);
                            text-align: center;
                            text-transform: uppercase;
                            letter-spacing: 0.05em;
                        ">🎁 Tes gains remportés</h4>
                        <div style="
                            display: flex;
                            flex-wrap: wrap;
                            gap: var(--spacing-sm);
                            justify-content: center;
                        ">
                            ${stats.prizes.map(prize => `
                                <span style="
                                    background: var(--noel-green);
                                    color: var(--ascii-white);
                                    padding: 0.5rem 1rem;
                                    border-radius: 20px;
                                    font-weight: bold;
                                    font-size: 0.9rem;
                                    box-shadow: 0 2px 8px rgba(56, 142, 60, 0.3);
                                ">🏆 ${prize}</span>
                            `).join('')}
                        </div>
                    </div>
                    ` : `
                    <div style="
                        text-align: center;
                        padding: var(--spacing-lg);
                        color: var(--light-gray);
                        font-style: italic;
                    ">
                        Aucun gain remporté pour le moment... Continue de jouer ! 💪
                    </div>
                    `}

                    <!-- Barre de progression -->
                    <div style="
                        max-width: 800px;
                        margin: var(--spacing-lg) auto 0;
                        text-align: center;
                    ">
                        <p style="color: var(--geek-cyan); margin-bottom: var(--spacing-sm); font-weight: bold;">
                            Progression globale
                        </p>
                        <div style="
                            width: 100%;
                            height: 30px;
                            background: var(--medium-gray);
                            border-radius: 15px;
                            overflow: hidden;
                            border: 2px solid var(--geek-cyan);
                            position: relative;
                        ">
                            <div style="
                                height: 100%;
                                width: ${(daysPlayed / 18 * 100)}%;
                                background: linear-gradient(90deg, var(--noel-green), var(--geek-cyan));
                                transition: width 1s ease-out;
                                display: flex;
                                align-items: center;
                                justify-content: center;
                                color: var(--ascii-white);
                                font-weight: bold;
                                font-size: 0.9rem;
                            ">
                                ${daysPlayed} / 18
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Insère avant le footer existant
        const existingFooter = document.querySelector('.footer');
        if (existingFooter) {
            existingFooter.parentNode.insertBefore(footer, existingFooter);
        } else {
            document.querySelector('.container').appendChild(footer);
        }

        // Gère le toggle
        const toggleBtn = document.getElementById('toggle-stats-footer');
        const statsContent = document.getElementById('stats-content');
        let isOpen = false;

        toggleBtn.addEventListener('click', () => {
            isOpen = !isOpen;
            statsContent.style.display = isOpen ? 'block' : 'none';
            toggleBtn.textContent = isOpen ? '✖️ Fermer' : '📊 Tes statistiques';
            
            if (isOpen) {
                statsContent.style.animation = 'modal-appear 0.5s ease-out';
            }
        });

        console.log(`%c✅ Footer stats créé pour ${currentUser}`, 'color: #00FFFF; font-weight: bold;');
    }

    /**
     * Initialise les indicateurs de progression
     */
    function initProgressIndicators() {
        // Attend que le calendrier soit généré
        const checkCalendar = setInterval(() => {
            const calendar = document.getElementById('calendar');
            if (calendar && calendar.children.length > 0) {
                clearInterval(checkCalendar);
                
                // Ajoute les badges
                addBadgesToCalendar();
                
                // Crée le footer
                createStatsFooter();
            }
        }, 100);

        // Timeout après 5 secondes
        setTimeout(() => {
            clearInterval(checkCalendar);
        }, 5000);
    }

    // Export des fonctions publiques
    window.PlayerProgressIndicators = {
        init: initProgressIndicators,
        addBadges: addBadgesToCalendar,
        createFooter: createStatsFooter
    };

    // Auto-initialisation au chargement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initProgressIndicators);
    } else {
        initProgressIndicators();
    }

    // Log de chargement du module
    console.log('%c✨ Module PlayerProgressIndicators chargé', 'color: #9C27B0; font-weight: bold;');

})(window);










