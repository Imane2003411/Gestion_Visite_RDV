import React, { useState } from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './Register.css';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Register() {
  const [fullname, setFullname] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (password !== passwordConfirm) {
      alert("Les mots de passe ne correspondent pas !");
      return;
    }
    // Ici tu pourras gérer l'inscription réelle
    alert(`Inscription réussie pour ${fullname} (${email})`);
  };

  return (
    <div>
      <Header />

      <section className="register-section">
        <motion.div
          className="register-box"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          <h2>Créer un compte</h2>
          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Nom complet"
              value={fullname}
              onChange={(e) => setFullname(e.target.value)}
              required
            />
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
            <input
              type="password"
              placeholder="Confirmer le mot de passe"
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              required
            />
            <button type="submit">S'inscrire</button>
          </form>

          <p className="already-account">
            Déjà un compte ? <Link to="/login">Se connecter</Link>
          </p>
        </motion.div>
      </section>

      <Footer />
    </div>
  );
}
