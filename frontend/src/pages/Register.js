import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './Register.css';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function Register() {
  const { register } = useAuth();
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [email, setEmail] = useState('');
  const [tele, setTele] = useState('');
  const [cin, setCin] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg(null);
    if (password !== passwordConfirm) {
      setErrorMsg("Les mots de passe ne correspondent pas !");
      return;
    }

    const data = {
      prenom,
      nom,
      email,
      tele,
      cin,
      password,
    };

    const result = await register(data);
    if (!result.success) {
      setErrorMsg(result.message);
    }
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
              placeholder="Prénom"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="Nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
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
              type="text"
              placeholder="Téléphone"
              value={tele}
              onChange={(e) => setTele(e.target.value)}
              required
            />
            <input
              type="text"
              placeholder="CIN"
              value={cin}
              onChange={(e) => setCin(e.target.value)}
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

            {errorMsg && <p style={{ color: 'red' }}>{errorMsg}</p>}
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
