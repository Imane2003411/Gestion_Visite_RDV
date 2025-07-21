// src/pages/admin/Employees.js
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import 'jspdf-autotable';
import './Employees.css';

export default function Employees() {
  const [employees, setEmployees] = useState(() => {
    const stored = localStorage.getItem('employees');
    return stored
      ? JSON.parse(stored)
      : [
          { id: 1, nom: 'Ali Benali', email: 'ali@entreprise.com', departement: 'Informatique', telephone: '0612345678', password: 'admin123' },
          { id: 2, nom: 'Fatima Zahra', email: 'fatima@entreprise.com', departement: 'RH', telephone: '0623456789', password: 'pass456' },
          { id: 3, nom: 'Youssef A.', email: 'youssef@entreprise.com', departement: 'Logistique', telephone: '0634567890', password: 'pass789' },
        ];
  });

  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState({ id: null, nom: '', email: '', departement: '', telephone: '', password: '' });
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    localStorage.setItem('employees', JSON.stringify(employees));
  }, [employees]);

  const handleEdit = (emp) => {
    setCurrentEmployee(emp);
    setEditMode(true);
    setShowForm(true);
    setMessage({ text: '', type: '' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer cet employé ?')) {
      setEmployees(employees.filter(e => e.id !== id));
      setMessage({ text: 'Employé supprimé avec succès.', type: 'success' });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentEmployee.nom || !currentEmployee.email || !currentEmployee.departement || !currentEmployee.telephone || (!editMode && !currentEmployee.password)) {
      setMessage({ text: 'Veuillez remplir tous les champs.', type: 'error' });
      return;
    }

    if (editMode) {
      setEmployees(employees.map(emp => emp.id === currentEmployee.id ? currentEmployee : emp));
      setMessage({ text: 'Employé modifié avec succès.', type: 'success' });
    } else {
      const newId = employees.length ? Math.max(...employees.map(emp => emp.id)) + 1 : 1;
      setEmployees([...employees, { ...currentEmployee, id: newId }]);
      setMessage({ text: 'Employé ajouté avec succès.', type: 'success' });
    }
    setShowForm(false);
    setCurrentEmployee({ id: null, nom: '', email: '', departement: '', telephone: '', password: '' });
    setEditMode(false);
  };

  const handleCancel = () => {
    setShowForm(false);
    setCurrentEmployee({ id: null, nom: '', email: '', departement: '', telephone: '', password: '' });
    setEditMode(false);
    setMessage({ text: '', type: '' });
  };

  const exportCSV = () => {
    const csvRows = [
      ['ID', 'Nom', 'Email', 'Département', 'Téléphone'],
      ...employees.map(emp => [emp.id, emp.nom, emp.email, emp.departement, emp.telephone])
    ];
    const csvString = csvRows.map(e => e.join(',')).join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, 'employes.csv');
  };

 const exportPDF = () => {
  const doc = new jsPDF();
  doc.text('Liste des employés', 20, 10);
  const rows = employees.map(emp => [emp.id, emp.nom, emp.email, emp.departement, emp.telephone]);

  autoTable(doc, {
    head: [['ID', 'Nom', 'Email', 'Département', 'Téléphone']],
    body: rows,
    startY: 20,
  });

  doc.save('employes.pdf');
};


  return (
    <main className="main-content">
      <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
        Gestion des employés
      </motion.h1>

      <div className="employees-header">
        <button onClick={() => { setShowForm(true); setEditMode(false); setCurrentEmployee({ id: null, nom: '', email: '', departement: '', telephone: '', password: '' }); }}>
          ➕ Ajouter un employé
        </button>
        <button onClick={exportCSV}>📁 Export CSV</button>
        <button onClick={exportPDF}>📄 Export PDF</button>
      </div>

      {message.text && (
        <div className={`message ${message.type === 'success' ? 'success' : 'error'}`}>
          {message.text}
        </div>
      )}

      <div className="employee-table">
        <div className="employee-table-header">
          <span>ID</span>
          <span>Nom</span>
          <span>Email</span>
          <span>Département</span>
          <span>Téléphone</span>
          <span>Actions</span>
        </div>
        {employees.map(emp => (
          <motion.div className="employee-row" key={emp.id} whileHover={{ scale: 1.01 }}>
            <span>{emp.id}</span>
            <span>{emp.nom}</span>
            <span>{emp.email}</span>
            <span>{emp.departement}</span>
            <span>{emp.telephone}</span>
            <span>
              <button className="btn-edit" onClick={() => handleEdit(emp)}>✏️</button>
              <button className="btn-delete" onClick={() => handleDelete(emp.id)}>🗑️</button>
            </span>
          </motion.div>
        ))}
      </div>

      {showForm && (
        <div className="employee-form-popup">
          <form className="employee-form" onSubmit={handleSubmit}>
            <h3>{editMode ? 'Modifier un employé' : 'Ajouter un employé'}</h3>
            <input
              type="text"
              placeholder="Nom"
              value={currentEmployee.nom}
              onChange={e => setCurrentEmployee({ ...currentEmployee, nom: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={currentEmployee.email}
              onChange={e => setCurrentEmployee({ ...currentEmployee, email: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Département"
              value={currentEmployee.departement}
              onChange={e => setCurrentEmployee({ ...currentEmployee, departement: e.target.value })}
              required
            />
            <input
              type="text"
              placeholder="Téléphone"
              value={currentEmployee.telephone}
              onChange={e => setCurrentEmployee({ ...currentEmployee, telephone: e.target.value })}
              required
            />
            <input
              type="password"
              placeholder="Mot de passe"
              value={currentEmployee.password}
              onChange={e => setCurrentEmployee({ ...currentEmployee, password: e.target.value })}
              required={!editMode}
            />
            <div className="form-buttons">
              <button type="submit">{editMode ? 'Modifier' : 'Ajouter'}</button>
              <button type="button" className="btn-cancel" onClick={handleCancel}>Annuler</button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
