// components/RequireAuth.jsx
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const RequireAuth = ({ allowedRoles = [] }) => {
    const { user } = useAuth();

    /* Pas connecté → /login */
    if (!user) return <Navigate to="/login" replace />;

    /* On normalise : un tableau quels que soient les champs présents */
    const roles = user.roles            // ex. ["ROLE_ADMIN"]
        ?? (user.role ? [user.role] : []); // ex. "ROLE_VISITEUR"

    const hasRole = roles.some(r => allowedRoles.includes(r));

    return hasRole ? <Outlet /> : <Navigate to="/unauthorized" replace />;
};

export default RequireAuth;
