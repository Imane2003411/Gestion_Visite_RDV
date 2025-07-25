import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios'; // <-- Ajouté
import './AdminDashboard.css';

export default function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState('dashboard');

  // -------------- États dynamiques ----------------
  const [employeeCount, setEmployeeCount] = useState(0);
  const [todayVisits, setTodayVisits] = useState(0);
  const [satisfactionRate, setSatisfactionRate] = useState(0);
  const [waitingTime, setWaitingTime] = useState(0);
  const [recentVisits, setRecentVisits] = useState([]);

  // -------------- useEffect pour charger les données --------------
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [empRes, visitRes, satRes, waitRes, recentRes] = await Promise.all([
          axios.get('http://localhost:8083/api/dashboard/employees/count'),
          axios.get('http://localhost:8083/api/dashboard/visits/today'),
          axios.get('http://localhost:8083/api/dashboard/satisfaction'),
          axios.get('http://localhost:8083/api/dashboard/waiting-time'),
          axios.get('http://localhost:8083/api/dashboard/visits/recent'),
        ]);

        setEmployeeCount(empRes.data);
        setTodayVisits(visitRes.data);
        setSatisfactionRate(satRes.data);
        setWaitingTime(waitRes.data);
        setRecentVisits(recentRes.data);
      } catch (error) {
        console.error('Erreur lors de la récupération des données du dashboard', error);
      }
    };

    fetchDashboardData();
  }, []);

  // -------------------- rendu -------------------------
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
                { title: '👥 Employés', value: `${employeeCount} enregistrés` },
                { title: '📋 Visiteurs aujourd’hui', value: `${todayVisits} visites` },
                { title: '📊 Satisfaction', value: `${satisfactionRate}%` },
                { title: '🕒 Temps d’attente', value: `${waitingTime} min` },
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
             {recentVisits.length === 0 ? (
             <p>Aucune visite récente</p>
             ) : (
             <table className="recent-visits-table">
                <thead>
                  <tr>
                   <th>Nom du visiteur</th>
                   <th>Date de visite</th>
                   <th>Personne visitée</th>
                  </tr>
                </thead>
                <tbody>
                  {recentVisits.map((visit, index) => (
                  <tr key={index}>
                   <td>{visit.visitorName}</td>
                   <td>{new Date(visit.visitDate).toLocaleString()}</td>
                   <td>{visit.visitedPerson}</td>
                  </tr>
                  ))}
                </tbody>
             </table>
                )}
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
