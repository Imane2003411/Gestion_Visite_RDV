import React from 'react';
import { motion } from 'framer-motion';
import './Sidebar.css';

export default function Sidebar({ activeMenu, setActiveMenu }) {
  const menuItems = [
    { key: 'dashboard', label: '📊 Dashboard' },
    { key: 'employees', label: '👥 Gestion des employés' },
    { key: 'history', label: '📋 Historique des visites' },
    { key: 'users', label: '🔐 Comptes utilisateurs' },
  ];

  return (
    <aside className="sidebar">
      <div className="logo-dashboard">
        VISIT <span className="logo-us-colored">US</span>
      </div>
      <nav>
        {menuItems.map(({ key, label }, index) => (
          <motion.div
            key={key}
            className={`menu-item ${activeMenu === key ? 'active' : ''}`}
            whileHover={{ scale: 1.07, backgroundColor: '#4539b0' }}
            onClick={() => setActiveMenu(key)}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3, delay: index * 0.1 }}
          >
            {label}
          </motion.div>
        ))}
      </nav>
    </aside>
  );
}
