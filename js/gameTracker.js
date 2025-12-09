/**
 * ===================================
 * gameTracker.js - Suivi des Parties
 * Gère l'historique des jeux joués par chaque joueur
 * ===================================
 */

(function(window) {
    'use strict';

    // Clé localStorage pour l'historique
    const STORAGE_KEY = 'gameHistory';
    const BACKUP_KEY = 'gameHistoryBackup';
    const MAX_BACKUPS = 3;

    /**
     * Vérifie si localStorage est disponible
     * @returns {boolean}
     */
    function isLocalStorageAvailable() {
        try {
            const test = '__test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.warn('localStorage non disponible:', e);
            return false;
        }
    }

    /**
     * Récupère l'historique complet depuis localStorage
     * @returns {Object} Historique de tous les joueurs
     */
    function getHistory() {
        if (!isLocalStorageAvailable()) {
            console.warn('localStorage désactivé, historique vide');
            return {};
        }

        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return {};
            
            const history = JSON.parse(data);
            
            // Validation basique de l'intégrité
            if (typeof history !== 'object' || Array.isArray(history)) {
                console.error('Historique corrompu, tentative de restauration...');
                return restoreFromBackup() || {};
            }
            
            return history;
        } catch (e) {
            console.error('Erreur lors de la lecture de l\'historique:', e);
            return restoreFromBackup() || {};
        }
    }

    /**
     * Sauvegarde l'historique dans localStorage
     * @param {Object} history - Historique à sauvegarder
     * @returns {boolean} Succès de l'opération
     */
    function saveHistory(history) {
        if (!isLocalStorageAvailable()) return false;

        try {
            // Crée un backup avant de sauvegarder
            createBackup();
            
            localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
            return true;
        } catch (e) {
            console.error('Erreur lors de la sauvegarde de l\'historique:', e);
            return false;
        }
    }

    /**
     * Crée un backup de l'historique actuel
     */
    function createBackup() {
        if (!isLocalStorageAvailable()) return;

        try {
            const currentHistory = localStorage.getItem(STORAGE_KEY);
            if (!currentHistory) return;

            // Récupère les backups existants
            let backups = [];
            try {
                const backupData = localStorage.getItem(BACKUP_KEY);
                if (backupData) {
                    backups = JSON.parse(backupData);
                }
            } catch (e) {
                backups = [];
            }

            // Ajoute le nouveau backup
            backups.unshift({
                timestamp: new Date().toISOString(),
                data: currentHistory
            });

            // Garde seulement les X derniers backups
            backups = backups.slice(0, MAX_BACKUPS);

            localStorage.setItem(BACKUP_KEY, JSON.stringify(backups));
        } catch (e) {
            console.error('Erreur lors de la création du backup:', e);
        }
    }

    /**
     * Restaure l'historique depuis un backup
     * @returns {Object|null} Historique restauré ou null
     */
    function restoreFromBackup() {
        if (!isLocalStorageAvailable()) return null;

        try {
            const backupData = localStorage.getItem(BACKUP_KEY);
            if (!backupData) return null;

            const backups = JSON.parse(backupData);
            if (!Array.isArray(backups) || backups.length === 0) return null;

            // Prend le backup le plus récent
            const latestBackup = backups[0];
            const restoredHistory = JSON.parse(latestBackup.data);

            console.log('%c🔄 Historique restauré depuis le backup', 'color: #F57C00; font-weight: bold;');
            console.log('Date du backup:', latestBackup.timestamp);

            return restoredHistory;
        } catch (e) {
            console.error('Erreur lors de la restauration:', e);
            return null;
        }
    }

    /**
     * Génère une clé unique pour un jeu
     * @param {number} dayNumber - Numéro du jour
     * @param {string} gameType - Type de jeu
     * @returns {string} Clé unique
     */
    function generateGameKey(dayNumber, gameType) {
        return `day-${dayNumber}-${gameType}`;
    }

    /**
     * Vérifie si un joueur a déjà joué à un jeu spécifique
     * @param {string} username - Nom du joueur
     * @param {number} dayNumber - Numéro du jour
     * @param {string} gameType - Type de jeu
     * @returns {boolean}
     */
    function hasPlayed(username, dayNumber, gameType) {
        const history = getHistory();
        const gameKey = generateGameKey(dayNumber, gameType);

        if (!history[username]) return false;
        if (!history[username][gameKey]) return false;
        
        return history[username][gameKey].played === true;
    }

    /**
     * Vérifie si un joueur PEUT jouer
     * @param {string} username - Nom du joueur
     * @param {number} dayNumber - Numéro du jour
     * @param {string} gameType - Type de jeu
     * @returns {boolean}
     */
    function canPlay(username, dayNumber, gameType) {
        // Admin peut toujours jouer (bypass)
        if (window.Auth && window.Auth.isAdmin()) {
            console.log('%c👑 Admin bypass: restrictions désactivées', 'color: #9C27B0; font-weight: bold;');
            return true;
        }

        // Vérifie si déjà joué
        if (hasPlayed(username, dayNumber, gameType)) {
            console.log(`%c🔒 ${username} a déjà joué à ${gameType} le jour ${dayNumber}`, 'color: #F57C00;');
            return false;
        }

        return true;
    }

    /**
     * Enregistre le résultat d'une partie
     * @param {string} username - Nom du joueur
     * @param {number} dayNumber - Numéro du jour
     * @param {string} gameType - Type de jeu
     * @param {string} result - Résultat ("win" ou "lose")
     * @param {number} score - Score obtenu
     * @param {string|null} prize - ID du gain (si gagné)
     * @returns {boolean} Succès de l'opération
     */
    function recordGame(username, dayNumber, gameType, result, score = 0, prize = null) {
        const history = getHistory();
        const gameKey = generateGameKey(dayNumber, gameType);

        // Initialise l'historique du joueur si nécessaire
        if (!history[username]) {
            history[username] = {};
        }

        // Enregistre la partie
        history[username][gameKey] = {
            played: true,
            timestamp: new Date().toISOString(),
            result: result,
            score: score,
            prize: prize,
            dayNumber: dayNumber,
            gameType: gameType
        };

        // Sauvegarde
        const success = saveHistory(history);

        if (success) {
            console.log(`%c✅ Partie enregistrée pour ${username}`, 'color: #388E3C; font-weight: bold;');
            console.log(`Jeu: ${gameType} | Jour: ${dayNumber} | Résultat: ${result} | Score: ${score}`);
            if (prize) {
                console.log(`🎁 Gain: ${prize}`);
            }
        } else {
            console.error('❌ Erreur lors de l\'enregistrement de la partie');
        }

        return success;
    }

    /**
     * Récupère l'historique complet d'un joueur
     * @param {string} username - Nom du joueur
     * @returns {Object} Historique du joueur
     */
    function getPlayerHistory(username) {
        const history = getHistory();
        return history[username] || {};
    }

    /**
     * Récupère une partie spécifique d'un joueur
     * @param {string} username - Nom du joueur
     * @param {number} dayNumber - Numéro du jour
     * @param {string} gameType - Type de jeu
     * @returns {Object|null} Détails de la partie ou null
     */
    function getGameRecord(username, dayNumber, gameType) {
        const playerHistory = getPlayerHistory(username);
        const gameKey = generateGameKey(dayNumber, gameType);
        return playerHistory[gameKey] || null;
    }

    /**
     * Récupère l'historique complet de tous les joueurs
     * @returns {Object} Historique global
     */
    function getAllHistory() {
        return getHistory();
    }

    /**
     * Calcule les statistiques d'un joueur
     * @param {string} username - Nom du joueur
     * @returns {Object} Statistiques
     */
    function getPlayerStats(username) {
        const playerHistory = getPlayerHistory(username);
        const games = Object.values(playerHistory);

        const stats = {
            totalGames: games.length,
            wins: games.filter(g => g.result === 'win').length,
            losses: games.filter(g => g.result === 'lose').length,
            prizes: games.filter(g => g.prize !== null).map(g => g.prize),
            winRate: 0,
            lastPlayed: null
        };

        if (stats.totalGames > 0) {
            stats.winRate = (stats.wins / stats.totalGames * 100).toFixed(1);
            
            // Trouve la dernière partie jouée
            const sortedGames = games.sort((a, b) => 
                new Date(b.timestamp) - new Date(a.timestamp)
            );
            stats.lastPlayed = sortedGames[0]?.timestamp || null;
        }

        return stats;
    }

    /**
     * Calcule les statistiques globales
     * @returns {Object} Statistiques globales
     */
    function getGlobalStats() {
        const history = getAllHistory();
        const players = Object.keys(history);

        const stats = {
            totalPlayers: players.length,
            totalGames: 0,
            totalWins: 0,
            totalLosses: 0,
            totalPrizes: 0,
            mostActivePlayer: null,
            winRate: 0
        };

        players.forEach(player => {
            const playerHistory = Object.values(history[player]);
            stats.totalGames += playerHistory.length;
            stats.totalWins += playerHistory.filter(g => g.result === 'win').length;
            stats.totalLosses += playerHistory.filter(g => g.result === 'lose').length;
            stats.totalPrizes += playerHistory.filter(g => g.prize !== null).length;

            if (!stats.mostActivePlayer || playerHistory.length > Object.keys(history[stats.mostActivePlayer]).length) {
                stats.mostActivePlayer = player;
            }
        });

        if (stats.totalGames > 0) {
            stats.winRate = (stats.totalWins / stats.totalGames * 100).toFixed(1);
        }

        return stats;
    }

    /**
     * Réinitialise l'historique d'un joueur spécifique
     * @param {string} username - Nom du joueur
     * @returns {boolean} Succès de l'opération
     */
    function resetPlayer(username) {
        const history = getHistory();
        
        if (!history[username]) {
            console.warn(`Aucun historique trouvé pour ${username}`);
            return false;
        }

        delete history[username];
        const success = saveHistory(history);

        if (success) {
            console.log(`%c🔄 Historique de ${username} réinitialisé`, 'color: #F57C00; font-weight: bold;');
        }

        return success;
    }

    /**
     * Réinitialise tout l'historique
     * @returns {boolean} Succès de l'opération
     */
    function resetAllHistory() {
        if (!isLocalStorageAvailable()) return false;

        try {
            // Crée un dernier backup avant de tout effacer
            createBackup();
            
            localStorage.removeItem(STORAGE_KEY);
            console.log('%c🗑️ Tout l\'historique a été effacé', 'color: #D32F2F; font-weight: bold;');
            return true;
        } catch (e) {
            console.error('Erreur lors de la réinitialisation:', e);
            return false;
        }
    }

    /**
     * Calcule le stock réel disponible d'un gain
     * @param {Object} gains - Données des gains depuis gains.json
     * @param {string} prizeId - ID du gain
     * @returns {number} Stock réel disponible
     */
    async function getPrizeStock(prizeId) {
        try {
            // Charge les gains si pas déjà chargés
            let gains;
            if (window.ContentLoader && window.ContentLoader.loadJSON) {
                gains = await window.ContentLoader.loadJSON('../assets/data/gains.json', 'gains');
            } else {
                const response = await fetch('../assets/data/gains.json');
                gains = await response.json();
            }
            
            if (!gains[prizeId]) return 0;
            
            const initialStock = gains[prizeId].stock || 0;
            
            // Compte combien de fois ce gain a déjà été distribué
            let distributedCount = 0;
            const allHistory = getAllHistory();
            
            // Parcourt tous les joueurs et leurs parties
            Object.values(allHistory).forEach(playerHistory => {
                Object.values(playerHistory).forEach(game => {
                    // Si ce jeu a gagné ce gain spécifique
                    if (game.prize === prizeId && game.result === 'win') {
                        distributedCount++;
                    }
                });
            });
            
            // Stock réel = stock initial - nombre déjà distribué
            const realStock = initialStock - distributedCount;
            
            return Math.max(0, realStock); // Ne peut pas être négatif
        } catch (error) {
            console.error('Erreur calcul stock:', error);
            return 0; // En cas d'erreur, considère comme épuisé
        }
    }

    /**
     * Vérifie si un gain est disponible (stock > 0)
     * @param {string} prizeId - ID du gain
     * @returns {Promise<boolean>} true si disponible
     */
    async function isPrizeAvailable(prizeId) {
        const stock = await getPrizeStock(prizeId);
        return stock > 0;
    }

    /**
     * Exporte l'historique en JSON
     * @returns {string} JSON de l'historique
     */
    function exportToJSON() {
        const history = getAllHistory();
        const exportData = {
            exportDate: new Date().toISOString(),
            version: '1.0',
            gameHistory: history
        };
        return JSON.stringify(exportData, null, 2);
    }

    /**
     * Importe un historique depuis JSON
     * @param {string} jsonString - JSON à importer
     * @param {boolean} merge - Fusionner avec l'existant (sinon écrase)
     * @returns {boolean} Succès de l'opération
     */
    function importFromJSON(jsonString, merge = false) {
        try {
            const importData = JSON.parse(jsonString);
            
            // Validation basique
            if (!importData.gameHistory || typeof importData.gameHistory !== 'object') {
                console.error('Format JSON invalide');
                return false;
            }

            let finalHistory = importData.gameHistory;

            if (merge) {
                // Fusionne avec l'existant
                const currentHistory = getHistory();
                finalHistory = { ...currentHistory };

                Object.keys(importData.gameHistory).forEach(player => {
                    if (!finalHistory[player]) {
                        finalHistory[player] = {};
                    }
                    finalHistory[player] = {
                        ...finalHistory[player],
                        ...importData.gameHistory[player]
                    };
                });
            }

            const success = saveHistory(finalHistory);
            
            if (success) {
                console.log('%c📥 Historique importé avec succès', 'color: #388E3C; font-weight: bold;');
            }

            return success;
        } catch (e) {
            console.error('Erreur lors de l\'import:', e);
            return false;
        }
    }

    // Export des fonctions publiques
    window.GameTracker = {
        // Vérifications
        hasPlayed,
        canPlay,
        
        // Enregistrement
        recordGame,
        
        // Récupération
        getPlayerHistory,
        getGameRecord,
        getAllHistory,
        
        // Statistiques
        getPlayerStats,
        getGlobalStats,
        
        // Gestion
        resetPlayer,
        resetAllHistory,
        
        // Import/Export
        exportToJSON,
        importFromJSON,
        
        // Backup
        createBackup,
        restoreFromBackup,
        
        // Stocks
        getPrizeStock,
        isPrizeAvailable,
        
        // Utilitaires
        isLocalStorageAvailable
    };

    // Log de chargement du module
    console.log('%c✨ Module GameTracker chargé', 'color: #00FFFF; font-weight: bold;');

})(window);










