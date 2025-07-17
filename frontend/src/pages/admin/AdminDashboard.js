import React, { useState } from 'react';
import { motion } from 'framer-motion';
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState('dashboard');

  const renderContent = () => {
    switch (activeMenu) {
      case 'dashboard':
        return (
          <motion.div
            className="dashboard-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="dashboard-cards">
              {[
                { title: '👥 Employés', value: '58 enregistrés' },
                { title: '📋 Visiteurs aujourd’hui', value: '24 visites' },
                { title: '📊 Satisfaction', value: '98%' },
                { title: '🕒 Temps d’attente', value: '4 min' },
              ].map(({ title, value }, idx) => (
                <motion.div
                  key={idx}
                  className="dashboard-card"
                  whileHover={{ scale: 1.05 }}
                  transition={{ type: 'spring', stiffness: 300 }}
                >
                  <h3>{title}</h3>
                  <p>{value}</p>
                </motion.div>
              ))}
            </div>

            <section className="chart-section">
              <h3>Visites de la semaine</h3>
              <div className="chart-bars">
                {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((day, i) => {
                  const height = 30 + i * 15;
                  return (
                    <motion.div
                      key={day}
                      className="bar-wrapper"
                      initial={{ height: 0 }}
                      animate={{ height }}
                      transition={{ delay: i * 0.1, duration: 0.5 }}
                    >
                      <div className="bar" style={{ height: `${height}px` }} />
                      <span>{day}</span>
                    </motion.div>
                  );
                })}
              </div>
            </section>

            <section className="recent-visits">
              <h3>Dernières visites</h3>
              <ul>
                <li><span>Ali Benali</span><span>09/07/2025</span><span>→ Mme Yassine</span></li>
                <li><span>Fatima Zahra</span><span>09/07/2025</span><span>→ M. Karim</span></li>
                <li><span>Mohamed B.</span><span>08/07/2025</span><span>→ Mme Souad</span></li>
                <li><span>Youssef A.</span><span>08/07/2025</span><span>→ M. Reda</span></li>
                <li><span>Salma D.</span><span>07/07/2025</span><span>→ M. Hicham</span></li>
              </ul>
            </section>
          </motion.div>
        );

      case 'employees':
        return <h2 className="section-title">Gestion des employés</h2>;

      case 'history':
        return <h2 className="section-title">Historique des visites</h2>;

      case 'users':
        return <h2 className="section-title">Gestion des comptes utilisateurs</h2>;

      default:
        return null;
    }
  };

  return (
    <div>
      <motion.h1
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="page-title"
      >
        Tableau de bord administrateur
      </motion.h1>
      {renderContent()}
    </div>
  );
}
