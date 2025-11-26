/**
 * ===================================
 * 404.js - Page d'Erreur Custom
 * Gestion des messages + Konami Code
 * ===================================
 */

(function() {
    'use strict';

    // Blagues de secours si le JSON ne charge pas
    const FALLBACK_JOKES = [
        {
            texte: "Pourquoi les devs détestent Noël ?\n\nParce qu'ils passent leur temps à débugger des sapins. 🎄🐛"
        },
        {
            texte: "Comment le Père Noël optimise-t-il sa tournée ?\n\nAvec un algorithme de tri par cheminée. 🎅📦"
        },
        {
            texte: "Quelle est la différence entre un sapin de Noël et un bug en production ?\n\nLe sapin, on l'enlève après les fêtes. 🎄🔥"
        },
        {
            texte: "Pourquoi le Père Noël utilise-t-il Git ?\n\nPour faire des commits de cadeaux ! 🎁 git commit -m 'Ho Ho Ho'"
        },
        {
            texte: "Le Père Noël a corrigé tous ses bugs...\n\nMaintenant sa liste est en mode 'Nice' uniquement ! ✨"
        }
    ];

    // Messages personnalisés selon la raison de l'erreur
    const ERROR_MESSAGES = {
        'future': {
            title: '⏳ Trop pressé !',
            description: 'Ce jour n\'est pas encore arrivé. La patience est une vertu... même pour les geeks ! 🔮'
        },
        'weekend': {
            title: '😴 Weekend Time!',
            description: 'Même le Père Noël se repose le weekend. Profite de ton temps libre ! 🎮'
        },
        'wrong-month': {
            title: '📅 Mauvais Mois',
            description: 'Le calendrier de l\'Avent n\'est accessible qu\'en décembre. Reviens plus tard ! 🗓️'
        },
        'not-working-day': {
            title: '🚫 Jour Non Ouvré',
            description: 'Ce jour n\'est pas un jour ouvré du calendrier.'
        },
        'invalid': {
            title: '❌ Erreur',
            description: 'Cette page n\'existe pas ou le numéro de jour est invalide.'
        },
        'default': {
            title: '404 : Père Noël Not Found 🎅❌',
            description: 'Cette page s\'est perdue dans la neige... ou dans le code ! ❄️'
        }
    };

    /**
     * Récupère les paramètres de l'URL
     * @returns {Object} Objet avec les paramètres
     */
    function getURLParams() {
        const params = new URLSearchParams(window.location.search);
        return {
            reason: params.get('reason') || 'default',
            day: params.get('day') || null
        };
    }

    /**
     * Met à jour le message d'erreur selon la raison
     */
    function updateErrorMessage() {
        const { reason, day } = getURLParams();
        const message = ERROR_MESSAGES[reason] || ERROR_MESSAGES.default;

        const titleEl = document.getElementById('error-message');
        const descEl = document.getElementById('error-description');

        if (titleEl) {
            titleEl.textContent = message.title;
        }

        if (descEl) {
            let description = message.description;
            if (day) {
                description += ` (Jour ${day})`;
            }
            descEl.textContent = description;
        }
    }

    /**
     * Charge et affiche une blague aléatoire
     */
    async function loadRandomJoke() {
        const jokeTextEl = document.getElementById('joke-text');
        
        if (!jokeTextEl) return;

        try {
            // Tente de charger depuis le JSON
            const response = await fetch('/assets/data/blagues.json');
            
            if (!response.ok) {
                throw new Error('Impossible de charger les blagues');
            }

            const blagues = await response.json();
            const blaguesArray = Object.values(blagues);
            
            if (blaguesArray.length === 0) {
                throw new Error('Aucune blague disponible');
            }

            // Sélection aléatoire
            const randomJoke = blaguesArray[Math.floor(Math.random() * blaguesArray.length)];
            jokeTextEl.textContent = randomJoke.texte;

            // Affiche l'image si disponible
            if (randomJoke.image) {
                const img = document.createElement('img');
                img.src = `/assets/images/${randomJoke.image}`;
                img.alt = 'Image blague';
                img.style.maxWidth = '100%';
                img.style.marginTop = '1rem';
                img.style.borderRadius = '8px';
                document.getElementById('joke-content').appendChild(img);
            }

        } catch (error) {
            console.warn('Erreur chargement blague:', error);
            // Utilise une blague de secours
            const fallbackJoke = FALLBACK_JOKES[Math.floor(Math.random() * FALLBACK_JOKES.length)];
            jokeTextEl.textContent = fallbackJoke.texte;
        }
    }

    /**
     * Détection du Konami Code
     * Séquence : ↑ ↑ ↓ ↓ ← → ← → B A
     */
    function initKonamiCode() {
        const konamiCode = [
            'ArrowUp', 'ArrowUp',
            'ArrowDown', 'ArrowDown',
            'ArrowLeft', 'ArrowRight',
            'ArrowLeft', 'ArrowRight',
            'b', 'a'
        ];
        
        let konamiIndex = 0;

        document.addEventListener('keydown', (e) => {
            const key = e.key.toLowerCase();
            
            // Vérifie si la touche correspond à la séquence
            if (key === konamiCode[konamiIndex].toLowerCase()) {
                konamiIndex++;
                
                // Si la séquence complète est entrée
                if (konamiIndex === konamiCode.length) {
                    activateKonamiEasterEgg();
                    konamiIndex = 0; // Reset
                }
            } else {
                // Reset si mauvaise touche
                konamiIndex = 0;
            }
        });
    }

    /**
     * Active l'easter egg Konami
     */
    function activateKonamiEasterEgg() {
        console.log('%c🎉 KONAMI CODE ACTIVÉ ! 🎉', 
            'color: #00FFFF; font-size: 20px; font-weight: bold; text-shadow: 0 0 10px #00FFFF;');

        const modal = document.getElementById('konami-modal');
        if (!modal) return;

        // Affiche la modal
        modal.classList.add('modal--visible');

        // Effet glitch intense temporaire sur le body
        document.body.style.animation = 'glitch-intense 0.5s ease-out';
        setTimeout(() => {
            document.body.style.animation = '';
        }, 500);

        // Crée des confettis
        createConfetti();

        // Son de victoire (si disponible)
        playVictorySound();

        // Gestion de la fermeture
        const closeBtn = document.getElementById('close-modal');
        if (closeBtn) {
            closeBtn.addEventListener('click', closeKonamiModal);
        }

        // Fermeture au clic sur l'overlay
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeKonamiModal();
            }
        });

        // Fermeture avec Échap
        document.addEventListener('keydown', function escHandler(e) {
            if (e.key === 'Escape') {
                closeKonamiModal();
                document.removeEventListener('keydown', escHandler);
            }
        });
    }

    /**
     * Ferme la modal Konami
     */
    function closeKonamiModal() {
        const modal = document.getElementById('konami-modal');
        if (modal) {
            modal.classList.remove('modal--visible');
        }
    }

    /**
     * Crée des confettis animés
     */
    function createConfetti() {
        const colors = ['#D32F2F', '#388E3C', '#00FFFF', '#9C27B0'];
        const confettiCount = 50;

        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position: fixed;
                width: 10px;
                height: 10px;
                background: ${colors[Math.floor(Math.random() * colors.length)]};
                top: -10px;
                left: ${Math.random() * 100}%;
                z-index: 10000;
                animation: confetti-fall ${Math.random() * 3 + 2}s linear forwards;
                transform: rotate(${Math.random() * 360}deg);
            `;
            document.body.appendChild(confetti);

            // Supprime après animation
            setTimeout(() => {
                confetti.remove();
            }, 5000);
        }

        // Ajoute l'animation si elle n'existe pas
        if (!document.getElementById('confetti-animation')) {
            const style = document.createElement('style');
            style.id = 'confetti-animation';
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

    /**
     * Joue un son de victoire (si disponible)
     */
    function playVictorySound() {
        try {
            const audio = new Audio('/assets/sounds/win.mp3');
            audio.volume = 0.3;
            audio.play().catch(() => {
                // Ignore les erreurs de lecture audio
                console.log('Son non disponible');
            });
        } catch (e) {
            // Son non disponible
        }
    }

    /**
     * Vérifie si la vidéo YouTube peut être chargée
     * Affiche un fallback si elle est bloquée
     */
    function checkVideoLoad() {
        const iframe = document.getElementById('youtube-iframe');
        const fallback = document.getElementById('video-fallback');
        
        if (!iframe || !fallback) return;

        let hasLoaded = false;
        let checkCount = 0;
        const maxChecks = 10; // Vérifie pendant 5 secondes (10 * 500ms)

        // Écoute l'événement load de l'iframe
        iframe.addEventListener('load', () => {
            hasLoaded = true;
            // Vérifie après un court délai si l'iframe a vraiment du contenu
            setTimeout(() => {
                if (iframe.offsetHeight > 0) {
                    hasLoaded = true;
                } else {
                    // L'iframe a "chargé" mais n'a pas de contenu visible
                    showVideoFallback();
                }
            }, 1000);
        });

        // Écoute les erreurs
        iframe.addEventListener('error', () => {
            showVideoFallback();
        });

        // Vérifie périodiquement si l'iframe a du contenu
        const checkInterval = setInterval(() => {
            checkCount++;
            
            // Si l'iframe a une hauteur, elle a probablement chargé
            if (iframe.offsetHeight > 100) {
                hasLoaded = true;
                clearInterval(checkInterval);
                return;
            }

            // Si on a vérifié assez de fois et que ça n'a toujours pas chargé
            if (checkCount >= maxChecks && !hasLoaded) {
                clearInterval(checkInterval);
                showVideoFallback();
            }
        }, 500);

        // Timeout de sécurité après 6 secondes
        setTimeout(() => {
            clearInterval(checkInterval);
            if (!hasLoaded && iframe.offsetHeight < 100) {
                showVideoFallback();
            }
        }, 6000);
    }

    /**
     * Affiche le fallback de la vidéo
     */
    function showVideoFallback() {
        const iframe = document.getElementById('youtube-iframe');
        const fallback = document.getElementById('video-fallback');
        
        if (iframe && fallback) {
            iframe.style.display = 'none';
            fallback.style.display = 'flex';
        }
    }

    /**
     * Initialisation de la page 404
     */
    function init() {
        updateErrorMessage();
        loadRandomJoke();
        initKonamiCode();
        checkVideoLoad();

        // Message dans la console
        console.log('%c🎄 404 : Père Noël Not Found', 
            'color: #D32F2F; font-size: 24px; font-weight: bold;');
        console.log('%cMais tu as trouvé cette console ! 🤓', 
            'color: #00FFFF; font-size: 14px;');
        console.log('%cEssaie le code Konami... 😉', 
            'color: #388E3C; font-size: 12px; font-style: italic;');
    }

    // Initialisation au chargement du DOM
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();

