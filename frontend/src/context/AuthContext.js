import React, { createContext, useState, useContext, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

import { useNavigate } from 'react-router-dom';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const navigate = useNavigate();

    // Chargement initial : vérifier token localStorage
    useEffect(() => {
        const token = localStorage.getItem('jwtToken');
        if (token) {
            try {
                const decodedToken = jwtDecode(token);

                // Vérifier l'expiration
                if (decodedToken.exp * 1000 < Date.now()) {
                    logout();
                    return;
                }

                setUser({
                    email: decodedToken.sub,
                    nom: decodedToken.fullName || decodedToken.nom,
                    prenom: decodedToken.prenom,
                    roles: decodedToken.roles || [],
                    token, // garder token pour les appels API
                });
            } catch (error) {
                console.error('Token invalide:', error);
                logout();
            }
        }
    }, []);

    // Fonction de login qui appelle backend, stocke token, décode
    const login = async (email, password) => {
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password }),
            });

            if (!response.ok) {
                throw new Error('Échec de la connexion');
            }

            const data = await response.json();

            localStorage.setItem('jwtToken', data.token);

            // Décoder token pour extraire roles etc.
            const decodedToken = jwtDecode(data.token);

            setUser({
                email: decodedToken.sub,
                nom: decodedToken.fullName || decodedToken.nom,
                prenom: decodedToken.prenom,
                roles: decodedToken.roles || [],
                token: data.token,
            });

            // Rediriger selon rôle (exemple avec priorité)
            if (decodedToken.roles.includes('ROLE_ADMIN')) {
                navigate('/admin/dashboard');
            } else if (decodedToken.roles.includes('ROLE_EMPLOYE')) {
                navigate('/employee');
            } else if (decodedToken.roles.includes('ROLE_VISITEUR')) {
                navigate('/visiteur');
            } else {
                navigate('/'); // fallback
            }

            return { success: true };
        } catch (error) {
            console.error('Erreur login:', error);
            return { success: false, message: error.message || 'Erreur inconnue' };
        }
    };

    // Fonction inscription similaire
    const register = async (registerData) => {
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(registerData),
            });

            if (!response.ok) {
                throw new Error('Échec de l\'inscription');
            }

            const data = await response.json();

            localStorage.setItem('jwtToken', data.token);

            const decodedToken = jwtDecode(data.token);

            setUser({
                email: decodedToken.sub,
                nom: decodedToken.fullName || decodedToken.nom,
                prenom: decodedToken.prenom,
                roles: decodedToken.roles || [],
                token: data.token,
            });

            // Redirection identique à login
            if (decodedToken.roles.includes('ROLE_ADMIN')) {
                navigate('/admin/dashboard');
            } else if (decodedToken.roles.includes('ROLE_EMPLOYE')) {
                navigate('/employee');
            } else if (decodedToken.roles.includes('ROLE_VISITEUR')) {
                navigate('/visiteur');
            } else {
                navigate('/');
            }

            return { success: true };
        } catch (error) {
            console.error('Erreur register:', error);
            return { success: false, message: error.message || 'Erreur inconnue' };
        }
    };

    const logout = () => {
        localStorage.removeItem('jwtToken');
        setUser(null);
        navigate('/login');
    };

    const value = { user, login, register, logout };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
    return useContext(AuthContext);
};
