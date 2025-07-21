// src/components/Layout.js
import React from 'react';
import Sidebar from './Sidebar';
import './Layout.css';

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
