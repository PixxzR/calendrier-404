/**
 * ===================================
 * lottery.js - Système de Loterie
 * Choisis une boîte cadeau et tente ta chance
 * ===================================
 */

(function(window) {
    'use strict';

    const BOX_COUNT = 5;
    let selectedBox = null;
    let winningBox = null;
    let hasPlayed = false;
    let config = null;

    /**
     * Initialise la loterie
     * @param {Object} lotteryConfig - Configuration {prizes, odds}
     */
    async function initLottery(lotteryConfig) {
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
            const canPlay = window.AlreadyPlayedModal.checkAndShow(currentUser, dayNumber, 'lottery');
            if (!canPlay) {
                return;
            }
        }

        config = lotteryConfig;
        hasPlayed = false;
        selectedBox = null;

        // Détermine si c'est un jour gagnant
        const isWinning = Math.random() < config.odds;
        
        if (isWinning) {
            // Choisit une boîte gagnante aléatoire
            winningBox = Math.floor(Math.random() * BOX_COUNT);
            console.log(`🎁 Boîte gagnante : ${winningBox + 1}`);
        } else {
            winningBox = null;
            console.log('💨 Aucune boîte gagnante aujourd\'hui');
        }

        const container = document.getElementById('lottery-container');
        
        container.innerHTML = `
            <div class="lottery-boxes" id="lottery-boxes">
                ${Array.from({ length: BOX_COUNT }, (_, i) => `
                    <div class="lottery-box" data-box="${i}">
                        <div class="lottery-box__front"></div>
                    </div>
                `).join('')}
            </div>

            <div class="lottery-result" id="lottery-result" style="
                display: none;
                text-align: center;
                margin-top: 2rem;
                padding: 2rem;
                background: var(--medium-gray);
                border-radius: 8px;
            "></div>
        `;

        setupLotteryEvents();
    }

    /**
     * Configure les événements
     */
    function setupLotteryEvents() {
        const boxes = document.querySelectorAll('.lottery-box');
        
        boxes.forEach((box, index) => {
            box.addEventListener('click', () => {
                if (!hasPlayed) {
                    selectBox(index);
                }
            });
        });
    }

    /**
     * Sélectionne une boîte
     * @param {number} boxIndex
     */
    async function selectBox(boxIndex) {
        if (hasPlayed) return;

        selectedBox = boxIndex;
        hasPlayed = true;

        const boxes = document.querySelectorAll('.lottery-box');
        
        // Désactive toutes les boîtes
        boxes.forEach(box => {
            box.style.pointerEvents = 'none';
        });

        // Ouvre les boîtes séquentiellement
        await openBoxesSequentially(boxes, boxIndex);
    }

    /**
     * Ouvre les boîtes une par une
     * @param {NodeList} boxes
     * @param {number} selectedIndex
     */
    async function openBoxesSequentially(boxes, selectedIndex) {
        // Ordre d'ouverture : la sélectionnée en dernier
        const order = [...Array(BOX_COUNT).keys()]
            .filter(i => i !== selectedIndex)
            .concat([selectedIndex]);

        for (const index of order) {
            await new Promise(resolve => {
                setTimeout(() => {
                    openBox(boxes[index], index);
                    resolve();
                }, 500);
            });
        }

        // Affiche le résultat après toutes les ouvertures
        setTimeout(() => {
            showResult();
        }, 1000);
    }

    /**
     * Ouvre une boîte
     * @param {HTMLElement} box
     * @param {number} index
     */
    function openBox(box, index) {
        box.classList.add('lottery-box--opened');

        const isWinner = index === winningBox;

        if (isWinner) {
            box.classList.add('lottery-box--winner');
            box.innerHTML = `
                <div style="font-size: 3rem;">🎁</div>
                <div style="font-size: 0.875rem; color: var(--ascii-white); margin-top: 0.5rem;">
                    GAIN !
                </div>
            `;
        } else {
            box.classList.add('lottery-box--empty');
            box.innerHTML = `
                <div style="font-size: 3rem;">💨</div>
                <div style="font-size: 0.875rem; color: var(--medium-gray); margin-top: 0.5rem;">
                    Vide
                </div>
            `;
        }
    }

    /**
     * Affiche le résultat final
     */
    async function showResult() {
        const resultDiv = document.getElementById('lottery-result');
        const isWinner = selectedBox === winningBox;

        // Enregistre le résultat
        if (window.Auth && window.GameTracker && window.DateCheck) {
            const currentUser = window.Auth.getCurrentUser();
            const dayNumber = window.DateCheck.getDayNumber();
            
            if (currentUser && dayNumber) {
                // Pour lottery, on enregistre avant de connaître le prize
                const result = isWinner ? 'win' : 'lose';
                const score = isWinner ? 1 : 0;
                
                if (isWinner) {
                    // On attend de connaître le prize
                    const prizeId = await selectRandomPrize();
                    window.GameTracker.recordGame(currentUser, dayNumber, 'lottery', result, score, prizeId);
                } else {
                    window.GameTracker.recordGame(currentUser, dayNumber, 'lottery', result, score, null);
                }
            }
        }

        if (isWinner) {
            // Tire un gain aléatoire parmi les prizes
            const prizeId = await selectRandomPrize();

            if (prizeId) {
                resultDiv.innerHTML = `
                    <h3 style="
                        font-size: 2rem;
                        color: var(--noel-green);
                        margin-bottom: 1rem;
                    ">
                        🎉 FÉLICITATIONS ! 🎉
                    </h3>
                    <p style="
                        font-size: 1.25rem;
                        color: var(--ascii-white);
                        margin-bottom: 1.5rem;
                    ">
                        Tu as trouvé la bonne boîte !
                    </p>
                    <button class="game-button" id="claim-lottery-prize" style="
                        background: var(--noel-green);
                    ">
                        🎁 Découvrir mon gain
                    </button>
                `;

                resultDiv.style.display = 'block';

                document.getElementById('claim-lottery-prize').addEventListener('click', () => {
                    if (window.showPrizeModal) {
                        window.showPrizeModal(prizeId);
                    }
                });

                // Affiche automatiquement le gain après 1 seconde
                setTimeout(() => {
                    if (window.showPrizeModal) {
                        window.showPrizeModal(prizeId);
                    }
                }, 1000);
            } else {
                // Tous les stocks sont épuisés
                resultDiv.innerHTML = `
                    <h3 style="
                        font-size: 2rem;
                        color: var(--geek-purple);
                        margin-bottom: 1rem;
                    ">
                        😢 Oups !
                    </h3>
                    <p style="
                        font-size: 1.25rem;
                        color: var(--ascii-white);
                    ">
                        Tu avais trouvé la bonne boîte, mais tous les gains ont déjà été distribués !
                    </p>
                `;
                resultDiv.style.display = 'block';
            }
        } else {
            resultDiv.innerHTML = `
                <h3 style="
                    font-size: 2rem;
                    color: var(--noel-red);
                    margin-bottom: 1rem;
                ">
                    💔 Dommage !
                </h3>
                <p style="
                    font-size: 1.25rem;
                    color: var(--ascii-white);
                ">
                    ${winningBox !== null 
                        ? `La bonne boîte était la n°${winningBox + 1}...` 
                        : 'Il n\'y avait pas de gain aujourd\'hui...'
                    }
                </p>
                <p style="
                    font-size: 1rem;
                    color: var(--geek-cyan);
                    margin-top: 1rem;
                ">
                    Reviens demain pour retenter ta chance ! 🍀
                </p>
            `;
            resultDiv.style.display = 'block';
        }
    }

    /**
     * Sélectionne un gain aléatoire parmi ceux disponibles
     * @returns {Promise<string|null>} ID du gain ou null si tous épuisés
     */
    async function selectRandomPrize() {
        try {
            // Charge les gains
            const gainsResponse = await fetch('../assets/data/gains.json');
            const gains = await gainsResponse.json();

            // Filtre les gains disponibles (stock réel > 0) et présents dans la config
            const availablePrizes = [];
            
            for (const prizeId of config.prizes) {
                if (gains[prizeId] && window.GameTracker) {
                    const realStock = await window.GameTracker.getPrizeStock(prizeId);
                    if (realStock > 0) {
                        availablePrizes.push(prizeId);
                    }
                }
            }

            if (availablePrizes.length === 0) {
                return null; // Tous épuisés
            }

            // Sélectionne aléatoirement
            const randomIndex = Math.floor(Math.random() * availablePrizes.length);
            return availablePrizes[randomIndex];

        } catch (error) {
            console.error('Erreur sélection gain:', error);
            return null; // En cas d'erreur, retourne null
        }
    }

    // Export
    window.initLottery = initLottery;

})(window);

