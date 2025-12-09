/**
 * ===================================
 * alreadyPlayedModal.js - Modale "Déjà Joué"
 * Affiche un message quand un joueur a déjà joué à un jeu
 * ===================================
 */

(function(window) {
    'use strict';

    /**
     * Formate une date ISO en format lisible
     * @param {string} isoDate - Date au format ISO
     * @returns {string} Date formatée
     */
    function formatDate(isoDate) {
        try {
            const date = new Date(isoDate);
            const options = {
                day: '2-digit',
                month: 'long',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            };
            return date.toLocaleDateString('fr-FR', options);
        } catch (e) {
            return isoDate;
        }
    }

    /**
     * Crée le HTML de la modale "Déjà joué"
     * @param {Object} gameRecord - Enregistrement de la partie
     * @param {string} username - Nom du joueur
     * @returns {string} HTML de la modale
     */
    function createModalHTML(gameRecord, username) {
        const resultIcon = gameRecord.result === 'win' ? '🏆' : '😢';
        const resultText = gameRecord.result === 'win' ? 'Victoire' : 'Défaite';
        const resultColor = gameRecord.result === 'win' ? 'var(--noel-green-bright)' : 'var(--noel-red-bright)';

        return `
            <div class="modal modal--visible" id="alreadyPlayedModal">
                <div class="modal__content" style="max-width: 600px;">
                    <button class="modal__close" id="closeModal" aria-label="Fermer">×</button>
                    
                    <div style="text-align: center; padding: var(--spacing-xl);">
                        <!-- Icône principale -->
                        <div style="font-size: 5rem; margin-bottom: var(--spacing-md); animation: icon-bounce 1s ease-in-out infinite;">
                            🔒
                        </div>

                        <!-- Titre -->
                        <h2 style="
                            font-size: clamp(1.5rem, 4vw, 2rem);
                            background: linear-gradient(135deg, var(--noel-red-bright), var(--geek-purple-bright));
                            -webkit-background-clip: text;
                            -webkit-text-fill-color: transparent;
                            background-clip: text;
                            margin-bottom: var(--spacing-md);
                            font-weight: bold;
                        ">
                            Tu as déjà joué !
                        </h2>

                        <!-- Message -->
                        <p style="
                            color: var(--geek-cyan);
                            font-size: 1.1rem;
                            margin-bottom: var(--spacing-xl);
                            line-height: 1.6;
                        ">
                            Une seule tentative par personne pour laisser sa chance à tout le monde 🎅
                        </p>

                        <!-- Carte de résultat -->
                        <div class="card" style="
                            margin-bottom: var(--spacing-lg);
                            text-align: left;
                            background: linear-gradient(135deg, var(--terminal-black), var(--dark-gray));
                        ">
                            <h3 style="
                                color: var(--noel-green-bright);
                                font-size: 1.2rem;
                                margin-bottom: var(--spacing-md);
                                text-align: center;
                                text-transform: uppercase;
                                letter-spacing: 0.05em;
                            ">
                                📊 Ta tentative précédente
                            </h3>

                            <div style="display: flex; flex-direction: column; gap: var(--spacing-md);">
                                <!-- Date -->
                                <div style="
                                    display: flex;
                                    justify-content: space-between;
                                    padding: var(--spacing-sm);
                                    background: rgba(0, 255, 255, 0.1);
                                    border-radius: 4px;
                                    border-left: 3px solid var(--geek-cyan);
                                ">
                                    <span style="color: var(--light-gray);">📅 Date</span>
                                    <span style="color: var(--ascii-white); font-weight: bold;">
                                        ${formatDate(gameRecord.timestamp)}
                                    </span>
                                </div>

                                <!-- Résultat -->
                                <div style="
                                    display: flex;
                                    justify-content: space-between;
                                    padding: var(--spacing-sm);
                                    background: rgba(0, 255, 255, 0.1);
                                    border-radius: 4px;
                                    border-left: 3px solid ${resultColor};
                                ">
                                    <span style="color: var(--light-gray);">${resultIcon} Résultat</span>
                                    <span style="color: ${resultColor}; font-weight: bold;">
                                        ${resultText}
                                    </span>
                                </div>

                                <!-- Score -->
                                ${gameRecord.score !== undefined && gameRecord.score !== null ? `
                                <div style="
                                    display: flex;
                                    justify-content: space-between;
                                    padding: var(--spacing-sm);
                                    background: rgba(0, 255, 255, 0.1);
                                    border-radius: 4px;
                                    border-left: 3px solid var(--geek-purple);
                                ">
                                    <span style="color: var(--light-gray);">🎯 Score</span>
                                    <span style="color: var(--ascii-white); font-weight: bold;">
                                        ${gameRecord.score}
                                    </span>
                                </div>
                                ` : ''}

                                <!-- Gain -->
                                ${gameRecord.prize ? `
                                <div style="
                                    display: flex;
                                    justify-content: space-between;
                                    padding: var(--spacing-sm);
                                    background: rgba(56, 142, 60, 0.2);
                                    border-radius: 4px;
                                    border-left: 3px solid var(--noel-green-bright);
                                ">
                                    <span style="color: var(--light-gray);">🎁 Gain remporté</span>
                                    <span style="color: var(--noel-green-bright); font-weight: bold;">
                                        ${gameRecord.prize}
                                    </span>
                                </div>
                                ` : ''}
                            </div>
                        </div>

                        <!-- Message encouragement -->
                        <p style="
                            color: var(--light-gray);
                            font-style: italic;
                            margin-bottom: var(--spacing-lg);
                            font-size: 0.95rem;
                        ">
                            ${gameRecord.result === 'win' 
                                ? '✨ Bien joué ! Tu as déjà gagné ce défi !' 
                                : '💪 C\'était une bonne tentative ! Reviens demain pour un nouveau défi !'
                            }
                        </p>

                        <!-- Bouton retour -->
                        <button 
                            class="button" 
                            id="backToCalendar"
                            style="width: 100%; max-width: 300px;"
                        >
                            🎄 Retour au calendrier
                        </button>
                    </div>
                </div>
            </div>

            <style>
                @keyframes icon-bounce {
                    0%, 100% { transform: translateY(0) rotate(0deg); }
                    25% { transform: translateY(-10px) rotate(-5deg); }
                    75% { transform: translateY(-10px) rotate(5deg); }
                }
            </style>
        `;
    }

    /**
     * Affiche la modale "Déjà joué"
     * @param {string} username - Nom du joueur
     * @param {number} dayNumber - Numéro du jour
     * @param {string} gameType - Type de jeu
     */
    function showAlreadyPlayedModal(username, dayNumber, gameType) {
        // Récupère l'enregistrement de la partie
        const gameRecord = window.GameTracker.getGameRecord(username, dayNumber, gameType);

        if (!gameRecord) {
            console.error('Aucun enregistrement trouvé pour cette partie');
            return;
        }

        // Crée la modale
        const modalHTML = createModalHTML(gameRecord, username);
        
        // Insère dans le DOM
        const modalContainer = document.createElement('div');
        modalContainer.innerHTML = modalHTML;
        document.body.appendChild(modalContainer.firstElementChild);

        // Ajoute les événements
        const closeButton = document.getElementById('closeModal');
        const backButton = document.getElementById('backToCalendar');
        const modal = document.getElementById('alreadyPlayedModal');

        function closeModal() {
            modal.classList.remove('modal--visible');
            setTimeout(() => {
                modal.remove();
            }, 300);
        }

        function goToCalendar() {
            window.location.href = '/index.html';
        }

        closeButton.addEventListener('click', closeModal);
        backButton.addEventListener('click', goToCalendar);

        // Ferme aussi avec Escape
        function handleEscape(e) {
            if (e.key === 'Escape') {
                closeModal();
                document.removeEventListener('keydown', handleEscape);
            }
        }
        document.addEventListener('keydown', handleEscape);

        // Ferme si clic en dehors de la modale
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal();
            }
        });

        console.log(`%c🔒 Modale "Déjà joué" affichée pour ${username}`, 'color: #F57C00;');
    }

    /**
     * Affiche un bandeau discret pour l'admin
     */
    function showAdminBypassBanner() {
        // Vérifie si le bandeau n'existe pas déjà
        if (document.getElementById('admin-bypass-banner')) return;

        const banner = document.createElement('div');
        banner.id = 'admin-bypass-banner';
        banner.innerHTML = `
            <div style="
                position: fixed;
                top: 20px;
                right: 20px;
                background: linear-gradient(135deg, var(--geek-purple), var(--geek-purple-bright));
                color: var(--ascii-white);
                padding: var(--spacing-sm) var(--spacing-md);
                border-radius: 8px;
                border: 2px solid var(--geek-cyan);
                box-shadow: 
                    0 0 20px rgba(156, 39, 176, 0.5),
                    var(--shadow-md);
                z-index: 9998;
                font-size: 0.9rem;
                font-weight: bold;
                animation: slide-in 0.3s ease-out;
            ">
                👑 Mode Admin : Restrictions désactivées
            </div>

            <style>
                @keyframes slide-in {
                    from {
                        opacity: 0;
                        transform: translateX(100px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
            </style>
        `;

        document.body.appendChild(banner.firstElementChild);

        // Auto-supprime après 5 secondes
        setTimeout(() => {
            const bannerEl = document.getElementById('admin-bypass-banner');
            if (bannerEl) {
                bannerEl.style.opacity = '0';
                bannerEl.style.transform = 'translateX(100px)';
                setTimeout(() => bannerEl.remove(), 300);
            }
        }, 5000);
    }

    /**
     * Vérifie si le joueur peut jouer et affiche la modale si nécessaire
     * @param {string} username - Nom du joueur
     * @param {number} dayNumber - Numéro du jour
     * @param {string} gameType - Type de jeu
     * @returns {boolean} true si peut jouer, false sinon
     */
    function checkAndShowModal(username, dayNumber, gameType) {
        // Vérifie si admin
        if (window.Auth && window.Auth.isAdmin()) {
            showAdminBypassBanner();
            return true;
        }

        // Vérifie si peut jouer
        const canPlay = window.GameTracker.canPlay(username, dayNumber, gameType);

        if (!canPlay) {
            showAlreadyPlayedModal(username, dayNumber, gameType);
            return false;
        }

        return true;
    }

    // Export des fonctions publiques
    window.AlreadyPlayedModal = {
        show: showAlreadyPlayedModal,
        checkAndShow: checkAndShowModal,
        showAdminBypass: showAdminBypassBanner
    };

    // Log de chargement du module
    console.log('%c✨ Module AlreadyPlayedModal chargé', 'color: #D32F2F; font-weight: bold;');

})(window);










