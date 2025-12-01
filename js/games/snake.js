/**
 * ===================================
 * snake.js - Snake de Noël
 * Manger 10 cadeaux pour gagner
 * ===================================
 */

(function(window) {
    'use strict';

    let canvas, ctx;
    let snake = [];
    let direction = 'RIGHT';
    let nextDirection = 'RIGHT';
    let gift = { x: 0, y: 0 };
    let score = 0;
    let targetScore = 10;
    let gameLoop = null;
    let isGameActive = false;
    let prizeId = null;
    let speed = 150; // ms entre chaque mouvement

    const GRID_SIZE = 20;
    const TILE_SIZE = 20;

    /**
     * Initialise le jeu Snake
     * @param {Object} config - Configuration {target, prize}
     */
    function initSnake(config) {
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
            const canPlay = window.AlreadyPlayedModal.checkAndShow(currentUser, dayNumber, 'snake');
            if (!canPlay) {
                return;
            }
        }

        targetScore = config.target || 10;
        prizeId = config.prize;
        score = 0;

        const container = document.getElementById('game-container');
        
        container.innerHTML = `
            <div class="snake-game">
                <!-- Instructions -->
                <div class="game-instructions" style="
                    text-align: center;
                    margin-bottom: 1.5rem;
                    padding: 1rem;
                    background: var(--medium-gray);
                    border-radius: 8px;
                    color: var(--geek-cyan);
                ">
                    🐍 Utilise les flèches pour diriger le serpent et manger les cadeaux 🎁
                </div>

                <!-- Infos de jeu -->
                <div class="game-info">
                    <div class="game-stat">
                        <div class="game-stat__label">Score</div>
                        <div class="game-stat__value" id="snake-score">0 / ${targetScore}</div>
                    </div>
                    <div class="game-stat">
                        <div class="game-stat__label">Longueur</div>
                        <div class="game-stat__value" id="snake-length">3</div>
                    </div>
                </div>

                <!-- Canvas de jeu -->
                <canvas id="snake-canvas" class="game-canvas" width="400" height="400"></canvas>

                <!-- Contrôles mobiles -->
                <div class="mobile-controls" id="mobile-controls" style="
                    display: grid;
                    grid-template-columns: repeat(3, 60px);
                    grid-template-rows: repeat(3, 60px);
                    gap: 0.5rem;
                    justify-content: center;
                    margin-top: 1.5rem;
                ">
                    <div></div>
                    <button class="mobile-btn" data-dir="UP" style="
                        background: var(--noel-red);
                        border: 2px solid var(--geek-cyan);
                        color: white;
                        font-size: 1.5rem;
                        border-radius: 4px;
                        cursor: pointer;
                    ">↑</button>
                    <div></div>
                    <button class="mobile-btn" data-dir="LEFT" style="
                        background: var(--noel-red);
                        border: 2px solid var(--geek-cyan);
                        color: white;
                        font-size: 1.5rem;
                        border-radius: 4px;
                        cursor: pointer;
                    ">←</button>
                    <div></div>
                    <button class="mobile-btn" data-dir="RIGHT" style="
                        background: var(--noel-red);
                        border: 2px solid var(--geek-cyan);
                        color: white;
                        font-size: 1.5rem;
                        border-radius: 4px;
                        cursor: pointer;
                    ">→</button>
                    <div></div>
                    <button class="mobile-btn" data-dir="DOWN" style="
                        background: var(--noel-red);
                        border: 2px solid var(--geek-cyan);
                        color: white;
                        font-size: 1.5rem;
                        border-radius: 4px;
                        cursor: pointer;
                    ">↓</button>
                    <div></div>
                </div>

                <!-- Boutons -->
                <div class="game-controls" style="margin-top: 1.5rem;">
                    <button class="game-button" id="start-snake">🎮 Commencer</button>
                    <button class="game-button" id="reset-snake" style="display: none;">🔄 Recommencer</button>
                </div>
            </div>
        `;

        canvas = document.getElementById('snake-canvas');
        ctx = canvas.getContext('2d');

        setupSnakeGame();
    }

    /**
     * Configure le jeu
     */
    function setupSnakeGame() {
        // Initialise le serpent
        resetSnake();

        // Dessine l'état initial
        drawGame();

        // Événements clavier
        document.addEventListener('keydown', handleKeyPress);

        // Boutons mobiles
        document.querySelectorAll('.mobile-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const dir = btn.dataset.dir;
                changeDirection(dir);
            });
        });

        // Boutons de contrôle
        document.getElementById('start-snake').addEventListener('click', startSnake);
        document.getElementById('reset-snake').addEventListener('click', resetSnake);
    }

    /**
     * Réinitialise le serpent
     */
    function resetSnake() {
        // Position initiale au centre
        const centerX = Math.floor(GRID_SIZE / 2);
        const centerY = Math.floor(GRID_SIZE / 2);

        snake = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];

        direction = 'RIGHT';
        nextDirection = 'RIGHT';
        score = 0;
        speed = 150;

        placeGift();
        updateDisplay();

        if (isGameActive) {
            drawGame();
        }

        document.getElementById('reset-snake').style.display = 'none';
        document.getElementById('start-snake').style.display = 'inline-block';
    }

    /**
     * Démarre le jeu
     */
    function startSnake() {
        if (isGameActive) return;

        isGameActive = true;
        document.getElementById('start-snake').style.display = 'none';

        gameLoop = setInterval(updateGame, speed);
    }

    /**
     * Gère les touches clavier
     * @param {KeyboardEvent} event
     */
    function handleKeyPress(event) {
        if (!isGameActive) return;

        const key = event.key;

        if (key === 'ArrowUp') {
            event.preventDefault();
            changeDirection('UP');
        } else if (key === 'ArrowDown') {
            event.preventDefault();
            changeDirection('DOWN');
        } else if (key === 'ArrowLeft') {
            event.preventDefault();
            changeDirection('LEFT');
        } else if (key === 'ArrowRight') {
            event.preventDefault();
            changeDirection('RIGHT');
        }
    }

    /**
     * Change la direction
     * @param {string} newDirection
     */
    function changeDirection(newDirection) {
        // Empêche de faire demi-tour
        if (newDirection === 'UP' && direction !== 'DOWN') {
            nextDirection = 'UP';
        } else if (newDirection === 'DOWN' && direction !== 'UP') {
            nextDirection = 'DOWN';
        } else if (newDirection === 'LEFT' && direction !== 'RIGHT') {
            nextDirection = 'LEFT';
        } else if (newDirection === 'RIGHT' && direction !== 'LEFT') {
            nextDirection = 'RIGHT';
        }
    }

    /**
     * Met à jour le jeu
     */
    function updateGame() {
        direction = nextDirection;

        // Calcule nouvelle position de la tête
        const head = { ...snake[0] };

        if (direction === 'UP') head.y--;
        if (direction === 'DOWN') head.y++;
        if (direction === 'LEFT') head.x--;
        if (direction === 'RIGHT') head.x++;

        // Vérifie collision avec les murs
        if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
            gameOver(false);
            return;
        }

        // Vérifie collision avec soi-même
        if (snake.some(segment => segment.x === head.x && segment.y === head.y)) {
            gameOver(false);
            return;
        }

        // Ajoute la nouvelle tête
        snake.unshift(head);

        // Vérifie si on mange le cadeau
        if (head.x === gift.x && head.y === gift.y) {
            score++;
            updateDisplay();

            // Accélère légèrement
            if (score % 3 === 0 && speed > 80) {
                speed -= 10;
                clearInterval(gameLoop);
                gameLoop = setInterval(updateGame, speed);
            }

            placeGift();

            // Vérifie la victoire
            if (score >= targetScore) {
                gameOver(true);
                return;
            }
        } else {
            // Enlève la queue si pas de cadeau mangé
            snake.pop();
        }

        drawGame();
    }

    /**
     * Place un cadeau aléatoirement
     */
    function placeGift() {
        do {
            gift.x = Math.floor(Math.random() * GRID_SIZE);
            gift.y = Math.floor(Math.random() * GRID_SIZE);
        } while (snake.some(segment => segment.x === gift.x && segment.y === gift.y));
    }

    /**
     * Dessine le jeu
     */
    function drawGame() {
        // Efface le canvas
        ctx.fillStyle = '#0D0D0D';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Dessine la grille
        ctx.strokeStyle = '#1A1A1A';
        ctx.lineWidth = 1;
        for (let i = 0; i <= GRID_SIZE; i++) {
            ctx.beginPath();
            ctx.moveTo(i * TILE_SIZE, 0);
            ctx.lineTo(i * TILE_SIZE, canvas.height);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(0, i * TILE_SIZE);
            ctx.lineTo(canvas.width, i * TILE_SIZE);
            ctx.stroke();
        }

        // Dessine le serpent
        snake.forEach((segment, index) => {
            const isHead = index === 0;
            
            ctx.fillStyle = isHead ? '#388E3C' : '#2E7D32';
            ctx.fillRect(
                segment.x * TILE_SIZE + 1,
                segment.y * TILE_SIZE + 1,
                TILE_SIZE - 2,
                TILE_SIZE - 2
            );

            if (isHead) {
                // Dessine les yeux
                ctx.fillStyle = '#FFFF00';
                ctx.fillRect(
                    segment.x * TILE_SIZE + 5,
                    segment.y * TILE_SIZE + 5,
                    3,
                    3
                );
                ctx.fillRect(
                    segment.x * TILE_SIZE + 12,
                    segment.y * TILE_SIZE + 5,
                    3,
                    3
                );
            }
        });

        // Dessine le cadeau
        ctx.fillStyle = '#D32F2F';
        ctx.fillRect(
            gift.x * TILE_SIZE + 2,
            gift.y * TILE_SIZE + 2,
            TILE_SIZE - 4,
            TILE_SIZE - 4
        );

        // Dessine un ruban sur le cadeau
        ctx.strokeStyle = '#FFFF00';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(gift.x * TILE_SIZE + TILE_SIZE / 2, gift.y * TILE_SIZE + 2);
        ctx.lineTo(gift.x * TILE_SIZE + TILE_SIZE / 2, gift.y * TILE_SIZE + TILE_SIZE - 2);
        ctx.stroke();
    }

    /**
     * Met à jour l'affichage
     */
    function updateDisplay() {
        document.getElementById('snake-score').textContent = `${score} / ${targetScore}`;
        document.getElementById('snake-length').textContent = snake.length;
    }

    /**
     * Game Over
     * @param {boolean} won
     */
    function gameOver(won) {
        isGameActive = false;
        clearInterval(gameLoop);

        // Enregistre le résultat
        if (window.Auth && window.GameTracker && window.DateCheck) {
            const currentUser = window.Auth.getCurrentUser();
            const dayNumber = window.DateCheck.getDayNumber();
            
            if (currentUser && dayNumber) {
                const result = won ? 'win' : 'lose';
                const prize = won ? prizeId : null;
                window.GameTracker.recordGame(currentUser, dayNumber, 'snake', result, score, prize);
            }
        }

        // Overlay semi-transparent
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Message
        ctx.fillStyle = won ? '#388E3C' : '#D32F2F';
        ctx.font = 'bold 32px "Courier New"';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(
            won ? '🎉 VICTOIRE ! 🎉' : '💥 Game Over !',
            canvas.width / 2,
            canvas.height / 2 - 20
        );

        ctx.font = '18px "Courier New"';
        ctx.fillStyle = '#F5F5F5';
        ctx.fillText(
            won ? `Score : ${score} cadeaux !` : `Score : ${score} / ${targetScore}`,
            canvas.width / 2,
            canvas.height / 2 + 20
        );

        // Affiche le bouton reset
        document.getElementById('reset-snake').style.display = 'inline-block';

        // Si victoire, affiche le gain
        if (won && prizeId) {
            setTimeout(() => {
                if (window.showPrizeModal) {
                    window.showPrizeModal(prizeId);
                }
            }, 1500);
        }
    }

    // Export
    window.initSnake = initSnake;

})(window);

