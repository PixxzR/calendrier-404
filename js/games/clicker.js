/**
 * ===================================
 * clicker.js - Jeu Clicker de Noël
 * Atteindre X clics en Y secondes
 * ===================================
 */

(function(window) {
    'use strict';

    let clickCount = 0;
    let targetClicks = 100;
    let timeRemaining = 30;
    let timerInterval = null;
    let isGameActive = false;
    let prizeId = null;
    let maxAttempts = null;

    /**
     * Initialise le jeu clicker
     * @param {Object} config - Configuration {target, time, prize}
     */
    function initClicker(config) {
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
            const canPlay = window.AlreadyPlayedModal.checkAndShow(currentUser, dayNumber, 'clicker');
            if (!canPlay) {
                return; // La modale "Déjà joué" est affichée
            }
        }

        targetClicks = config.target || 100;
        timeRemaining = config.time || 30;
        prizeId = config.prize;
        maxAttempts = config.maxAttempts || null;

        const container = document.getElementById('game-container');
        
        container.innerHTML = `
            <div class="clicker-game">
                <!-- Infos de jeu -->
                <div class="game-info">
                    <div class="game-stat">
                        <div class="game-stat__label">Clics</div>
                        <div class="game-stat__value" id="click-count">0 / ${targetClicks}</div>
                    </div>
                    <div class="game-stat">
                        <div class="game-stat__label">Temps</div>
                        <div class="game-stat__value" id="timer">${timeRemaining}s</div>
                    </div>
                </div>

                <!-- Canvas de jeu -->
                <canvas id="clicker-canvas" class="game-canvas" width="400" height="300"></canvas>

                <!-- Contrôles -->
                <div class="game-controls">
                    <button class="game-button" id="start-button">🎮 Commencer</button>
                    <button class="game-button" id="reset-button" style="display: none;">🔄 Recommencer</button>
                </div>

                <!-- Barre de progression -->
                <div class="progress-bar" style="
                    width: 100%;
                    height: 20px;
                    background: var(--medium-gray);
                    border-radius: 10px;
                    overflow: hidden;
                    margin-top: 1rem;
                ">
                    <div id="progress-fill" style="
                        height: 100%;
                        width: 0%;
                        background: linear-gradient(90deg, var(--noel-green), var(--geek-cyan));
                        transition: width 0.2s ease;
                    "></div>
                </div>
            </div>
        `;

        setupClickerGame();
    }

    /**
     * Configure les événements du jeu
     */
    function setupClickerGame() {
        const canvas = document.getElementById('clicker-canvas');
        const ctx = canvas.getContext('2d');
        const startButton = document.getElementById('start-button');
        const resetButton = document.getElementById('reset-button');

        // Dessine le bouton initial
        drawClickButton(ctx, canvas.width, canvas.height);

        // Événement de démarrage
        startButton.addEventListener('click', startGame);
        resetButton.addEventListener('click', resetGame);

        // Événement de clic sur le canvas
        canvas.addEventListener('click', handleCanvasClick);
    }

    /**
     * Démarre le jeu
     */
    function startGame() {
        if (isGameActive) return;

        isGameActive = true;
        clickCount = 0;
        timeRemaining = document.getElementById('timer').textContent.replace('s', '');
        timeRemaining = parseInt(timeRemaining);

        document.getElementById('start-button').style.display = 'none';
        updateDisplay();

        // Lance le timer
        timerInterval = setInterval(() => {
            timeRemaining--;
            updateDisplay();

            if (timeRemaining <= 0) {
                endGame(false);
            }
        }, 1000);
    }

    /**
     * Gère le clic sur le canvas
     * @param {MouseEvent} event
     */
    function handleCanvasClick(event) {
        if (!isGameActive) return;

        const canvas = event.target;
        const rect = canvas.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;

        // Vérifie si le clic est dans le bouton
        const buttonRadius = 80;
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);

        if (distance <= buttonRadius) {
            clickCount++;
            updateDisplay();
            createParticles(x, y);
            shakeCanvas(canvas);

            // Vérifie la victoire
            if (clickCount >= targetClicks) {
                endGame(true);
            }
        }
    }

    /**
     * Met à jour l'affichage
     */
    function updateDisplay() {
        document.getElementById('click-count').textContent = `${clickCount} / ${targetClicks}`;
        document.getElementById('timer').textContent = `${timeRemaining}s`;

        // Barre de progression
        const progress = (clickCount / targetClicks) * 100;
        document.getElementById('progress-fill').style.width = `${Math.min(progress, 100)}%`;

        // Change la couleur du timer si temps < 10s
        const timerEl = document.getElementById('timer');
        if (timeRemaining <= 10) {
            timerEl.style.color = 'var(--noel-red)';
            timerEl.style.animation = 'blink 0.5s step-end infinite';
        }
    }

    /**
     * Dessine le bouton cliquable
     * @param {CanvasRenderingContext2D} ctx
     * @param {number} width
     * @param {number} height
     */
    function drawClickButton(ctx, width, height) {
        const centerX = width / 2;
        const centerY = height / 2;
        const radius = 80;

        // Efface le canvas
        ctx.clearRect(0, 0, width, height);

        // Ombre du bouton
        ctx.beginPath();
        ctx.arc(centerX, centerY + 5, radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fill();

        // Bouton principal
        const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
        gradient.addColorStop(0, '#D32F2F');
        gradient.addColorStop(1, '#9C27B0');
        
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fillStyle = gradient;
        ctx.fill();

        // Bordure
        ctx.strokeStyle = '#00FFFF';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Texte
        ctx.fillStyle = '#F5F5F5';
        ctx.font = 'bold 24px "Courier New"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CLIC !', centerX, centerY - 10);
        ctx.font = '20px "Courier New"';
        ctx.fillText('🎄', centerX, centerY + 20);
    }

    /**
     * Crée des particules au point de clic
     * @param {number} x
     * @param {number} y
     */
    function createParticles(x, y) {
        const canvas = document.getElementById('clicker-canvas');
        const particleCount = 10;

        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.textContent = ['🎄', '❄️', '⭐', '🎁'][Math.floor(Math.random() * 4)];
            particle.style.cssText = `
                position: absolute;
                left: ${x}px;
                top: ${y}px;
                font-size: ${Math.random() * 20 + 10}px;
                pointer-events: none;
                z-index: 1000;
                animation: particle-explode ${Math.random() * 0.5 + 0.5}s ease-out forwards;
            `;
            
            particle.style.setProperty('--tx', `${(Math.random() - 0.5) * 100}px`);
            particle.style.setProperty('--ty', `${(Math.random() - 0.5) * 100}px`);
            
            canvas.parentElement.style.position = 'relative';
            canvas.parentElement.appendChild(particle);

            setTimeout(() => particle.remove(), 600);
        }

        // Ajoute l'animation si elle n'existe pas
        if (!document.getElementById('particle-animation')) {
            const style = document.createElement('style');
            style.id = 'particle-animation';
            style.textContent = `
                @keyframes particle-explode {
                    to {
                        transform: translate(var(--tx), var(--ty));
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }

    /**
     * Anime un shake du canvas
     * @param {HTMLElement} canvas
     */
    function shakeCanvas(canvas) {
        canvas.style.animation = 'none';
        setTimeout(() => {
            canvas.style.animation = 'shake 0.1s';
        }, 10);
        setTimeout(() => {
            canvas.style.animation = '';
        }, 110);
    }

    /**
     * Termine le jeu
     * @param {boolean} won - Victoire ou défaite
     */
    async function endGame(won) {
        isGameActive = false;
        clearInterval(timerInterval);

        const canvas = document.getElementById('clicker-canvas');
        const ctx = canvas.getContext('2d');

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
                window.GameTracker.recordGame(currentUser, dayNumber, 'clicker', result, clickCount, prize);
            }
        }

        // Efface le canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Affiche le résultat
        ctx.fillStyle = won ? '#388E3C' : '#D32F2F';
        ctx.font = 'bold 32px "Courier New"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(won ? '🎉 VICTOIRE ! 🎉' : '😢 Perdu !', canvas.width / 2, canvas.height / 2 - 20);
        
        ctx.font = '18px "Courier New"';
        ctx.fillStyle = '#F5F5F5';
        ctx.fillText(
            won ? `Tu as fait ${clickCount} clics !` : `Il te manquait ${targetClicks - clickCount} clics...`,
            canvas.width / 2,
            canvas.height / 2 + 30
        );

        // Affiche le bouton reset seulement si maxAttempts n'est pas 1
        if (maxAttempts !== 1) {
            document.getElementById('reset-button').style.display = 'inline-block';
        }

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
            ctx.font = 'bold 24px "Courier New"';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⚠️ Gain épuisé !', canvas.width / 2, canvas.height / 2 + 60);
            ctx.font = '16px "Courier New"';
            ctx.fillText('Le gain est malheureusement épuisé...', canvas.width / 2, canvas.height / 2 + 90);
        }
    }

    /**
     * Réinitialise le jeu
     */
    function resetGame() {
        clearInterval(timerInterval);
        isGameActive = false;
        clickCount = 0;
        timeRemaining = 30;

        document.getElementById('reset-button').style.display = 'none';
        document.getElementById('start-button').style.display = 'inline-block';
        document.getElementById('timer').style.color = '';
        document.getElementById('timer').style.animation = '';

        const canvas = document.getElementById('clicker-canvas');
        const ctx = canvas.getContext('2d');
        drawClickButton(ctx, canvas.width, canvas.height);

        updateDisplay();
    }

    // Export
    window.initClicker = initClicker;

})(window);

