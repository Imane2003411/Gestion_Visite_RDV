import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './Login.css';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Tentative de connexion (non fonctionnelle pour l'instant)");
  };

  return (
    <div>
      <Header />

      <section className="login-section">
        <motion.div
          className="login-box"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h2>Connexion</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Adresse email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Mot de passe"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit">Se connecter</button>
          </form>

          {/* Lien vers inscription */}
          <p className="no-account">
            Pas encore de compte ? <Link to="/register">Créer un compte</Link>
          </p>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
