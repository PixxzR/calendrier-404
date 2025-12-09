/**
 * ===================================
 * pixelHunt.js - Chasse au Pixel Rouge
 * Trouver le pixel rouge caché
 * ===================================
 */

(function(window) {
    'use strict';

    let canvas, ctx;
    let pixelX, pixelY;
    let timeRemaining = 60;
    let attempts = 0;
    let timerInterval = null;
    let isGameActive = false;
    let prizeId = null;
    let imageData = null;
    let maxAttempts = null;
    let savedImageData = null;

    /**
     * Initialise le jeu Pixel Hunt
     * @param {Object} config - Configuration {time, prize}
     */
    function initPixelHunt(config) {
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
            const canPlay = window.AlreadyPlayedModal.checkAndShow(currentUser, dayNumber, 'pixelHunt');
            if (!canPlay) {
                return;
            }
        }

        timeRemaining = config.time || 60;
        prizeId = config.prize;
        maxAttempts = config.maxAttempts || null;
        attempts = 0;

        const container = document.getElementById('game-container');
        
        container.innerHTML = `
            <div class="pixelhunt-game">
                <!-- Instructions -->
                <div class="game-instructions" style="
                    text-align: center;
                    margin-bottom: 1.5rem;
                    padding: 1rem;
                    background: var(--medium-gray);
                    border-radius: 8px;
                    color: var(--geek-cyan);
                ">
                    🔍 Trouve le pixel rouge caché dans l'image pixelisée !
                </div>

                <!-- Infos de jeu -->
                <div class="game-info">
                    <div class="game-stat">
                        <div class="game-stat__label">Temps</div>
                        <div class="game-stat__value" id="hunt-timer">${timeRemaining}s</div>
                    </div>
                    <div class="game-stat">
                        <div class="game-stat__label">Tentatives</div>
                        <div class="game-stat__value" id="hunt-attempts">0${maxAttempts ? ' / ' + maxAttempts : ''}</div>
                    </div>
                    <div class="game-stat">
                        <div class="game-stat__label">Indice</div>
                        <div class="game-stat__value" id="hunt-hint">❄️</div>
                    </div>
                </div>

                <!-- Canvas de jeu -->
                <canvas id="pixelhunt-canvas" class="game-canvas" width="600" height="400"></canvas>

                <!-- Contrôles -->
                <div class="game-controls" style="margin-top: 1.5rem;">
                    <button class="game-button" id="start-hunt">🎮 Commencer</button>
                    <button class="game-button" id="reset-hunt" style="display: none;">🔄 Recommencer</button>
                </div>
            </div>
        `;

        canvas = document.getElementById('pixelhunt-canvas');
        ctx = canvas.getContext('2d');

        // Change le curseur
        canvas.style.cursor = 'crosshair';

        setupPixelHunt();
    }

    /**
     * Configure le jeu
     */
    function setupPixelHunt() {
        // Génère l'image pixelisée
        generatePixelatedImage();

        // Événements
        document.getElementById('start-hunt').addEventListener('click', startHunt);
        document.getElementById('reset-hunt').addEventListener('click', resetHunt);
        canvas.addEventListener('click', handleCanvasClick);
    }

    /**
     * Génère une image pixelisée avec un pixel rouge caché
     */
    function generatePixelatedImage() {
        const pixelSize = 20;
        const cols = Math.floor(canvas.width / pixelSize);
        const rows = Math.floor(canvas.height / pixelSize);

        // Génère des pixels colorés (thème Noël)
        const colors = [
            '#D32F2F', '#C62828', '#B71C1C', // Rouges
            '#388E3C', '#2E7D32', '#1B5E20', // Verts
            '#0D0D0D', '#1A1A1A', '#333333'  // Noirs/Gris
        ];

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const x = col * pixelSize;
                const y = row * pixelSize;
                const color = colors[Math.floor(Math.random() * colors.length)];
                
                ctx.fillStyle = color;
                ctx.fillRect(x, y, pixelSize, pixelSize);
            }
        }

        // Place le pixel rouge aléatoirement
        const redCol = Math.floor(Math.random() * cols);
        const redRow = Math.floor(Math.random() * rows);
        pixelX = redCol * pixelSize + pixelSize / 2;
        pixelY = redRow * pixelSize + pixelSize / 2;

        // Dessine le pixel rouge (il sera noyé dans les autres rouges)
        ctx.fillStyle = '#FF0000'; // Rouge pur
        ctx.fillRect(redCol * pixelSize, redRow * pixelSize, pixelSize, pixelSize);

        // Sauvegarde l'image pour ne pas la régénérer
        savedImageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

        console.log(`🎯 Pixel rouge caché à (${pixelX}, ${pixelY})`);
    }

    /**
     * Démarre la chasse
     */
    function startHunt() {
        if (isGameActive) return;

        isGameActive = true;
        attempts = 0;
        updateDisplay();

        document.getElementById('start-hunt').style.display = 'none';

        // Lance le timer
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateDisplay();

            if (timeRemaining <= 0) {
                endHunt(false);
            }
        }, 1000);
    }

    /**
     * Gère le clic sur le canvas
     * @param {MouseEvent} event
     */
    function handleCanvasClick(event) {
        if (!isGameActive) return;

        const rect = canvas.getBoundingClientRect();
        const clickX = event.clientX - rect.left;
        const clickY = event.clientY - rect.top;

        attempts++;
        updateDisplay();

        // Calcule la distance
        const distance = Math.sqrt((clickX - pixelX) ** 2 + (clickY - pixelY) ** 2);

        // Dessine un cercle au point de clic
        drawClickIndicator(clickX, clickY, distance);

        // Donne un indice
        giveHint(distance);

        // Vérifie si c'est le bon pixel (tolérance de 10px)
        if (distance <= 10) {
            endHunt(true);
        } else if (maxAttempts && attempts >= maxAttempts) {
            // Vérifie si la limite de tentatives est atteinte
            endHunt(false);
        }
    }

    /**
     * Dessine un indicateur de clic
     * @param {number} x
     * @param {number} y
     * @param {number} distance
     */
    function drawClickIndicator(x, y, distance) {
        const color = distance < 50 ? '#00FF00' :
                     distance < 150 ? '#FFFF00' : '#FF0000';

        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(x, y, 15, 0, Math.PI * 2);
        ctx.stroke();

        // Efface après 500ms en restaurant l'image sauvegardée
        setTimeout(() => {
            if (savedImageData) {
                ctx.putImageData(savedImageData, 0, 0);
            }
        }, 500);
    }

    /**
     * Donne un indice selon la distance
     * @param {number} distance
     */
    function giveHint(distance) {
        const hintEl = document.getElementById('hunt-hint');
        
        if (distance < 30) {
            hintEl.textContent = '🔥🔥🔥';
            hintEl.style.color = 'var(--noel-red)';
        } else if (distance < 80) {
            hintEl.textContent = '🔥🔥';
            hintEl.style.color = '#FF6B6B';
        } else if (distance < 150) {
            hintEl.textContent = '🌡️';
            hintEl.style.color = '#FFD93D';
        } else if (distance < 250) {
            hintEl.textContent = '❄️';
            hintEl.style.color = 'var(--geek-cyan)';
        } else {
            hintEl.textContent = '🧊';
            hintEl.style.color = '#6BCB77';
        }
    }

    /**
     * Met à jour l'affichage
     */
    function updateDisplay() {
        document.getElementById('hunt-timer').textContent = `${timeRemaining}s`;
        document.getElementById('hunt-attempts').textContent = maxAttempts ? `${attempts} / ${maxAttempts}` : attempts;

        // Change couleur du timer si < 10s
        const timerEl = document.getElementById('hunt-timer');
        if (timeRemaining <= 10) {
            timerEl.style.color = 'var(--noel-red)';
            timerEl.style.animation = 'blink 0.5s step-end infinite';
        }

        // Change couleur des tentatives si proche de la limite
        if (maxAttempts && attempts >= maxAttempts * 0.8) {
            document.getElementById('hunt-attempts').style.color = 'var(--noel-red)';
        }
    }

    /**
     * Termine la chasse
     * @param {boolean} won
     */
    async function endHunt(won) {
        isGameActive = false;
        clearInterval(timerInterval);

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
                window.GameTracker.recordGame(currentUser, dayNumber, 'pixelHunt', result, attempts, prize);
            }
        }

        // Révèle le pixel rouge
        ctx.strokeStyle = won ? '#00FF00' : '#FFFF00';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(pixelX, pixelY, 25, 0, Math.PI * 2);
        ctx.stroke();

        // Dessine une croix sur le pixel
        ctx.beginPath();
        ctx.moveTo(pixelX - 20, pixelY - 20);
        ctx.lineTo(pixelX + 20, pixelY + 20);
        ctx.moveTo(pixelX + 20, pixelY - 20);
        ctx.lineTo(pixelX - 20, pixelY + 20);
        ctx.stroke();

        // Message
        ctx.fillStyle = won ? '#388E3C' : '#D32F2F';
        ctx.font = 'bold 32px "Courier New"';
        ctx.textAlign = 'center';
        ctx.fillText(
            won ? '🎉 TROUVÉ ! 🎉' : '😢 Temps écoulé !',
            canvas.width / 2,
            50
        );

        ctx.font = '18px "Courier New"';
        ctx.fillStyle = '#F5F5F5';
        ctx.fillText(
            won ? `En ${attempts} tentative${attempts > 1 ? 's' : ''} !` : 'Le pixel était là ↑',
            canvas.width / 2,
            90
        );

        // Affiche le bouton reset
        document.getElementById('reset-hunt').style.display = 'inline-block';

        // Si victoire, affiche le gain seulement s'il est disponible
        if (won && prizeId && prizeAvailable) {
            setTimeout(() => {
                if (window.showPrizeModal) {
                    window.showPrizeModal(prizeId);
                }
            }, 1500);
        } else if (won && prizeId && !prizeAvailable) {
            // Affiche un message si le gain est épuisé
            ctx.fillStyle = '#FF9800';
            ctx.font = 'bold 20px "Courier New"';
            ctx.textAlign = 'center';
            ctx.fillText('⚠️ Gain épuisé !', canvas.width / 2, 130);
            ctx.font = '14px "Courier New"';
            ctx.fillText('Le gain est malheureusement épuisé...', canvas.width / 2, 155);
        }
    }

    /**
     * Réinitialise le jeu
     */
    function resetHunt() {
        clearInterval(timerInterval);
        isGameActive = false;
        attempts = 0;
        timeRemaining = 60;

        document.getElementById('reset-hunt').style.display = 'none';
        document.getElementById('start-hunt').style.display = 'inline-block';
        document.getElementById('hunt-timer').style.color = '';
        document.getElementById('hunt-timer').style.animation = '';
        document.getElementById('hunt-hint').textContent = '❄️';
        document.getElementById('hunt-hint').style.color = '';

        ctx.clearRect(0, 0, canvas.width, canvas.height);
        generatePixelatedImage();
        updateDisplay();
    }

    // Export
    window.initPixelHunt = initPixelHunt;

})(window);

