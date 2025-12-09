/**
 * ===================================
 * prizeModal.js - Gestion de la Modale de Gain
 * Affiche les gains remportés
 * ===================================
 */

(function(window) {
    'use strict';

    /**
     * Affiche la modale de gain
     * @param {string} prizeId - ID du gain dans gains.json
     */
    async function showPrizeModal(prizeId) {
        try {
            // Charge les données des gains
            const response = await fetch('../assets/data/gains.json');
            if (!response.ok) {
                throw new Error('Impossible de charger les gains');
            }
            const gains = await response.json();
            const prize = gains[prizeId];

            if (!prize) {
                throw new Error(`Gain "${prizeId}" introuvable`);
            }

            // Récupère la modale
            const modal = document.getElementById('prize-modal');
            if (!modal) {
                console.error('Modale prize-modal introuvable');
                return;
            }

            // Met à jour le contenu
            document.getElementById('prize-image').src = `../assets/gains/${prize.image}`;
            document.getElementById('prize-image').alt = prize.nom;
            document.getElementById('prize-name').textContent = prize.nom;
            document.getElementById('prize-description').textContent = prize.description;

            // Affiche la modale
            modal.classList.add('modal--visible');

            // Crée des confettis
            createConfetti();

            // Événements de fermeture
            setupModalEvents(modal);

        } catch (error) {
            console.error('Erreur affichage gain:', error);
            alert(`Erreur : ${error.message}`);
        }
    }

    /**
     * Configure les événements de la modale
     * @param {HTMLElement} modal
     */
    function setupModalEvents(modal) {
        const closeBtn = document.getElementById('close-prize-modal');

        // Bouton fermer
        const closeHandler = () => {
            modal.classList.remove('modal--visible');
        };

        closeBtn.removeEventListener('click', closeHandler);
        closeBtn.addEventListener('click', closeHandler);

        // Clic sur l'overlay
        const overlayHandler = (e) => {
            if (e.target === modal) {
                modal.classList.remove('modal--visible');
            }
        };
        modal.removeEventListener('click', overlayHandler);
        modal.addEventListener('click', overlayHandler);

        // Touche Échap
        const escHandler = (e) => {
            if (e.key === 'Escape') {
                modal.classList.remove('modal--visible');
                document.removeEventListener('keydown', escHandler);
            }
        };
        document.addEventListener('keydown', escHandler);
    }

    /**
     * Crée des confettis animés
     */
    function createConfetti() {
        const colors = ['#D32F2F', '#388E3C', '#00FFFF', '#9C27B0', '#FFD93D'];
        const confettiCount = 100;
        const duration = 5000;

        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                
                confetti.textContent = ['🎄', '⭐', '❄️', '🎁', '✨'][Math.floor(Math.random() * 5)];
                
                confetti.style.cssText = `
                    position: fixed;
                    left: ${Math.random() * 100}%;
                    top: -20px;
                    font-size: ${Math.random() * 20 + 15}px;
                    z-index: 10001;
                    pointer-events: none;
                    animation: confetti-fall ${Math.random() * 3 + 2}s linear forwards;
                    transform: rotate(${Math.random() * 360}deg);
                    opacity: ${Math.random() * 0.5 + 0.5};
                `;

                document.body.appendChild(confetti);

                // Supprime après animation
                setTimeout(() => {
                    confetti.remove();
                }, 5000);
            }, i * 50);
        }

        // Ajoute l'animation CSS si elle n'existe pas
        if (!document.getElementById('confetti-fall-animation')) {
            const style = document.createElement('style');
            style.id = 'confetti-fall-animation';
            style.textContent = `
                @keyframes confetti-fall {
                    to {
                        transform: translateY(100vh) rotate(720deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    // Export
    window.showPrizeModal = showPrizeModal;
    window.createConfetti = createConfetti;

})(window);










