import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Typography } from '@mui/material';

import { ToastContainer } from 'react-toastify'; 
import 'react-toastify/dist/ReactToastify.css';

// Imports layouts
import VisiteurLayout from './layouts/VisiteurLayout';
import EmployeeLayout from './layouts/EmployeeLayout';
import Layout from './components/Layout';

// Imports pages publiques
import Home from './pages/Home';
import Presentation from './pages/Presentation';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';

// Imports pages visiteurs
import VisiteurDashboard from './pages/VisiteurDashboard';
import TableauBord from './pages/TableauBord';
import PrendreRDV from './pages/PrendreRDV';
import ConsulterPlanning from './pages/ConsulterPlanning';
import MesDemandesRDV from './pages/MesDemandesRDV';
import GererProfil from './pages/GererProfil';

// Imports pages employés
import EmployeeDashboard from './pages/EmployeeDashboard';
import GererDemandes from './pages/GererDemandes';
import MonPlanning from './pages/MonPlanning';
import ModifierAgenda from './pages/ModifierAgenda';
import RapportRDV from './pages/RapportRDV';
import EmployeeProfile from './pages/EmployeeProfile';

// Imports pages admin
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import Employees from './pages/admin/Employees';
import History from './pages/admin/History';
import Users from './pages/admin/Users';




import { AuthProvider } from './context/AuthContext';
import RequireAuth from './components/RequireAuth';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* === Routes publiques === */}
          <Route path="/" element={<Home />} />
          <Route path="/presentation" element={<Presentation />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* === Routes admin protégées === */}
          <Route element={<RequireAuth allowedRoles={['ROLE_ADMIN']} />}>
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin/dashboard" element={<Layout><AdminDashboard /></Layout>} />
            <Route path="/admin/employees" element={<Layout><Employees /></Layout>} />
            <Route path="/admin/history" element={<Layout><History /></Layout>} />
            <Route path="/admin/users" element={<Layout><Users /></Layout>} />
          </Route>

          {/* === Routes visiteur protégées === */}
          <Route element={<RequireAuth allowedRoles={['ROLE_VISITEUR']} />}>
            <Route path="/visiteur" element={<VisiteurLayout />}>
              <Route index element={<VisiteurDashboard />} />
              <Route path="tableau-bord" element={<TableauBord />} />
              <Route path="prendre-rdv" element={<PrendreRDV />} />
              <Route path="planning" element={<ConsulterPlanning />} />
              <Route path="mes-rdv" element={<MesDemandesRDV />} />
              <Route path="profil" element={<GererProfil />} />
            </Route>
          </Route>

          {/* === Routes employé protégées === */}
          <Route element={<RequireAuth allowedRoles={['ROLE_EMPLOYE']} />}>
            <Route path="/employee" element={<EmployeeLayout />}>
              <Route index element={<EmployeeDashboard />} />
              <Route path="demandes" element={<GererDemandes />} />
              <Route path="planning" element={<MonPlanning />} />
              <Route path="agenda" element={<ModifierAgenda />} />
              <Route path="rapport" element={<RapportRDV />} />
              <Route path="profil" element={<EmployeeProfile />} />

            </Route>
          </Route>
          {/* === Route 404 === */}
          <Route path="*" element={<Typography variant="h2">404: Page non trouvée</Typography>} />
        </Routes>
      </AuthProvider>


      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </Router>
  );
}

export default App;
