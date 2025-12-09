/**
 * ===================================
 * admin.js - Panel Administrateur
 * Gestion et visualisation de toutes les données
 * ===================================
 */

(function(window) {
    'use strict';

    /**
     * Génère les statistiques globales
     * @returns {Object} Statistiques
     */
    function generateGlobalStats() {
        if (!window.GameTracker) {
            return null;
        }

        return window.GameTracker.getGlobalStats();
    }

    /**
     * Affiche les statistiques globales
     */
    function renderGlobalStats() {
        const stats = generateGlobalStats();
        if (!stats) return;

        const container = document.getElementById('global-stats');
        if (!container) return;

        container.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--spacing-md);">
                <!-- Total Joueurs -->
                <div class="stat-card">
                    <div class="stat-card__icon">👥</div>
                    <div class="stat-card__value">${stats.totalPlayers}</div>
                    <div class="stat-card__label">Joueurs actifs</div>
                </div>

                <!-- Total Parties -->
                <div class="stat-card">
                    <div class="stat-card__icon">🎮</div>
                    <div class="stat-card__value">${stats.totalGames}</div>
                    <div class="stat-card__label">Parties jouées</div>
                </div>

                <!-- Victoires -->
                <div class="stat-card">
                    <div class="stat-card__icon">🏆</div>
                    <div class="stat-card__value">${stats.totalWins}</div>
                    <div class="stat-card__label">Victoires</div>
                </div>

                <!-- Défaites -->
                <div class="stat-card">
                    <div class="stat-card__icon">😢</div>
                    <div class="stat-card__value">${stats.totalLosses}</div>
                    <div class="stat-card__label">Défaites</div>
                </div>

                <!-- Taux de victoire -->
                <div class="stat-card">
                    <div class="stat-card__icon">📊</div>
                    <div class="stat-card__value">${stats.winRate}%</div>
                    <div class="stat-card__label">Taux de victoire</div>
                </div>

                <!-- Gains distribués -->
                <div class="stat-card">
                    <div class="stat-card__icon">🎁</div>
                    <div class="stat-card__value">${stats.totalPrizes}</div>
                    <div class="stat-card__label">Gains distribués</div>
                </div>

                <!-- Joueur le plus actif -->
                ${stats.mostActivePlayer ? `
                <div class="stat-card stat-card--highlight">
                    <div class="stat-card__icon">⭐</div>
                    <div class="stat-card__value">${stats.mostActivePlayer}</div>
                    <div class="stat-card__label">Joueur le plus actif</div>
                </div>
                ` : ''}
            </div>
        `;
    }

    /**
     * Affiche les stats d'un joueur spécifique
     * @param {string} username - Nom du joueur
     */
    function renderPlayerStats(username) {
        if (!window.GameTracker || !username) return;

        const container = document.getElementById('player-stats');
        if (!container) return;

        const playerHistory = window.GameTracker.getPlayerHistory(username);
        const playerStats = window.GameTracker.getPlayerStats(username);
        const games = Object.values(playerHistory).sort((a, b) => 
            new Date(b.timestamp) - new Date(a.timestamp)
        );

        container.innerHTML = `
            <!-- Stats résumées -->
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--spacing-md); margin-bottom: var(--spacing-lg);">
                <div class="stat-card stat-card--small">
                    <div class="stat-card__value">${playerStats.totalGames}</div>
                    <div class="stat-card__label">Parties</div>
                </div>
                <div class="stat-card stat-card--small">
                    <div class="stat-card__value">${playerStats.wins}</div>
                    <div class="stat-card__label">Victoires</div>
                </div>
                <div class="stat-card stat-card--small">
                    <div class="stat-card__value">${playerStats.losses}</div>
                    <div class="stat-card__label">Défaites</div>
                </div>
                <div class="stat-card stat-card--small">
                    <div class="stat-card__value">${playerStats.winRate}%</div>
                    <div class="stat-card__label">Taux réussite</div>
                </div>
                <div class="stat-card stat-card--small">
                    <div class="stat-card__value">${playerStats.prizes.length}</div>
                    <div class="stat-card__label">Gains</div>
                </div>
            </div>

            <!-- Tableau d'historique -->
            ${games.length > 0 ? `
            <div class="table-container">
                <table class="admin-table">
                    <thead>
                        <tr>
                            <th>Date/Heure</th>
                            <th>Jour</th>
                            <th>Jeu</th>
                            <th>Résultat</th>
                            <th>Score</th>
                            <th>Gain</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${games.map(game => {
                            const date = new Date(game.timestamp);
                            const dateStr = date.toLocaleDateString('fr-FR', {
                                day: '2-digit',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit'
                            });
                            const resultIcon = game.result === 'win' ? '✅' : '❌';
                            const resultClass = game.result === 'win' ? 'result-win' : 'result-lose';
                            
                            return `
                                <tr>
                                    <td>${dateStr}</td>
                                    <td class="day-cell">Jour ${game.dayNumber}</td>
                                    <td class="game-cell">${game.gameType}</td>
                                    <td class="${resultClass}">${resultIcon} ${game.result}</td>
                                    <td class="score-cell">${game.score}</td>
                                    <td class="prize-cell">${game.prize ? '🎁 ' + game.prize : '-'}</td>
                                </tr>
                            `;
                        }).join('')}
                    </tbody>
                </table>
            </div>
            ` : `
            <div class="empty-state">
                <div style="font-size: 3rem; margin-bottom: 1rem;">🎮</div>
                <p>Ce joueur n'a encore joué aucune partie</p>
            </div>
            `}
        `;
    }

    /**
     * Exporte l'historique en CSV
     * @returns {string} Données CSV
     */
    function exportToCSV() {
        if (!window.GameTracker) return '';

        const history = window.GameTracker.getAllHistory();
        const rows = [];

        // En-tête
        rows.push(['Joueur', 'Jour', 'Jeu', 'Résultat', 'Score', 'Gain', 'Date/Heure'].join(','));

        // Données
        Object.keys(history).forEach(player => {
            Object.values(history[player]).forEach(game => {
                rows.push([
                    player,
                    game.dayNumber,
                    game.gameType,
                    game.result,
                    game.score,
                    game.prize || '',
                    game.timestamp
                ].join(','));
            });
        });

        return rows.join('\n');
    }

    /**
     * Télécharge le CSV
     */
    function downloadCSV() {
        const csv = exportToCSV();
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        const now = new Date();
        const filename = `calendrier-404-export-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.csv`;
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast('✅ Export CSV téléchargé !', 'success');
    }

    /**
     * Exporte l'historique en JSON (backup)
     */
    function downloadBackup() {
        if (!window.GameTracker) return;

        const jsonData = window.GameTracker.exportToJSON();
        const blob = new Blob([jsonData], { type: 'application/json' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        const now = new Date();
        const filename = `calendrier-404-backup-${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}.json`;
        
        link.setAttribute('href', url);
        link.setAttribute('download', filename);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        showToast('✅ Backup JSON téléchargé !', 'success');
    }

    /**
     * Importe un backup JSON
     * @param {File} file - Fichier à importer
     */
    async function importBackup(file) {
        if (!window.GameTracker) return;

        try {
            const text = await file.text();
            const success = window.GameTracker.importFromJSON(text, false);

            if (success) {
                showToast('✅ Backup importé avec succès !', 'success');
                refreshAllData();
            } else {
                showToast('❌ Erreur lors de l\'import', 'error');
            }
        } catch (e) {
            console.error('Erreur import:', e);
            showToast('❌ Fichier invalide', 'error');
        }
    }

    /**
     * Réinitialise l'historique d'un joueur
     * @param {string} username - Nom du joueur
     */
    function resetPlayer(username) {
        if (!window.GameTracker || !window.Auth) return;

        const password = prompt(`⚠️ ATTENTION !\n\nTu es sur le point de supprimer tout l'historique de ${username}.\n\nPour confirmer, entre le mot de passe admin :`);

        if (!password) return;

        if (password !== '404-noel-2024') {
            showToast('❌ Mot de passe incorrect', 'error');
            return;
        }

        const confirmed = confirm(`Es-tu vraiment sûr(e) de vouloir supprimer l'historique de ${username} ?\n\nCette action est irréversible !`);

        if (!confirmed) return;

        const success = window.GameTracker.resetPlayer(username);

        if (success) {
            showToast(`✅ Historique de ${username} réinitialisé`, 'success');
            refreshAllData();
        } else {
            showToast('❌ Erreur lors de la réinitialisation', 'error');
        }
    }

    /**
     * Réinitialise tout l'historique
     */
    function resetAllHistory() {
        if (!window.GameTracker || !window.Auth) return;

        const password = prompt(`⚠️ DANGER !\n\nTu es sur le point de TOUT SUPPRIMER !\n\nTout l'historique de tous les joueurs sera effacé.\n\nPour confirmer, entre le mot de passe admin :`);

        if (!password) return;

        if (password !== '404-noel-2024') {
            showToast('❌ Mot de passe incorrect', 'error');
            return;
        }

        const confirmed = confirm('ES-TU ABSOLUMENT CERTAIN(E) ?\n\nTout l\'historique de TOUS les joueurs sera DÉFINITIVEMENT supprimé !\n\nIl n\'y a AUCUN retour en arrière possible !');

        if (!confirmed) return;

        const success = window.GameTracker.resetAllHistory();

        if (success) {
            showToast('✅ Tout l\'historique a été effacé', 'success');
            refreshAllData();
        } else {
            showToast('❌ Erreur lors de la réinitialisation', 'error');
        }
    }

    /**
     * Rafraîchit toutes les données affichées
     */
    function refreshAllData() {
        renderGlobalStats();
        
        const playerSelect = document.getElementById('player-select');
        if (playerSelect && playerSelect.value) {
            renderPlayerStats(playerSelect.value);
        }
    }

    /**
     * Affiche un toast message
     * @param {string} message - Message à afficher
     * @param {string} type - Type (success, error, info)
     */
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast toast--${type}`;
        toast.textContent = message;
        toast.style.cssText = `
            position: fixed;
            bottom: 2rem;
            right: 2rem;
            padding: 1rem 1.5rem;
            background: ${type === 'success' ? 'var(--noel-green)' : type === 'error' ? 'var(--noel-red)' : 'var(--geek-cyan)'};
            color: var(--ascii-white);
            border-radius: 8px;
            border: 2px solid var(--ascii-white);
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
            z-index: 10000;
            font-weight: bold;
            animation: toast-slide-in 0.3s ease-out;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.style.animation = 'toast-slide-out 0.3s ease-in';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    /**
     * Initialise le panel admin
     */
    function initAdmin() {
        // Vérifie l'authentification admin
        if (!window.Auth || !window.Auth.isAdmin()) {
            console.error('❌ Accès refusé : administrateur requis');
            window.location.href = '/login.html';
            return;
        }

        console.log('%c👑 Panel Admin initialisé', 'color: #9C27B0; font-weight: bold; font-size: 16px;');

        // Affiche les stats globales
        renderGlobalStats();

        // Remplit le dropdown des joueurs
        const playerSelect = document.getElementById('player-select');
        if (playerSelect) {
            const players = window.Auth.getPlayersList();
            players.forEach(player => {
                const option = document.createElement('option');
                option.value = player;
                option.textContent = player;
                playerSelect.appendChild(option);
            });

            playerSelect.addEventListener('change', (e) => {
                if (e.target.value) {
                    renderPlayerStats(e.target.value);
                } else {
                    document.getElementById('player-stats').innerHTML = '<div class="empty-state"><p>Sélectionne un joueur pour voir son historique</p></div>';
                }
            });
        }

        // Bouton Export CSV
        const exportCsvBtn = document.getElementById('export-csv-btn');
        if (exportCsvBtn) {
            exportCsvBtn.addEventListener('click', downloadCSV);
        }

        // Bouton Export Backup
        const exportBackupBtn = document.getElementById('export-backup-btn');
        if (exportBackupBtn) {
            exportBackupBtn.addEventListener('click', downloadBackup);
        }

        // Bouton Import Backup
        const importBackupBtn = document.getElementById('import-backup-btn');
        const importBackupInput = document.getElementById('import-backup-input');
        if (importBackupBtn && importBackupInput) {
            importBackupBtn.addEventListener('click', () => {
                importBackupInput.click();
            });
            importBackupInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    importBackup(file);
                }
            });
        }

        // Bouton Reset Joueur
        const resetPlayerBtn = document.getElementById('reset-player-btn');
        if (resetPlayerBtn) {
            resetPlayerBtn.addEventListener('click', () => {
                const playerSelect = document.getElementById('player-select');
                if (playerSelect && playerSelect.value) {
                    resetPlayer(playerSelect.value);
                } else {
                    showToast('⚠️ Sélectionne d\'abord un joueur', 'error');
                }
            });
        }

        // Bouton Reset All
        const resetAllBtn = document.getElementById('reset-all-btn');
        if (resetAllBtn) {
            resetAllBtn.addEventListener('click', resetAllHistory);
        }

        // Bouton Rafraîchir
        const refreshBtn = document.getElementById('refresh-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', refreshAllData);
        }
    }

    // Export des fonctions publiques
    window.AdminPanel = {
        init: initAdmin,
        refresh: refreshAllData,
        exportCSV: downloadCSV,
        exportBackup: downloadBackup,
        importBackup: importBackup
    };

    // Auto-initialisation au chargement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAdmin);
    } else {
        initAdmin();
    }

})(window);










