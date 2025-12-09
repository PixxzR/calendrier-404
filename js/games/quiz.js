/**
 * ===================================
 * quiz.js - Système de Quiz Interactif
 * Répondre correctement pour gagner
 * ===================================
 */

(function(window) {
    'use strict';

    let quizData = null;
    let currentQuestion = 0;
    let userAnswers = [];
    let score = 0;

    /**
     * Initialise le quiz
     * @param {Object} quiz - Données du quiz
     */
    function initQuiz(quiz) {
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
            const canPlay = window.AlreadyPlayedModal.checkAndShow(currentUser, dayNumber, 'quiz');
            if (!canPlay) {
                return;
            }
        }

        quizData = quiz;
        currentQuestion = 0;
        userAnswers = [];
        score = 0;

        const container = document.getElementById('quiz-container');
        
        // Affiche la première question
        renderQuestion();
    }

    /**
     * Affiche une question
     */
    function renderQuestion() {
        const container = document.getElementById('quiz-container');
        const question = quizData.questions[currentQuestion];
        const totalQuestions = quizData.questions.length;

        container.innerHTML = `
            <div class="quiz-content">
                <!-- Barre de progression -->
                <div class="quiz-progress">
                    <p>Question ${currentQuestion + 1} / ${totalQuestions}</p>
                    <div class="quiz-progress-bar">
                        <div class="quiz-progress-fill" style="width: ${((currentQuestion + 1) / totalQuestions) * 100}%"></div>
                    </div>
                </div>

                <!-- Question -->
                <div class="quiz-question">
                    <div class="quiz-question__text">
                        ${question.question}
                    </div>

                    <!-- Options -->
                    <div class="quiz-options" id="quiz-options">
                        ${question.options.map((option, index) => `
                            <div class="quiz-option" data-index="${index}">
                                <input 
                                    type="radio" 
                                    name="answer" 
                                    id="option-${index}" 
                                    value="${index}"
                                >
                                <label for="option-${index}">${option}</label>
                            </div>
                        `).join('')}
                    </div>

                    <!-- Bouton valider -->
                    <div style="text-align: center; margin-top: 2rem;">
                        <button class="game-button" id="submit-answer" disabled>
                            ${currentQuestion < totalQuestions - 1 ? 'Question suivante →' : 'Voir mes résultats 🏆'}
                        </button>
                    </div>
                </div>
            </div>
        `;

        setupQuestionEvents();
    }

    /**
     * Configure les événements de la question
     */
    function setupQuestionEvents() {
        const submitBtn = document.getElementById('submit-answer');
        const options = document.querySelectorAll('input[name="answer"]');

        // Active le bouton quand une option est sélectionnée
        options.forEach(option => {
            option.addEventListener('change', () => {
                submitBtn.disabled = false;
            });
        });

        // Clic sur une option
        document.querySelectorAll('.quiz-option').forEach(optionDiv => {
            optionDiv.addEventListener('click', () => {
                const radio = optionDiv.querySelector('input[type="radio"]');
                radio.checked = true;
                submitBtn.disabled = false;

                // Style visuel de sélection
                document.querySelectorAll('.quiz-option').forEach(div => {
                    div.style.borderColor = 'transparent';
                });
                optionDiv.style.borderColor = 'var(--geek-cyan)';
            });
        });

        // Soumet la réponse
        submitBtn.addEventListener('click', submitAnswer);
    }

    /**
     * Soumet la réponse
     */
    function submitAnswer() {
        const selectedOption = document.querySelector('input[name="answer"]:checked');
        
        if (!selectedOption) return;

        const answerIndex = parseInt(selectedOption.value);
        const question = quizData.questions[currentQuestion];
        const isCorrect = answerIndex === question.correct;

        // Enregistre la réponse
        userAnswers.push({
            questionIndex: currentQuestion,
            answer: answerIndex,
            correct: question.correct,
            isCorrect: isCorrect
        });

        if (isCorrect) {
            score++;
        }

        // Affiche le feedback
        showFeedback(isCorrect, question.correct);
    }

    /**
     * Affiche un feedback visuel
     * @param {boolean} isCorrect
     * @param {number} correctIndex
     */
    function showFeedback(isCorrect, correctIndex) {
        const options = document.querySelectorAll('.quiz-option');
        const submitBtn = document.getElementById('submit-answer');

        // Désactive les options
        document.querySelectorAll('input[name="answer"]').forEach(input => {
            input.disabled = true;
        });

        // Marque la bonne réponse
        options[correctIndex].classList.add('quiz-option--correct');

        // Si mauvaise réponse, marque celle sélectionnée
        if (!isCorrect) {
            const selectedOption = document.querySelector('input[name="answer"]:checked');
            const selectedIndex = parseInt(selectedOption.value);
            options[selectedIndex].classList.add('quiz-option--incorrect');
        }

        // Change le bouton
        submitBtn.textContent = isCorrect ? '✅ Bonne réponse !' : '❌ Mauvaise réponse';
        submitBtn.style.background = isCorrect ? 'var(--noel-green)' : 'var(--noel-red)';
        
        // Passe à la question suivante après 2 secondes
        setTimeout(() => {
            currentQuestion++;
            
            if (currentQuestion < quizData.questions.length) {
                renderQuestion();
            } else {
                showResults();
            }
        }, 2000);
    }

    /**
     * Affiche les résultats finaux
     */
    async function showResults() {
        const container = document.getElementById('quiz-container');
        const totalQuestions = quizData.questions.length;
        const percentage = Math.round((score / totalQuestions) * 100);
        const passed = score >= quizData.passScore;

        // Vérifie la disponibilité du gain avant d'afficher
        let prizeAvailable = false;
        if (passed && quizData.prize && window.GameTracker) {
            prizeAvailable = await window.GameTracker.isPrizeAvailable(quizData.prize);
        }

        // Enregistre le résultat
        if (window.Auth && window.GameTracker && window.DateCheck) {
            const currentUser = window.Auth.getCurrentUser();
            const dayNumber = window.DateCheck.getDayNumber();
            
            if (currentUser && dayNumber) {
                const result = passed ? 'win' : 'lose';
                // Attribue le gain seulement s'il est disponible
                const prize = (passed && quizData.prize && prizeAvailable) ? quizData.prize : null;
                if (passed && quizData.prize && !prizeAvailable) {
                    console.warn(`⚠️ Gain "${quizData.prize}" épuisé`);
                }
                window.GameTracker.recordGame(currentUser, dayNumber, 'quiz', result, score, prize);
            }
        }

        container.innerHTML = `
            <div class="quiz-result">
                <div class="quiz-result__title">
                    ${passed ? '🎉 Félicitations ! 🎉' : '💪 Presque !'}
                </div>

                <div class="quiz-result__score">
                    ${score} / ${totalQuestions}
                </div>

                <div style="
                    font-size: 1.25rem;
                    color: ${passed ? 'var(--noel-green)' : 'var(--noel-red)'};
                    margin-bottom: 2rem;
                ">
                    ${percentage}% de réussite
                </div>

                ${passed ? `
                    ${prizeAvailable ? `
                    <div style="
                        padding: 1.5rem;
                        background: rgba(56, 142, 60, 0.2);
                        border-radius: 8px;
                        margin-bottom: 2rem;
                    ">
                        <p style="font-size: 1.125rem; color: var(--ascii-white);">
                            Score suffisant pour débloquer le gain ! 🏆
                        </p>
                    </div>
                    ` : quizData.prize ? `
                    <div style="
                        padding: 1.5rem;
                        background: rgba(211, 47, 47, 0.2);
                        border-radius: 8px;
                        margin-bottom: 2rem;
                    ">
                        <p style="font-size: 1.125rem; color: var(--noel-red);">
                            ⚠️ Le gain est malheureusement épuisé ! 😢
                        </p>
                    </div>
                    ` : ''}
                ` : `
                    <div style="
                        padding: 1.5rem;
                        background: rgba(211, 47, 47, 0.2);
                        border-radius: 8px;
                        margin-bottom: 2rem;
                    ">
                        <p style="font-size: 1.125rem; color: var(--ascii-white);">
                            Il te fallait ${quizData.passScore} bonnes réponses pour gagner.
                        </p>
                    </div>
                `}

                <!-- Récapitulatif des réponses -->
                <div style="
                    text-align: left;
                    max-width: 600px;
                    margin: 2rem auto;
                    padding: 1.5rem;
                    background: var(--medium-gray);
                    border-radius: 8px;
                ">
                    <h3 style="color: var(--geek-cyan); margin-bottom: 1rem; text-align: center;">
                        📊 Récapitulatif
                    </h3>
                    ${userAnswers.map((answer, index) => {
                        const question = quizData.questions[answer.questionIndex];
                        return `
                            <div style="
                                margin-bottom: 1rem;
                                padding-bottom: 1rem;
                                border-bottom: 1px solid var(--dark-gray);
                            ">
                                <p style="
                                    color: var(--ascii-white);
                                    margin-bottom: 0.5rem;
                                    font-weight: bold;
                                ">
                                    ${answer.isCorrect ? '✅' : '❌'} Question ${index + 1}
                                </p>
                                <p style="
                                    color: var(--geek-cyan);
                                    font-size: 0.9rem;
                                    margin-bottom: 0.5rem;
                                ">
                                    ${question.question}
                                </p>
                                ${!answer.isCorrect ? `
                                    <p style="
                                        color: var(--noel-red);
                                        font-size: 0.875rem;
                                    ">
                                        Ta réponse : ${question.options[answer.answer]}
                                    </p>
                                ` : ''}
                                <p style="
                                    color: var(--noel-green);
                                    font-size: 0.875rem;
                                ">
                                    Bonne réponse : ${question.options[answer.correct]}
                                </p>
                            </div>
                        `;
                    }).join('')}
                </div>

                <!-- Boutons -->
                <div style="text-align: center; margin-top: 2rem;">
                    <button class="game-button" id="retry-quiz">
                        🔄 Recommencer le quiz
                    </button>
                    ${passed && quizData.prize && prizeAvailable ? `
                        <button class="game-button" id="claim-prize" style="
                            background: var(--noel-green);
                            margin-left: 1rem;
                        ">
                            🎁 Voir mon gain
                        </button>
                    ` : ''}
                </div>
            </div>
        `;

        // Événements
        document.getElementById('retry-quiz').addEventListener('click', () => {
            currentQuestion = 0;
            userAnswers = [];
            score = 0;
            renderQuestion();
        });

        if (passed && quizData.prize && prizeAvailable) {
            const claimBtn = document.getElementById('claim-prize');
            if (claimBtn) {
                claimBtn.addEventListener('click', () => {
                    if (window.showPrizeModal) {
                        window.showPrizeModal(quizData.prize);
                    }
                });

                // Affiche automatiquement après 1 seconde
                setTimeout(() => {
                    if (window.showPrizeModal) {
                        window.showPrizeModal(quizData.prize);
                    }
                }, 1000);
            }
        }
    }

    // Export
    window.initQuiz = initQuiz;

})(window);

