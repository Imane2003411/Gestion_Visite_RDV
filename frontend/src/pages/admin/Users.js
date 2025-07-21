import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import './Users.css';

export default function Users() {
  const [users, setUsers] = useState(() => {
    const stored = localStorage.getItem('users');
    return stored
      ? JSON.parse(stored)
      : [
          { id: 1, nom: 'Admin', email: 'admin@entreprise.com', role: 'Administrateur' },
          { id: 2, nom: 'Employé 1', email: 'employe1@entreprise.com', role: 'Employé' },
          { id: 3, nom: 'Superviseur', email: 'superviseur@entreprise.com', role: 'Superviseur' },
        ];
  });

  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [currentUser, setCurrentUser] = useState({ id: null, nom: '', email: '', role: 'Employé' });
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    localStorage.setItem('users', JSON.stringify(users));
  }, [users]);

  const handleEdit = (user) => {
    setCurrentUser(user);
    setEditMode(true);
    setShowForm(true);
    setMessage({ text: '', type: '' });
  };

  const handleDelete = (id) => {
    if (window.confirm('Voulez-vous vraiment supprimer ce compte ?')) {
      setUsers(users.filter(u => u.id !== id));
      setMessage({ text: 'Compte supprimé avec succès.', type: 'success' });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentUser.nom || !currentUser.email || !currentUser.role) {
      setMessage({ text: 'Veuillez remplir tous les champs.', type: 'error' });
      return;
    }

    if (editMode) {
      setUsers(users.map(u => u.id === currentUser.id ? currentUser : u));
      setMessage({ text: 'Compte modifié avec succès.', type: 'success' });
    } else {
      const newId = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
      setUsers([...users, { ...currentUser, id: newId }]);
      setMessage({ text: 'Compte ajouté avec succès.', type: 'success' });
    }
    setShowForm(false);
    setCurrentUser({ id: null, nom: '', email: '', role: 'Employé' });
    setEditMode(false);
  };

  const handleCancel = () => {
    setShowForm(false);
    setCurrentUser({ id: null, nom: '', email: '', role: 'Employé' });
    setEditMode(false);
    setMessage({ text: '', type: '' });
  };

  return (
    <main className="main-content">
      <motion.h1
        initial={{ opacity: 0, x: -30 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="page-title"
      >
        Gestion des comptes utilisateurs
      </motion.h1>

      <div className="users-header">
        <button onClick={() => { setShowForm(true); setEditMode(false); setCurrentUser({ id: null, nom: '', email: '', role: 'Employé' }); }}>
          ➕ Ajouter un compte
        </button>
      </div>

      {message.text && (
        <div className={`message ${message.type === 'success' ? 'success' : 'error'}`}>
          {message.text}
        </div>
      )}

      <div className="users-table">
        <div className="users-table-header">
          <span>ID</span>
          <span>Nom</span>
          <span>Email</span>
          <span>Rôle</span>
          <span>Actions</span>
        </div>
        {users.map(user => (
          <motion.div
            className="user-row"
            key={user.id}
            whileHover={{ scale: 1.01 }}
          >
            <span>{user.id}</span>
            <span>{user.nom}</span>
            <span>{user.email}</span>
            <span>{user.role}</span>
            <span>
              <button className="btn-edit" onClick={() => handleEdit(user)}>✏️</button>
              <button className="btn-delete" onClick={() => handleDelete(user.id)}>🗑️</button>
            </span>
          </motion.div>
        ))}
      </div>

      {showForm && (
        <div className="user-form-popup">
          <form className="user-form" onSubmit={handleSubmit}>
            <h3>{editMode ? 'Modifier un compte' : 'Ajouter un compte'}</h3>
            <input
              type="text"
              placeholder="Nom"
              value={currentUser.nom}
              onChange={e => setCurrentUser({ ...currentUser, nom: e.target.value })}
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={currentUser.email}
              onChange={e => setCurrentUser({ ...currentUser, email: e.target.value })}
              required
            />
            <select
              value={currentUser.role}
              onChange={e => setCurrentUser({ ...currentUser, role: e.target.value })}
              required
            >
              <option value="Administrateur">Administrateur</option>
              <option value="Superviseur">Superviseur</option>
              <option value="Employé">Employé</option>
            </select>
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
