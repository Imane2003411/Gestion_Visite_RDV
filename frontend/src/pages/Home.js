// src/pages/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCalendarCheck, FaUserShield, FaUserFriends, FaMapMarkerAlt, FaPhoneAlt } from 'react-icons/fa';
import './Home.css';

export default function Home() {
  return (
    <div className="home-container">

      {/* NAVBAR */}
      <nav className="navbar">
        <div className="logo">
          VISIT <span className="logo-us">US</span>
        </div>
        <div className="nav-links">
          <a href="#accueil">Accueil</a>
          <Link to="/presentation">Présentation</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/login" className="btn-connexion">Connexion</Link>
        </div>
      </nav>

      {/* SECTION HERO */}
      <section className="hero" id="accueil">
        <div className="hero-left">
          <motion.h1
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1 }}
          >
            Simplifiez la gestion <br /> de vos visites et <span className="highlight">rendez-vous</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            Pour les entreprises modernes et bien organisées
          </motion.p>
        </div>

        <motion.div
          className="hero-right"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1 }}
        >
          <img
            src="/hero-final-section.svg"
            alt="Illustration dynamique"
            className="hero-img"
          />
        </motion.div>
      </section>

      {/* PRESENTATION */}
      <section className="features-section" id="presentation">

        {/* CARTE 1 : Rendez-vous en ligne */}
        <motion.div className="feature-card" whileHover={{ scale: 1.05 }}>
          <Link to="/login" className="feature-card-link">
            <FaCalendarCheck size={50} color="#6c63ff" />
            <h3>Rendez-vous en ligne</h3>
            <p>Réservez vos créneaux sans appels, en autonomie.</p>
          </Link>
        </motion.div>

        {/* CARTE 2 : Suivi des visiteurs */}
        <motion.div className="feature-card" whileHover={{ scale: 1.05 }}>
          <Link to="/login" className="feature-card-link">
            <FaUserFriends size={50} color="#27ae60" />
            <h3>Suivi des visiteurs</h3>
            <p>Historique, QR code, badge, tout est automatisé.</p>
          </Link>
        </motion.div>

        {/* CARTE 3 : Espace administrateur */}
        <motion.div className="feature-card" whileHover={{ scale: 1.05 }}>
          {/* Votre Link existant est presque bon, mais on va le simplifier */}
          <Link to="/login" className="feature-card-link">
            <FaUserShield size={50} color="#f39c12" />
            <h3>Espace administrateur</h3>
            <p>Gérez employés, utilisateurs et statistiques.</p>
          </Link>
        </motion.div>

      </section>

      {/* ACTIVITÉS */}
      <section className="activities" id="activites">
        <motion.h2 initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} transition={{ duration: 1 }}>
          Nos Activités et Statistiques
        </motion.h2>
        <div className="stats-grid">
          <motion.div className="stat-card" whileHover={{ scale: 1.05 }}>
            <h3>350+</h3>
            <p>Visites mensuelles</p>
          </motion.div>
          <motion.div className="stat-card" whileHover={{ scale: 1.05 }}>
            <h3>50+</h3>
            <p>Employés disponibles</p>
          </motion.div>
          <motion.div className="stat-card" whileHover={{ scale: 1.05 }}>
            <h3>99%</h3>
            <p>Taux de satisfaction</p>
          </motion.div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer" id="contact">
        <div>
          <h4>Contact</h4>
          <p><FaMapMarkerAlt /> 123 Rue de l'Entreprise, Fès</p>
          <p><FaPhoneAlt /> +212 6 12 34 56 78</p>
          <p>Email : contact@entreprise.com</p>
        </div>
        <div className="footer-copy">
          &copy; 2025 VISIT US - Tous droits réservés.
        </div>
      </footer>
    </div>
  );
}
