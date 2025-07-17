import React from 'react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './Contact.css';
import { motion } from 'framer-motion';
import { FaMapMarkerAlt, FaPhoneAlt, FaEnvelope } from 'react-icons/fa';

export default function Contact() {
  return (
    <div>
      <Header />

      <section className="contact-section">
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          Contactez <span className="highlight">Nous</span>
        </motion.h1>

        <div className="contact-content">
          {/* Formulaire */}
          <motion.form
            className="contact-form"
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <input type="text" placeholder="Votre nom" required />
            <input type="email" placeholder="Votre email" required />
            <textarea rows="5" placeholder="Votre message" required></textarea>
            <button type="submit">Envoyer</button>
          </motion.form>

         
        </div>
      </section>

      <Footer />
    </div>
  );
}
