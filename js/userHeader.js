/**
 * ===================================
 * userHeader.js - Header Utilisateur Global
 * Affiche les informations de l'utilisateur connecté
 * ===================================
 */

(function(window) {
    'use strict';

    /**
     * Crée le HTML du header utilisateur
     * @param {string} username - Nom de l'utilisateur
     * @param {boolean} isAdmin - Si l'utilisateur est admin
     * @returns {string} HTML du header
     */
    function createHeaderHTML(username, isAdmin) {
        return `
            <div id="user-header" style="
                position: sticky;
                top: 0;
                left: 0;
                right: 0;
                background: linear-gradient(135deg, var(--dark-gray), var(--medium-gray));
                border-bottom: 2px solid;
                border-image: linear-gradient(90deg, var(--noel-red), var(--geek-cyan), var(--noel-green)) 1;
                padding: var(--spacing-sm) var(--spacing-md);
                z-index: 9999;
                box-shadow: 0 4px 12px rgba(0, 0, 0, 0.5);
                backdrop-filter: blur(10px);
                animation: header-slide-in 0.5s ease-out;
            ">
                <div style="
                    max-width: 1200px;
                    margin: 0 auto;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: var(--spacing-md);
                    flex-wrap: wrap;
                ">
                    <!-- Info utilisateur -->
                    <div style="
                        display: flex;
                        align-items: center;
                        gap: var(--spacing-sm);
                    ">
                        <span style="
                            font-size: 1.5rem;
                        ">👤</span>
                        <div>
                            <div style="
                                color: var(--geek-cyan);
                                font-weight: bold;
                                font-size: 1rem;
                                text-shadow: 0 0 10px rgba(0, 255, 255, 0.5);
                            ">
                                ${username}
                            </div>
                            ${isAdmin ? `
                            <div style="
                                color: var(--geek-purple);
                                font-size: 0.75rem;
                                text-transform: uppercase;
                                letter-spacing: 0.05em;
                                margin-top: 2px;
                            ">
                                👑 Administrateur
                            </div>
                            ` : ''}
                        </div>
                    </div>

                    <!-- Boutons d'action -->
                    <div style="
                        display: flex;
                        gap: var(--spacing-sm);
                        align-items: center;
                    ">
                        <!-- Bouton Calendrier -->
                        <a href="/index.html" style="
                            display: inline-flex;
                            align-items: center;
                            gap: 0.5rem;
                            padding: 0.5rem 1rem;
                            background: linear-gradient(135deg, var(--noel-green), var(--noel-green-dark));
                            color: var(--ascii-white);
                            border: 2px solid var(--geek-cyan);
                            border-radius: 6px;
                            font-size: 0.9rem;
                            font-weight: bold;
                            text-decoration: none;
                            transition: all var(--transition-normal);
                            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                        " onmouseover="this.style.background='linear-gradient(135deg, var(--geek-cyan), var(--geek-cyan-bright))'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0, 255, 255, 0.4)';"
                           onmouseout="this.style.background='linear-gradient(135deg, var(--noel-green), var(--noel-green-dark))'; this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(0, 0, 0, 0.3)';">
                            🎄 Calendrier
                        </a>

                        <!-- Bouton Admin (seulement si admin) -->
                        ${isAdmin ? `
                        <a href="/admin.html" style="
                            display: inline-flex;
                            align-items: center;
                            gap: 0.5rem;
                            padding: 0.5rem 1rem;
                            background: linear-gradient(135deg, var(--geek-purple), var(--geek-purple-bright));
                            color: var(--ascii-white);
                            border: 2px solid var(--geek-cyan);
                            border-radius: 6px;
                            font-size: 0.9rem;
                            font-weight: bold;
                            text-decoration: none;
                            transition: all var(--transition-normal);
                            box-shadow: 0 2px 8px rgba(156, 39, 176, 0.3);
                        " onmouseover="this.style.background='linear-gradient(135deg, var(--noel-red), var(--noel-red-bright))'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(211, 47, 47, 0.4)';"
                           onmouseout="this.style.background='linear-gradient(135deg, var(--geek-purple), var(--geek-purple-bright))'; this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(156, 39, 176, 0.3)';">
                            👑 Admin
                        </a>
                        ` : ''}

                        <!-- Bouton Déconnexion -->
                        <button id="logout-btn" style="
                            display: inline-flex;
                            align-items: center;
                            gap: 0.5rem;
                            padding: 0.5rem 1rem;
                            background: linear-gradient(135deg, var(--noel-red), var(--noel-red-dark));
                            color: var(--ascii-white);
                            border: 2px solid var(--geek-cyan);
                            border-radius: 6px;
                            font-size: 0.9rem;
                            font-weight: bold;
                            cursor: pointer;
                            transition: all var(--transition-normal);
                            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
                            font-family: 'Courier New', Monaco, monospace;
                        " onmouseover="this.style.background='linear-gradient(135deg, var(--terminal-black), var(--dark-gray))'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 12px rgba(0, 0, 0, 0.5)';"
                           onmouseout="this.style.background='linear-gradient(135deg, var(--noel-red), var(--noel-red-dark))'; this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(0, 0, 0, 0.3)';">
                            🚪 Déconnexion
                        </button>
                    </div>
                </div>
            </div>

            <style>
                @keyframes header-slide-in {
                    from {
                        opacity: 0;
                        transform: translateY(-20px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                /* Responsive */
                @media (max-width: 768px) {
                    #user-header > div {
                        flex-direction: column;
                        gap: var(--spacing-sm);
                    }
                    
                    #user-header a,
                    #user-header button {
                        font-size: 0.8rem !important;
                        padding: 0.4rem 0.8rem !important;
                    }
                }
            </style>
        `;
    }

    /**
     * Injecte le header dans la page
     * @param {string} username - Nom de l'utilisateur
     * @param {boolean} isAdmin - Si l'utilisateur est admin
     */
    function injectHeader(username, isAdmin) {
        // Vérifie si le header n'existe pas déjà
        if (document.getElementById('user-header')) {
            return;
        }

        // Crée le header
        const headerHTML = createHeaderHTML(username, isAdmin);
        const headerContainer = document.createElement('div');
        headerContainer.innerHTML = headerHTML;

        // Insère au début du body
        document.body.insertBefore(headerContainer.firstElementChild, document.body.firstChild);

        // Ajoute l'événement de déconnexion
        const logoutBtn = document.getElementById('logout-btn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', handleLogout);
        }

        console.log('%c✅ Header utilisateur injecté', 'color: #00FFFF; font-weight: bold;');
    }

    /**
     * Gère la déconnexion
     */
    function handleLogout() {
        if (window.Auth) {
            if (confirm('Es-tu sûr(e) de vouloir te déconnecter ?')) {
                window.Auth.logout();
            }
        }
    }

    /**
     * Initialise le header utilisateur
     */
    function initUserHeader() {
        // Vérifie qu'on n'est pas sur la page de login
        if (window.location.pathname.includes('login.html')) {
            return;
        }

        // Vérifie l'authentification
        if (!window.Auth || !window.Auth.isAuthenticated()) {
            console.warn('⚠️ User header: utilisateur non authentifié');
            return;
        }

        const username = window.Auth.getCurrentUser();
        const isAdmin = window.Auth.isAdmin();

        if (username) {
            injectHeader(username, isAdmin);
        }
    }

    // Export des fonctions publiques
    window.UserHeader = {
        init: initUserHeader,
        inject: injectHeader
    };

    // Auto-initialisation au chargement
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initUserHeader);
    } else {
        initUserHeader();
    }

    // Log de chargement du module
    console.log('%c✨ Module UserHeader chargé', 'color: #388E3C; font-weight: bold;');

})(window);







