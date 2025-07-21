import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FaTachometerAlt,
  FaUsers,
  FaHistory,
  FaUserLock,
  FaSignOutAlt,
} from 'react-icons/fa';
import './Sidebar.css';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const menuItems = [
    {
      key: '/admin/dashboard',
      label: 'Dashboard',
      icon: <FaTachometerAlt />,
    },
    {
      key: '/admin/employees',
      label: 'Gestion des employés',
      icon: <FaUsers />,
    },
    {
      key: '/admin/history',
      label: 'Historique des visites',
      icon: <FaHistory />,
    },
    {
      key: '/admin/users',
      label: 'Comptes utilisateurs',
      icon: <FaUserLock />,
    },
  ];

  return (
    <aside className="sidebar">
      <div className="logo">
        VISIT <span className="logo-colored">US</span>
      </div>

      <nav className="nav-menu">
        {menuItems.map(({ key, label, icon }) => (
          <motion.div
            key={key}
            className={`menu-item ${location.pathname === key ? 'active' : ''}`}
            whileHover={{ scale: 1.03 }}
            onClick={() => navigate(key)}
          >
            <div className="icon-wrapper">{icon}</div>
            <span className="label">{label}</span>
          </motion.div>
        ))}
      </nav>

      <motion.div
         className="logout-button"
          whileHover={{ scale: 1.03 }}
         onClick={() => navigate('/')}
         >
         <div className="logout-icon-wrapper">
            <FaSignOutAlt />
         </div>
         <span className="label">Déconnexion</span>
         </motion.div>

    </aside>
  );
}
