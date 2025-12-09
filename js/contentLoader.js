/**
 * ===================================
 * contentLoader.js - Chargeur de Contenu Dynamique
 * Charge et affiche le contenu du jour selon le type
 * ===================================
 */

(function(window) {
    'use strict';

    // Cache pour les données JSON
    const cache = {
        days: null,
        gains: null,
        blagues: null,
        quiz: null
    };

    /**
     * Charge un fichier JSON avec cache
     * @param {string} url - URL du fichier JSON
     * @param {string} cacheKey - Clé pour le cache
     * @returns {Promise<Object>} Données JSON
     */
    async function loadJSON(url, cacheKey) {
        // Vérifie le cache
        if (cache[cacheKey]) {
            return cache[cacheKey];
        }

        // Vérifie sessionStorage
        const sessionData = sessionStorage.getItem(cacheKey);
        if (sessionData) {
            try {
                const data = JSON.parse(sessionData);
                cache[cacheKey] = data;
                return data;
            } catch (e) {
                console.warn('Erreur parsing sessionStorage:', e);
            }
        }

        // Charge depuis le serveur
        try {
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP ${response.status}: ${response.statusText}`);
            }
            const data = await response.json();
            
            // Stocke dans le cache
            cache[cacheKey] = data;
            sessionStorage.setItem(cacheKey, JSON.stringify(data));
            
            return data;
        } catch (error) {
            console.error(`Erreur chargement ${url}:`, error);
            throw error;
        }
    }

    /**
     * Masque le loader et affiche le contenu
     */
    function showContent() {
        const loader = document.getElementById('loader');
        const content = document.getElementById('content');
        
        if (loader) loader.style.display = 'none';
        if (content) content.style.display = 'block';
    }

    /**
     * Affiche un message d'erreur
     * @param {string} message - Message d'erreur
     */
    function showError(message) {
        const loader = document.getElementById('loader');
        if (loader) {
            loader.innerHTML = `
                <div class="error-message" style="color: var(--noel-red); text-align: center; padding: 2rem;">
                    <h2>❌ Erreur</h2>
                    <p>${message}</p>
                    <a href="../index.html" class="button" style="margin-top: 1rem;">Retour au calendrier</a>
                </div>
            `;
        }
    }

    /**
     * Affiche une blague
     * @param {string} blagueId - ID de la blague
     */
    async function renderBlague(blagueId) {
        try {
            const blagues = await loadJSON('../assets/data/blagues.json', 'blagues');
            const blague = blagues[blagueId];

            if (!blague) {
                throw new Error(`Blague "${blagueId}" introuvable`);
            }

            const section = document.getElementById('blague-section');
            const textEl = document.getElementById('blague-text');
            const imageEl = document.getElementById('blague-image');

            textEl.textContent = blague.texte;

            if (blague.image) {
                const img = document.createElement('img');
                img.src = `../assets/images/${blague.image}`;
                img.alt = 'Illustration blague';
                img.style.maxWidth = '100%';
                img.style.marginTop = '1rem';
                img.style.borderRadius = '8px';
                imageEl.appendChild(img);
            }

            section.style.display = 'block';
            showContent();

        } catch (error) {
            console.error('Erreur rendu blague:', error);
            showError('Impossible de charger la blague 😢');
        }
    }

    /**
     * Charge et initialise un mini-jeu
     * @param {string} gameName - Nom du jeu
     * @param {Object} config - Configuration du jeu
     */
    async function renderGame(gameName, config) {
        try {
            const section = document.getElementById('game-section');
            const titleEl = document.getElementById('game-title');
            
            // Titres des jeux
            const gameTitles = {
                clicker: '🖱️ Clicker de Noël',
                memory: '🎴 Memory Cards',
                pixelHunt: '🔍 Chasse au Pixel',
                snake: '🐍 Snake de Noël'
            };

            titleEl.textContent = gameTitles[gameName] || 'Mini-Jeu';
            section.style.display = 'block';
            showContent();

            // Charge le module de jeu dynamiquement
            const script = document.createElement('script');
            script.src = `../js/games/${gameName}.js`;
            script.onload = () => {
                // Initialise le jeu après chargement
                const initFunctionName = `init${gameName.charAt(0).toUpperCase() + gameName.slice(1)}`;
                if (window[initFunctionName]) {
                    window[initFunctionName](config);
                } else {
                    console.error(`Fonction ${initFunctionName} introuvable`);
                }
            };
            script.onerror = () => {
                showError(`Impossible de charger le jeu "${gameName}"`);
            };
            document.body.appendChild(script);

        } catch (error) {
            console.error('Erreur rendu jeu:', error);
            showError('Impossible de charger le jeu 🎮');
        }
    }

    /**
     * Affiche un quiz
     * @param {string} quizId - ID du quiz
     */
    async function renderQuiz(quizId) {
        try {
            const quizData = await loadJSON('../assets/data/quiz.json', 'quiz');
            const quiz = quizData[quizId];

            if (!quiz) {
                throw new Error(`Quiz "${quizId}" introuvable`);
            }

            const section = document.getElementById('quiz-section');
            const titleEl = document.getElementById('quiz-title');
            
            titleEl.textContent = quiz.titre;
            section.style.display = 'block';
            showContent();

            // Charge le module de quiz
            const script = document.createElement('script');
            script.src = '../js/games/quiz.js';
            script.onload = () => {
                if (window.initQuiz) {
                    window.initQuiz(quiz);
                }
            };
            document.body.appendChild(script);

        } catch (error) {
            console.error('Erreur rendu quiz:', error);
            showError('Impossible de charger le quiz 📝');
        }
    }

    /**
     * Affiche la loterie
     * @param {Object} config - Configuration de la loterie
     */
    async function renderLottery(config) {
        try {
            const section = document.getElementById('lottery-section');
            section.style.display = 'block';
            showContent();

            // Charge le module de loterie
            const script = document.createElement('script');
            script.src = '../js/lottery.js';
            script.onload = () => {
                if (window.initLottery) {
                    window.initLottery(config);
                }
            };
            document.body.appendChild(script);

        } catch (error) {
            console.error('Erreur rendu loterie:', error);
            showError('Impossible de charger la loterie 🎁');
        }
    }

    /**
     * Affiche une vidéo
     * @param {string} url - URL YouTube
     * @param {string} title - Titre de la vidéo
     */
    function renderVideo(url, title) {
        try {
            const section = document.getElementById('video-section');
            const titleEl = document.getElementById('video-title');
            const container = document.getElementById('video-container');

            titleEl.textContent = title;

            // Crée l'iframe
            const iframe = document.createElement('iframe');
            iframe.width = '560';
            iframe.height = '315';
            iframe.src = url;
            iframe.title = title;
            iframe.frameBorder = '0';
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            iframe.style.width = '100%';
            iframe.style.aspectRatio = '16/9';
            iframe.style.border = '3px solid var(--geek-cyan)';
            iframe.style.borderRadius = '8px';

            container.appendChild(iframe);
            section.style.display = 'block';
            showContent();

        } catch (error) {
            console.error('Erreur rendu vidéo:', error);
            showError('Impossible de charger la vidéo 🎬');
        }
    }

    /**
     * Affiche la chasse au trésor
     * @param {Array} clues - Liste des indices
     * @param {string} prize - ID du gain
     */
    function renderTreasureHunt(clues, prize) {
        try {
            const section = document.getElementById('treasure-section');
            const container = document.getElementById('treasure-container');

            let html = '<div class="treasure-clues">';
            clues.forEach((clue, index) => {
                html += `
                    <div class="treasure-clue" style="
                        padding: 1.5rem;
                        margin-bottom: 1rem;
                        background: var(--medium-gray);
                        border-left: 4px solid var(--noel-green);
                        border-radius: 4px;
                    ">
                        <h3 style="color: var(--geek-cyan); margin-bottom: 0.5rem;">
                            Indice ${index + 1}
                        </h3>
                        <p style="color: var(--ascii-white); font-size: 1.125rem;">
                            ${clue}
                        </p>
                    </div>
                `;
            });
            html += '</div>';

            html += `
                <div class="treasure-footer" style="
                    text-align: center;
                    margin-top: 2rem;
                    padding: 1.5rem;
                    background: var(--dark-gray);
                    border-radius: 8px;
                ">
                    <p style="color: var(--noel-green); font-size: 1.125rem; margin-bottom: 1rem;">
                        💡 Une fois le trésor trouvé, screenshot cette page pour valider ton gain !
                    </p>
                    <button class="button" onclick="window.showPrizeModal && window.showPrizeModal('${prize}')">
                        🏆 Voir mon gain
                    </button>
                </div>
            `;

            container.innerHTML = html;
            section.style.display = 'block';
            showContent();

        } catch (error) {
            console.error('Erreur rendu chasse au trésor:', error);
            showError('Impossible de charger la chasse au trésor 🗺️');
        }
    }

    /**
     * Affiche la surprise finale
     * @param {string} message - Message final
     * @param {string} gif - URL du GIF
     * @param {string} credits - Crédits
     */
    function renderFinalSurprise(message, gif, credits) {
        try {
            const section = document.getElementById('final-section');
            const container = document.getElementById('final-container');

            container.innerHTML = `
                <div class="final-content" style="text-align: center;">
                    <div class="final-message" style="
                        font-size: 1.25rem;
                        color: var(--ascii-white);
                        line-height: 1.8;
                        margin-bottom: 2rem;
                        white-space: pre-wrap;
                    ">
                        ${message}
                    </div>
                    ${gif ? `
                        <div class="final-gif" style="margin-bottom: 2rem;">
                            <img src="${gif}" alt="Celebration" style="
                                max-width: 100%;
                                border-radius: 8px;
                                border: 3px solid var(--geek-cyan);
                            ">
                        </div>
                    ` : ''}
                    <div class="final-credits" style="
                        font-size: 1rem;
                        color: var(--noel-green);
                        font-style: italic;
                        margin-top: 2rem;
                    ">
                        ${credits}
                    </div>
                </div>
            `;

            section.style.display = 'block';
            showContent();

            // Confettis !
            if (window.createConfetti) {
                window.createConfetti();
            }

        } catch (error) {
            console.error('Erreur rendu surprise finale:', error);
            showError('Impossible de charger la surprise finale 🎉');
        }
    }

    /**
     * Charge le contenu du jour
     * @param {number} dayNumber - Numéro du jour
     */
    async function loadDayContent(dayNumber) {
        try {
            console.log(`📅 Chargement du contenu du jour ${dayNumber}...`);

            // Charge la configuration des jours
            const daysData = await loadJSON('../assets/data/days.json', 'days');
            const dayConfig = daysData.days[dayNumber];

            if (!dayConfig) {
                throw new Error(`Configuration du jour ${dayNumber} introuvable`);
            }

            console.log(`✅ Configuration chargée :`, dayConfig);

            // Rend le contenu selon le type
            switch (dayConfig.type) {
                case 'blague':
                    await renderBlague(dayConfig.blague_id);
                    break;

                case 'game':
                    await renderGame(dayConfig.game, dayConfig.config);
                    break;

                case 'quiz':
                    await renderQuiz(dayConfig.quiz_id);
                    break;

                case 'lottery':
                    await renderLottery({
                        prizes: dayConfig.prizes,
                        odds: dayConfig.odds
                    });
                    break;

                case 'video':
                    renderVideo(dayConfig.url, dayConfig.title);
                    break;

                case 'treasure-hunt':
                    renderTreasureHunt(dayConfig.clues, dayConfig.prize);
                    break;

                case 'final-surprise':
                    renderFinalSurprise(dayConfig.message, dayConfig.gif, dayConfig.credits);
                    break;

                case '404':
                    // Redirige vers la page 404
                    window.location.href = '../404.html';
                    break;

                default:
                    throw new Error(`Type de contenu inconnu: ${dayConfig.type}`);
            }

        } catch (error) {
            console.error('Erreur chargement contenu:', error);
            showError(`Erreur : ${error.message}`);
        }
    }

    // Export
    window.ContentLoader = {
        loadDayContent,
        loadJSON
    };

})(window);










