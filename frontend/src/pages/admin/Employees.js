import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { saveAs } from 'file-saver';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { FormControl, InputLabel, MenuItem, Select, Grid, TextField, Button, Box } from '@mui/material';
import axiosInstance from '../../api/axiosConfig';
import { toast } from 'react-toastify'; 
import './Employees.css';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [services, setServices] = useState([]);
  const [loadingServices, setLoadingServices] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editMode, setEditMode] = useState(false);
  
  const [currentEmployee, setCurrentEmployee] = useState({
    idUtilisateur: null,
    nom: '',
    prenom: '',
    email: '',
    service: { id: '' },
    telephone: '',
    motPasse: ''
  });

  // Récupère la liste des employés au chargement
  useEffect(() => {
    axiosInstance.get('/employees')
      .then(res => setEmployees(res.data))
      .catch(err => {
          console.error("Erreur lors de la récupération des employés:", err);
          toast.error("Impossible de charger la liste des employés.");
      });
  }, []);

  // Récupère la liste des services au chargement
  useEffect(() => {
    const fetchServices = async () => {
      try {
        const response = await axiosInstance.get('/services');
        setServices(response.data);
      } catch (err) {
        console.error(err);
        toast.error('Impossible de charger les services.');
      } finally {
        setLoadingServices(false);
      }
    };
    fetchServices();
  }, []);

  const resetForm = () => {
    setShowForm(false);
    setEditMode(false);
    setCurrentEmployee({
      idUtilisateur: null, nom: '', prenom: '', email: '',
      service: { id: '' }, telephone: '', motPasse: ''
    });
  };

  const handleEdit = (emp) => {
    setCurrentEmployee({
      idUtilisateur: emp.idUtilisateur,
      nom: emp.nom,
      prenom: emp.prenom,
      email: emp.email,
      service: { id: emp.service?.id || '' },
      telephone: emp.telephone,
      motPasse: ''
    });
    setEditMode(true);
    setShowForm(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!currentEmployee.nom || !currentEmployee.prenom || !currentEmployee.telephone || !currentEmployee.service.id) {
        toast.error('Veuillez remplir tous les champs obligatoires, y compris le service.');
        return;
    }
    
   
    const employeeData = { ...currentEmployee };

    if (!editMode) {
      // Pour l'ajout, on retire les champs que le backend doit générer lui-même.
      // Le backend est capable de gérer l'objet "service" directement.
      delete employeeData.email;
      delete employeeData.motPasse;
    } else {
        // Pour la modification, on ne change le mot de passe que s'il est fourni.
        if (!employeeData.motPasse) {
            delete employeeData.motPasse;
        }
    }

    const method = editMode ? 'put' : 'post';
    const url = editMode ? `/employees/${currentEmployee.idUtilisateur}` : `/employees`;

    axiosInstance[method](url, employeeData)
      .then(res => {
          const updatedEmployee = res.data;
          if (editMode) {
              setEmployees(employees.map(emp => (emp.idUtilisateur === updatedEmployee.idUtilisateur ? updatedEmployee : emp)));
              toast.success('Employé modifié avec succès !');
          } else {
              setEmployees([...employees, updatedEmployee]);
              toast.success('Employé ajouté avec succès !');
          }
          resetForm();
      })
      .catch(err => {
        console.error(`Erreur lors de l'opération ${method}:`, err);
        // Affiche l'erreur venant du backend si elle existe, sinon un message générique.
        toast.error(err.response?.data?.message || `Une erreur est survenue lors de l'opération.`);
      });
  };

  const handleDelete = (idUtilisateur) => {
    if (!window.confirm('Voulez-vous vraiment supprimer cet employé ?')) return;
    axiosInstance.delete(`/employees/${idUtilisateur}`)
      .then(() => {
        setEmployees(employees.filter(e => e.idUtilisateur !== idUtilisateur));
        toast.success('Employé supprimé avec succès.');
      })
      .catch(err => {
        console.error("Erreur lors de la suppression:", err);
        toast.error("Erreur lors de la suppression.");
      });
  };

  const exportCSV = () => {
    const rows = [
      ['ID', 'Nom', 'Prenom', 'Email', 'Service', 'Téléphone'],
      ...employees.map(emp => [emp.idUtilisateur, emp.nom, emp.prenom, emp.email, emp.service?.nom || '', emp.telephone])
    ];
    const csv = rows.map(r => r.join(',')).join('\n');
    saveAs(new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' }), 'employes.csv');
  };

  const exportPDF = () => {
    const doc = new jsPDF();
    doc.text('Liste des employés', 20, 10);
    const rows = employees.map(emp => [emp.idUtilisateur, emp.nom, emp.prenom, emp.email, emp.service?.nom || '', emp.telephone]);
    autoTable(doc, {
      head: [['ID', 'Nom', 'Prenom', 'Email', 'Service', 'Téléphone']],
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
        <button onClick={() => {
            setEditMode(false);
            setCurrentEmployee({
                idUtilisateur: null, nom: '', prenom: '', email: '',
                service: { id: '' }, telephone: '', motPasse: ''
            });
            setShowForm(true); 
        }}>
          ➕ Ajouter un employé
        </button>
        <button onClick={exportCSV}>📁 Export CSV</button>
        <button onClick={exportPDF}>📄 Export PDF</button>
      </div>
      
      <div className="employee-table">
        <div className="employee-table-header">
          <span>ID</span>
          <span>Nom</span>
          <span>Prénom</span>
          <span>Email</span>
          <span>Service</span>
          <span>Téléphone</span>
          <span style={{ textAlign: 'center' }}>Actions</span>
        </div>
        {employees.map(emp => (
          <motion.div key={emp.idUtilisateur} className="employee-row" whileHover={{ backgroundColor: '#f0f0f0' }}>
            <span>{emp.idUtilisateur}</span>
            <span>{emp.nom}</span>
            <span>{emp.prenom}</span>
            <span>{emp.email}</span>
            <span>{emp.service?.nom || '—'}</span>
            <span>{emp.telephone}</span>
            <span className="action-buttons">
              <button className="btn-edit" onClick={() => handleEdit(emp)}>✏️</button>
              <button className="btn-delete" onClick={() => handleDelete(emp.idUtilisateur)}>🗑️</button>
            </span>
          </motion.div>
        ))}
      </div>

      {showForm && (
        <div className="employee-form-popup">
          <form className="employee-form" onSubmit={handleSubmit}>
            <h3>{editMode ? 'Modifier un employé' : 'Ajouter un employé'}</h3>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Prénom" value={currentEmployee.prenom} onChange={e => setCurrentEmployee({ ...currentEmployee, prenom: e.target.value })} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Nom" value={currentEmployee.nom} onChange={e => setCurrentEmployee({ ...currentEmployee, nom: e.target.value })} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth label="Téléphone" value={currentEmployee.telephone} onChange={e => setCurrentEmployee({ ...currentEmployee, telephone: e.target.value })} required />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Service</InputLabel>
                  <Select
                    value={currentEmployee.service.id}
                    label="Service"
                    onChange={e => setCurrentEmployee({ ...currentEmployee, service: { id: e.target.value } })}
                    disabled={loadingServices}
                  >
                    {loadingServices ? <MenuItem disabled>Chargement...</MenuItem> : services.map(s => <MenuItem key={s.id} value={s.id}>{s.nom}</MenuItem>)}
                  </Select>
                </FormControl>
              </Grid>
              {editMode && (
                <>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Email" type="email" value={currentEmployee.email} onChange={e => setCurrentEmployee({ ...currentEmployee, email: e.target.value })} required />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField fullWidth label="Nouveau mot de passe (optionnel)" type="password" value={currentEmployee.motPasse} onChange={e => setCurrentEmployee({ ...currentEmployee, motPasse: e.target.value })} />
                  </Grid>
                </>
              )}
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
              <Button variant="outlined" onClick={resetForm} sx={{ mr: 1 }}>Annuler</Button>
              <Button variant="contained" type="submit">{editMode ? 'Modifier' : 'Ajouter'}</Button>
            </Box>
          </form>
        </div>
      )}
    </main>
  );
}