/**
 * ===================================
 * memory.js - Jeu Memory Cards
 * Trouver toutes les paires de cartes
 * ===================================
 */

(function(window) {
    'use strict';

    let cards = [];
    let flippedCards = [];
    let matchedPairs = 0;
    let totalPairs = 6;
    let moveCount = 0;
    let canFlip = true;
    let prizeId = null;
    let maxMoves = null;
    let maxAttempts = null;

    // Emojis pour les cartes (paires Noël × Geek)
    const cardEmojis = ['🎅', '🎄', '🎁', '💻', '🐧', '🔧'];

    /**
     * Initialise le jeu Memory
     * @param {Object} config - Configuration {pairs, prize}
     */
    function initMemory(config) {
        // Vérifie l'authentification
        if (!window.Auth || !window.Auth.isAuthenticated()) {
            console.error('❌ Non authentifié');
            window.location.href = '/login.html';
            return;
        }

        const currentUser = window.Auth.getCurrentUser();
        const dayNumber = window.DateCheck ? window.DateCheck.getDayNumber() : null;

        // Vérifie si le joueur peut jouer
        if (dayNumber && window.GameTracker && window.AlreadyPlayedModal) {
            const canPlay = window.AlreadyPlayedModal.checkAndShow(currentUser, dayNumber, 'memory');
            if (!canPlay) {
                return;
            }
        }

        totalPairs = config.pairs || 6;
        prizeId = config.prize;
        maxMoves = config.maxMoves || null;
        maxAttempts = config.maxAttempts || null;
        matchedPairs = 0;
        moveCount = 0;
        flippedCards = [];

        const container = document.getElementById('game-container');
        
        container.innerHTML = `
            <div class="memory-game">
                <!-- Infos de jeu -->
                <div class="game-info">
                    <div class="game-stat">
                        <div class="game-stat__label">Paires trouvées</div>
                        <div class="game-stat__value" id="pairs-count">0 / ${totalPairs}</div>
                    </div>
                    <div class="game-stat">
                        <div class="game-stat__label">Coups</div>
                        <div class="game-stat__value" id="move-count">0${maxMoves ? ' / ' + maxMoves : ''}</div>
                    </div>
                </div>

                <!-- Grille de cartes -->
                <div class="memory-grid" id="memory-grid"></div>

                <!-- Contrôles -->
                <div class="game-controls" style="margin-top: 2rem;">
                    <button class="game-button" id="reset-memory">🔄 Recommencer</button>
                </div>
            </div>
        `;

        generateCards();
        setupEventListeners();
    }

    /**
     * Génère les cartes mélangées
     */
    function generateCards() {
        const grid = document.getElementById('memory-grid');
        
        // Crée les paires
        const symbols = cardEmojis.slice(0, totalPairs);
        const cardPairs = [...symbols, ...symbols];
        
        // Mélange
        cards = shuffleArray(cardPairs);

        // Génère le HTML
        cards.forEach((symbol, index) => {
            const card = document.createElement('div');
            card.className = 'memory-card';
            card.dataset.index = index;
            card.dataset.symbol = symbol;
            
            card.innerHTML = `
                <div class="memory-card__face memory-card__front">❓</div>
                <div class="memory-card__face memory-card__back">${symbol}</div>
            `;

            grid.appendChild(card);
        });
    }

    /**
     * Configure les événements
     */
    function setupEventListeners() {
        // Clic sur les cartes
        document.querySelectorAll('.memory-card').forEach(card => {
            card.addEventListener('click', () => handleCardClick(card));
        });

        // Bouton reset
        document.getElementById('reset-memory').addEventListener('click', resetMemory);
    }

    /**
     * Gère le clic sur une carte
     * @param {HTMLElement} card
     */
    function handleCardClick(card) {
        // Ne fait rien si :
        // - On ne peut pas flipper
        // - La carte est déjà flippée
        // - La carte est déjà matchée
        if (!canFlip || 
            card.classList.contains('memory-card--flipped') || 
            card.classList.contains('memory-card--matched')) {
            return;
        }

        // Flippe la carte
        card.classList.add('memory-card--flipped');
        flippedCards.push(card);

        // Si 2 cartes sont flippées
        if (flippedCards.length === 2) {
            canFlip = false;
            moveCount++;
            updateDisplay();
            checkMatch();
        }
    }

    /**
     * Vérifie si les cartes matchent
     */
    function checkMatch() {
        const [card1, card2] = flippedCards;
        const symbol1 = card1.dataset.symbol;
        const symbol2 = card2.dataset.symbol;

        if (symbol1 === symbol2) {
            // Match !
            setTimeout(() => {
                card1.classList.add('memory-card--matched');
                card2.classList.add('memory-card--matched');
                matchedPairs++;
                updateDisplay();
                flippedCards = [];
                canFlip = true;

                // Vérifie si toutes les paires sont trouvées
                if (matchedPairs === totalPairs) {
                    endGame(true);
                }
            }, 500);
        } else {
            // Pas de match
            card1.classList.add('shake');
            card2.classList.add('shake');

            setTimeout(() => {
                card1.classList.remove('memory-card--flipped', 'shake');
                card2.classList.remove('memory-card--flipped', 'shake');
                flippedCards = [];
                canFlip = true;

                // Vérifie si la limite de coups est dépassée
                if (maxMoves && moveCount >= maxMoves) {
                    endGame(false);
                }
            }, 1000);
        }
    }

    /**
     * Met à jour l'affichage
     */
    function updateDisplay() {
        document.getElementById('pairs-count').textContent = `${matchedPairs} / ${totalPairs}`;
        document.getElementById('move-count').textContent = maxMoves ? `${moveCount} / ${maxMoves}` : moveCount;

        // Change la couleur si proche de la limite
        if (maxMoves && moveCount >= maxMoves * 0.8) {
            document.getElementById('move-count').style.color = 'var(--noel-red)';
        }
    }

    /**
     * Termine le jeu
     * @param {boolean} won - Victoire ou défaite
     */
    async function endGame(won) {
        // Vérifie la disponibilité du gain avant d'attribuer
        let prizeAvailable = false;
        if (won && prizeId && window.GameTracker) {
            prizeAvailable = await window.GameTracker.isPrizeAvailable(prizeId);
        }

        // Enregistre le résultat
        if (window.Auth && window.GameTracker && window.DateCheck) {
            const currentUser = window.Auth.getCurrentUser();
            const dayNumber = window.DateCheck.getDayNumber();

            if (currentUser && dayNumber) {
                const result = won ? 'win' : 'lose';
                // Attribue le gain seulement s'il est disponible
                const prize = (won && prizeId && prizeAvailable) ? prizeId : null;
                if (won && prizeId && !prizeAvailable) {
                    console.warn(`⚠️ Gain "${prizeId}" épuisé`);
                }
                window.GameTracker.recordGame(currentUser, dayNumber, 'memory', result, moveCount, prize);
            }
        }

        // Cache le bouton reset si maxAttempts est 1
        if (maxAttempts === 1) {
            document.getElementById('reset-memory').style.display = 'none';
        }

        setTimeout(() => {
            if (won) {
                // Crée des confettis
                if (window.createConfetti) {
                    window.createConfetti();
                }

                // Affiche le gain seulement s'il est disponible
                if (prizeId && prizeAvailable && window.showPrizeModal) {
                    setTimeout(() => {
                        window.showPrizeModal(prizeId);
                    }, 1000);
                } else if (won && prizeId && !prizeAvailable) {
                    // Affiche un message si le gain est épuisé
                    const grid = document.getElementById('memory-grid');
                    const message = document.createElement('div');
                    message.style.cssText = `
                        position: absolute;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        background: rgba(211, 47, 47, 0.95);
                        color: white;
                        padding: 2rem;
                        border-radius: 8px;
                        border: 3px solid var(--geek-cyan);
                        text-align: center;
                        font-size: 1.5rem;
                        font-weight: bold;
                        animation: modal-appear 0.5s ease-out;
                        z-index: 100;
                    `;
                    message.innerHTML = `
                        😢 Gain épuisé ! 😢<br>
                        <span style="font-size: 1rem;">
                            Tu as gagné, mais le gain est malheureusement épuisé...
                        </span>
                    `;
                    grid.parentElement.style.position = 'relative';
                    grid.parentElement.appendChild(message);
                }
            }

            // Message de victoire ou défaite
            const grid = document.getElementById('memory-grid');
            const message = document.createElement('div');
            message.style.cssText = `
                position: absolute;
                top: 50%;
                left: 50%;
                transform: translate(-50%, -50%);
                background: ${won ? 'rgba(56, 142, 60, 0.95)' : 'rgba(211, 47, 47, 0.95)'};
                color: white;
                padding: 2rem;
                border-radius: 8px;
                border: 3px solid var(--geek-cyan);
                text-align: center;
                font-size: 1.5rem;
                font-weight: bold;
                animation: modal-appear 0.5s ease-out;
                z-index: 100;
            `;
            message.innerHTML = won ? `
                🎉 BRAVO ! 🎉<br>
                <span style="font-size: 1rem;">
                    Tu as trouvé toutes les paires en ${moveCount} coups !
                </span>
            ` : `
                😢 PERDU ! 😢<br>
                <span style="font-size: 1rem;">
                    Tu as dépassé la limite de ${maxMoves} coups !<br>
                    Paires trouvées : ${matchedPairs} / ${totalPairs}
                </span>
            `;

            grid.parentElement.style.position = 'relative';
            grid.parentElement.appendChild(message);
        }, 500);
    }

    /**
     * Réinitialise le jeu
     */
    function resetMemory() {
        matchedPairs = 0;
        moveCount = 0;
        flippedCards = [];
        canFlip = true;

        // Efface la grille
        document.getElementById('memory-grid').innerHTML = '';

        // Régénère
        generateCards();
        setupEventListeners();
        updateDisplay();

        // Supprime le message de victoire s'il existe
        const victory = document.querySelector('.memory-game').querySelector('div[style*="position: absolute"]');
        if (victory) victory.remove();
    }

    /**
     * Mélange un tableau (Fisher-Yates)
     * @param {Array} array
     * @returns {Array}
     */
    function shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    // Export
    window.initMemory = initMemory;

})(window);

