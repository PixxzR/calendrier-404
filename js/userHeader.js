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
                background: linear-gradient(135deg, rgba(26, 26, 26, 0.98), rgba(51, 51, 51, 0.98));
                border-bottom: 2px solid;
                border-image: linear-gradient(90deg, var(--noel-red), var(--geek-cyan), var(--noel-green)) 1;
                padding: var(--spacing-sm) var(--spacing-md);
                z-index: 9999;
                box-shadow: 
                    0 4px 20px rgba(0, 0, 0, 0.6),
                    0 0 30px rgba(211, 47, 47, 0.15),
                    0 0 60px rgba(0, 255, 255, 0.1);
                backdrop-filter: blur(15px);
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
                            font-size: 1.8rem;
                            filter: drop-shadow(0 0 8px rgba(0, 255, 255, 0.4));
                            animation: icon-float 3s ease-in-out infinite;
                        ">👤</span>
                        <div>
                            <div style="
                                color: var(--geek-cyan);
                                font-weight: bold;
                                font-size: 1.1rem;
                                text-shadow: 
                                    0 0 10px rgba(0, 255, 255, 0.6),
                                    0 2px 4px rgba(0, 0, 0, 0.3);
                                letter-spacing: 0.02em;
                            ">
                                ${username}
                            </div>
                            ${isAdmin === true ? `
                            <div style="
                                color: var(--geek-purple);
                                font-size: 0.75rem;
                                text-transform: uppercase;
                                letter-spacing: 0.05em;
                                margin-top: 3px;
                                text-shadow: 0 0 8px rgba(156, 39, 176, 0.5);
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
                            padding: 0.6rem 1.2rem;
                            background: linear-gradient(135deg, var(--noel-green), var(--noel-green-dark));
                            color: var(--ascii-white);
                            border: 2px solid var(--geek-cyan);
                            border-radius: 8px;
                            font-size: 0.9rem;
                            font-weight: bold;
                            text-decoration: none;
                            transition: all var(--transition-normal);
                            box-shadow: 
                                0 2px 8px rgba(0, 0, 0, 0.4),
                                0 0 10px rgba(56, 142, 60, 0.3);
                            position: relative;
                            overflow: hidden;
                            font-family: 'Courier New', Monaco, monospace;
                        " onmouseover="this.style.background='linear-gradient(135deg, var(--geek-cyan), var(--geek-cyan-bright))'; this.style.color='var(--terminal-black)'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 15px rgba(0, 255, 255, 0.5), 0 0 20px rgba(0, 255, 255, 0.3)';"
                           onmouseout="this.style.background='linear-gradient(135deg, var(--noel-green), var(--noel-green-dark))'; this.style.color='var(--ascii-white)'; this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(0, 0, 0, 0.4), 0 0 10px rgba(56, 142, 60, 0.3)';">
                            🎄 Calendrier
                        </a>

                        <!-- Bouton Admin (seulement si admin) -->
                        ${isAdmin === true ? `
                        <a href="/admin.html" style="
                            display: inline-flex;
                            align-items: center;
                            gap: 0.5rem;
                            padding: 0.6rem 1.2rem;
                            background: linear-gradient(135deg, var(--geek-purple), var(--geek-purple-bright));
                            color: var(--ascii-white);
                            border: 2px solid var(--geek-cyan);
                            border-radius: 8px;
                            font-size: 0.9rem;
                            font-weight: bold;
                            text-decoration: none;
                            transition: all var(--transition-normal);
                            box-shadow: 
                                0 2px 8px rgba(0, 0, 0, 0.4),
                                0 0 10px rgba(156, 39, 176, 0.4);
                            position: relative;
                            overflow: hidden;
                            font-family: 'Courier New', Monaco, monospace;
                        " onmouseover="this.style.background='linear-gradient(135deg, var(--noel-red), var(--noel-red-bright))'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 15px rgba(211, 47, 47, 0.5), 0 0 20px rgba(211, 47, 47, 0.3)';"
                           onmouseout="this.style.background='linear-gradient(135deg, var(--geek-purple), var(--geek-purple-bright))'; this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(0, 0, 0, 0.4), 0 0 10px rgba(156, 39, 176, 0.4)';">
                            👑 Admin
                        </a>
                        ` : ''}

                        <!-- Bouton Déconnexion -->
                        <button id="logout-btn" style="
                            display: inline-flex;
                            align-items: center;
                            gap: 0.5rem;
                            padding: 0.6rem 1.2rem;
                            background: linear-gradient(135deg, var(--noel-red), var(--noel-red-dark));
                            color: var(--ascii-white);
                            border: 2px solid var(--geek-cyan);
                            border-radius: 8px;
                            font-size: 0.9rem;
                            font-weight: bold;
                            cursor: pointer;
                            transition: all var(--transition-normal);
                            box-shadow: 
                                0 2px 8px rgba(0, 0, 0, 0.4),
                                0 0 10px rgba(211, 47, 47, 0.3);
                            position: relative;
                            overflow: hidden;
                            font-family: 'Courier New', Monaco, monospace;
                        " onmouseover="this.style.background='linear-gradient(135deg, var(--terminal-black), var(--dark-gray))'; this.style.borderColor='var(--noel-red-bright)'; this.style.transform='translateY(-2px)'; this.style.boxShadow='0 4px 15px rgba(0, 0, 0, 0.6), 0 0 20px rgba(211, 47, 47, 0.4)';"
                           onmouseout="this.style.background='linear-gradient(135deg, var(--noel-red), var(--noel-red-dark))'; this.style.borderColor='var(--geek-cyan)'; this.style.transform='translateY(0)'; this.style.boxShadow='0 2px 8px rgba(0, 0, 0, 0.4), 0 0 10px rgba(211, 47, 47, 0.3)';">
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

                @keyframes icon-float {
                    0%, 100% { transform: translateY(0); }
                    50% { transform: translateY(-3px); }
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

        console.log(`%c🔧 Injection header - Username: ${username}, isAdmin: ${isAdmin} (type: ${typeof isAdmin})`, 'color: #9C27B0; font-weight: bold;');

        // Crée le header
        const headerHTML = createHeaderHTML(username, isAdmin);
        const headerContainer = document.createElement('div');
        headerContainer.innerHTML = headerHTML;

        // Insère au début du body
        document.body.insertBefore(headerContainer.firstElementChild, document.body.firstChild);

        // Vérifie si le bouton Admin est présent
        const adminBtn = document.querySelector('#user-header a[href="/admin.html"]');
        if (isAdmin && !adminBtn) {
            console.error('%c❌ ERREUR: Bouton Admin manquant malgré isAdmin=true', 'color: #FF0000; font-weight: bold;');
        } else if (isAdmin && adminBtn) {
            console.log('%c✅ Bouton Admin détecté et injecté', 'color: #00FF00; font-weight: bold;');
        }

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

        // Attend que Auth soit disponible
        if (!window.Auth) {
            console.warn('⚠️ User header: Auth non disponible, nouvelle tentative...');
            // Réessaie après un court délai
            setTimeout(initUserHeader, 100);
            return;
        }

        // Vérifie l'authentification
        if (!window.Auth.isAuthenticated()) {
            console.warn('⚠️ User header: utilisateur non authentifié');
            return;
        }

        const username = window.Auth.getCurrentUser();
        const isAdmin = Boolean(window.Auth.isAdmin()); // Force la conversion en booléen

        console.log(`%c🔍 Debug Header - Username: ${username}, isAdmin: ${isAdmin} (type: ${typeof isAdmin})`, 'color: #FFA500; font-weight: bold;');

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










