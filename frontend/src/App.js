import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Presentation from './pages/Presentation';
import Contact from './pages/Contact';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import Employees from './pages/admin/Employees';
import Layout from './components/Layout'; 
import History from './pages/admin/History';
import Users from './pages/admin/Users';



function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/presentation" element={<Presentation />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route path="/admin/dashboard" element={ <Layout> <AdminDashboard /></Layout>}/>
        <Route path="/admin/employees" element={<Layout><Employees /></Layout>}/>
        <Route path="/admin/history" element={<Layout><History /></Layout>} />
        <Route path="/admin/users" element={<Layout><Users /></Layout>} />


      </Routes>
    </BrowserRouter>
  );
}
export default App;
