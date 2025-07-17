import React from 'react';
import Sidebar from './Sidebar';
import './Layout.css'; // pour les styles du layout

export default function Layout({ children }) {
  return (
    <div className="layout-container">
      <Sidebar />
      <main className="layout-main-content">
        {children}
      </main>
    </div>
  );
}
