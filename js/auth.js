/**
 * ===================================
 * auth.js - Gestion de l'Authentification
 * Système simple d'authentification basé sur localStorage
 * ===================================
 */

(function(window) {
    'use strict';

    // Liste fixe des joueurs autorisés
    const PLAYERS = [
        "Artem",
        "Eric",
        "Laurence",
        "Marie",
        "Michaël - Mike",
        "Mickaël L",
        "Yann",
        "Yannis"
    ];

    // Password admin (hardcodé, pas de haute sécurité nécessaire)
    const ADMIN_PASSWORD = "404-noel-2024";

    // Clés localStorage
    const STORAGE_KEYS = {
        CURRENT_USER: 'currentUser',
        IS_ADMIN: 'isAdmin'
    };

    /**
     * Vérifie si localStorage est disponible
     * @returns {boolean}
     */
    function isLocalStorageAvailable() {
        try {
            const test = '__localStorage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.warn('localStorage n\'est pas disponible:', e);
            return false;
        }
    }

    /**
     * Stocke une valeur dans localStorage avec gestion d'erreur
     * @param {string} key
     * @param {*} value
     * @returns {boolean} Succès de l'opération
     */
    function safeSetItem(key, value) {
        if (!isLocalStorageAvailable()) return false;
        
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (e) {
            console.error('Erreur lors de la sauvegarde:', e);
            return false;
        }
    }

    /**
     * Récupère une valeur depuis localStorage avec gestion d'erreur
     * @param {string} key
     * @returns {*} Valeur ou null
     */
    function safeGetItem(key) {
        if (!isLocalStorageAvailable()) return null;
        
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('Erreur lors de la lecture:', e);
            return null;
        }
    }

    /**
     * Supprime une valeur de localStorage
     * @param {string} key
     */
    function safeRemoveItem(key) {
        if (!isLocalStorageAvailable()) return;
        
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.error('Erreur lors de la suppression:', e);
        }
    }

    /**
     * Connecte un utilisateur
     * @param {string} username - Nom de l'utilisateur
     * @param {string} adminPassword - Mot de passe admin (optionnel)
     * @returns {Object} { success: boolean, isAdmin: boolean, message: string }
     */
    function login(username, adminPassword = '') {
        // Validation du nom d'utilisateur
        if (!username || !PLAYERS.includes(username)) {
            return {
                success: false,
                isAdmin: false,
                message: 'Utilisateur non reconnu. Sélectionne ton nom dans la liste.'
            };
        }

        // Vérifie le password admin
        const isAdmin = adminPassword === ADMIN_PASSWORD;

        // Stocke les informations
        const userSaved = safeSetItem(STORAGE_KEYS.CURRENT_USER, username);
        const adminSaved = safeSetItem(STORAGE_KEYS.IS_ADMIN, isAdmin);

        if (!userSaved || !adminSaved) {
            return {
                success: false,
                isAdmin: false,
                message: 'Erreur lors de la connexion. localStorage désactivé ?'
            };
        }

        console.log(`%c🎅 Connexion réussie !`, 'color: #388E3C; font-size: 14px; font-weight: bold;');
        console.log(`%cUtilisateur: ${username}`, 'color: #00FFFF;');
        if (isAdmin) {
            console.log(`%c👑 Mode Administrateur activé`, 'color: #9C27B0; font-weight: bold;');
        }

        return {
            success: true,
            isAdmin: isAdmin,
            message: isAdmin ? 'Connexion en mode admin !' : 'Connexion réussie !'
        };
    }

    /**
     * Déconnecte l'utilisateur actuel
     */
    function logout() {
        safeRemoveItem(STORAGE_KEYS.CURRENT_USER);
        safeRemoveItem(STORAGE_KEYS.IS_ADMIN);
        
        console.log('%c👋 Déconnexion', 'color: #F57C00; font-size: 12px;');
        
        // Redirige vers login
        window.location.href = '/login.html';
    }

    /**
     * Récupère l'utilisateur actuellement connecté
     * @returns {string|null} Nom de l'utilisateur ou null
     */
    function getCurrentUser() {
        return safeGetItem(STORAGE_KEYS.CURRENT_USER);
    }

    /**
     * Vérifie si l'utilisateur est admin
     * @returns {boolean}
     */
    function isAdmin() {
        return safeGetItem(STORAGE_KEYS.IS_ADMIN) === true;
    }

    /**
     * Vérifie si un utilisateur est connecté
     * @returns {boolean}
     */
    function isAuthenticated() {
        const user = getCurrentUser();
        return user !== null && PLAYERS.includes(user);
    }

    /**
     * Vérifie l'authentification et redirige vers login si nécessaire
     * @param {boolean} redirectOnFail - Rediriger si non authentifié
     * @returns {Object|null} { username, isAdmin } ou null
     */
    function checkAuth(redirectOnFail = true) {
        if (!isAuthenticated()) {
            console.warn('⚠️ Utilisateur non authentifié');
            
            if (redirectOnFail) {
                // Sauvegarde l'URL actuelle pour rediriger après login
                const currentPath = window.location.pathname + window.location.search;
                sessionStorage.setItem('redirect_after_login', currentPath);
                
                // Redirige vers login sauf si on y est déjà
                if (!window.location.pathname.includes('login.html')) {
                    window.location.href = '/login.html';
                }
            }
            
            return null;
        }

        const username = getCurrentUser();
        const admin = isAdmin();

        console.log(`%c✅ Authentifié : ${username}`, 'color: #388E3C;');
        if (admin) {
            console.log('%c👑 Mode Admin', 'color: #9C27B0;');
        }

        return {
            username,
            isAdmin: admin
        };
    }

    /**
     * Récupère la liste complète des joueurs
     * @returns {Array<string>}
     */
    function getPlayersList() {
        return [...PLAYERS];
    }

    /**
     * Initialise l'authentification sur une page
     * Doit être appelé au chargement de chaque page protégée
     */
    function initAuth() {
        // Vérifie l'authentification
        const auth = checkAuth(true);
        
        if (!auth) {
            return false;
        }

        // Log de débogage
        console.log('%c🔐 Auth initialisé', 'color: #00FFFF; font-size: 12px;');
        
        return true;
    }

    /**
     * Gère la redirection après login si nécessaire
     */
    function handlePostLoginRedirect() {
        try {
            const redirectPath = sessionStorage.getItem('redirect_after_login');
            if (redirectPath && redirectPath !== '/login.html') {
                sessionStorage.removeItem('redirect_after_login');
                window.location.href = redirectPath;
                return true;
            }
        } catch (e) {
            console.error('Erreur lors de la redirection:', e);
        }
        return false;
    }

    // Export des fonctions publiques
    window.Auth = {
        // Constantes
        PLAYERS,
        
        // Fonctions principales
        login,
        logout,
        checkAuth,
        initAuth,
        
        // Getters
        getCurrentUser,
        isAdmin,
        isAuthenticated,
        getPlayersList,
        
        // Utilitaires
        handlePostLoginRedirect,
        isLocalStorageAvailable
    };

    // Log de chargement du module
    console.log('%c✨ Module Auth chargé', 'color: #9C27B0; font-weight: bold;');

})(window);







