import React from 'react';
import { motion } from 'framer-motion';
import Header from '../components/Header';
import Footer from '../components/Footer';
import './Presentation.css';

export default function Presentation() {
  return (
    <div>
      <Header />

      {/* SECTION 1 : Présentation générale */}
      <section className="presentation-hero">
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          Bienvenue dans notre espace <span className="highlight">Présentation</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          Découvrez notre mission, nos valeurs et les personnes derrière VISIT US.
        </motion.p>

        <motion.img
          src="/presentation-illustration.jpg"
          alt="Présentation"
          className="presentation-image"
          initial={{ scale: 1 }}
          animate={{ scale: [1, 1.08, 1] }}
          transition={{
            duration: 3,
            ease: "easeInOut",
            repeat: Infinity,
            repeatType: "loop",
          }}
        />
      </section>

      {/* SECTION 2 : Nos valeurs */}
      <section className="presentation-values">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          Nos Valeurs Fondamentales
        </motion.h2>
        <div className="values-grid">
          <motion.div className="value-card" whileHover={{ scale: 1.05 }}>
            <h3>Innovation</h3>
            <p>Nous développons des solutions intelligentes et modernes.</p>
          </motion.div>
          <motion.div className="value-card" whileHover={{ scale: 1.05 }}>
            <h3>Sécurité</h3>
            <p>Vos données et vos visiteurs sont protégés à chaque instant.</p>
          </motion.div>
          <motion.div className="value-card" whileHover={{ scale: 1.05 }}>
            <h3>Accessibilité</h3>
            <p>Une plateforme simple et intuitive, pour tous les utilisateurs.</p>
          </motion.div>
        </div>
      </section>

      {/* SECTION 3 : Notre équipe */}
      <section className="presentation-team">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
        >
          Une Équipe Dynamique
        </motion.h2>
        <div className="team-grid">
          <div className="team-member">
            <img src="/avatar1.png" alt="Membre 1" />
            <h4>Imane Elyamoudi</h4>
            <p>Développeuse Frontend</p>
          </div>
          <div className="team-member">
            <img src="/avatar2.png" alt="Membre 2" />
            <h4>Youssef Amine</h4>
            <p>Responsable Backend</p>
          </div>
          <div className="team-member">
            <img src="/avatar3.png" alt="Membre 3" />
            <h4>Hanae B.</h4>
            <p>UX Designer</p>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
