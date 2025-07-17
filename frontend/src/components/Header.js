// src/components/Header.js
import React from 'react';
import { Link } from 'react-router-dom';
import './Header.css';

export default function Header() {
  return (
    <nav className="navbar">
      <div className="logo">
        VISIT <span className="logo-us">US</span>
      </div>
      <div className="nav-links">
        <Link to="/">Accueil</Link>
        <Link to="/presentation">Présentation</Link>
        <Link to="/contact">Contact</Link>
        <Link to="/login" className="btn-connexion">Connexion</Link>
      </div>
    </nav>
  );
}
