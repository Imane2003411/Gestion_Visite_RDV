import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './History.css';

export default function History() {
  const [visits, setVisits] = useState(() => {
    const stored = localStorage.getItem('visits');
    return stored
      ? JSON.parse(stored)
      : [
          { id: 1, visiteur: 'Ali Benali', date: '09/07/2025', interlocuteur: 'Mme Yassine' },
          { id: 2, visiteur: 'Fatima Zahra', date: '09/07/2025', interlocuteur: 'M. Karim' },
          { id: 3, visiteur: 'Mohamed B.', date: '08/07/2025', interlocuteur: 'Mme Souad' },
          { id: 4, visiteur: 'Youssef A.', date: '08/07/2025', interlocuteur: 'M. Reda' },
          { id: 5, visiteur: 'Salma D.', date: '07/07/2025', interlocuteur: 'M. Hicham' },
        ];
  });

  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    localStorage.setItem('visits', JSON.stringify(visits));
  }, [visits]);

  // Filtrer les visites selon searchTerm (sur visiteur OU date)
  const filteredVisits = visits.filter(({ visiteur, date }) => {
    const term = searchTerm.toLowerCase();
    return visiteur.toLowerCase().includes(term) || date.includes(term);
  });

  return (
    <main className="main-content">
      <motion.h1
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="page-title"
      >
        Historique des visites
      </motion.h1>

      {/* Champ de recherche */}
      <motion.input
        type="text"
        placeholder="Rechercher par visiteur ou date (ex: Ali ou 09/07)"
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        className="search-input"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      />

      <motion.div
        className="visits-table"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <div className="table-header">
          <span>Visiteur</span>
          <span>Date</span>
          <span>Interlocuteur</span>
        </div>

        {filteredVisits.length === 0 ? (
          <p className="no-visits">Aucune visite correspondant à votre recherche.</p>
        ) : (
          filteredVisits.map(({ id, visiteur, date, interlocuteur }) => (
            <motion.div
              key={id}
              className="visit-row"
              whileHover={{ scale: 1.02, backgroundColor: '#685de6' }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <span>{visiteur}</span>
              <span>{date}</span>
              <span>{interlocuteur}</span>
            </motion.div>
          ))
        )}
      </motion.div>
    </main>
  );
}
