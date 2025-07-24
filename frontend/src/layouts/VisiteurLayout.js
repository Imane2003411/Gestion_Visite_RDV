import React from 'react';
import { Box, Drawer, AppBar, Toolbar, Typography, List, ListItem, ListItemButton, ListItemIcon, ListItemText, CssBaseline } from '@mui/material';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Assurez-vous que le chemin est correct

// Icônes
import DashboardIcon from '@mui/icons-material/Dashboard';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ListAltIcon from '@mui/icons-material/ListAlt';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';

const drawerWidth = 280;

const menuItems = [
    { text: 'Tableau de bord', icon: <DashboardIcon />, path: '/visiteur/tableau-bord' },
    { text: 'Prendre un rendez-vous', icon: <AddCircleOutlineIcon />, path: '/visiteur/prendre-rdv' },
    { text: 'Consulter les plannings', icon: <CalendarMonthIcon />, path: '/visiteur/planning' },
    { text: 'Mes demandes de RDV', icon: <ListAltIcon />, path: '/visiteur/mes-rdv' },
    { text: 'Gérer mon profil', icon: <AccountCircleIcon />, path: '/visiteur/profil' },
];

const VisiteurLayout = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <Box sx={{ display: 'flex' }}>
            <CssBaseline />
            <AppBar
                position="fixed"
                sx={{ width: `calc(100% - ${drawerWidth}px)`, ml: `${drawerWidth}px`, backgroundColor: '#726DFF' }}
            >
                <Toolbar>
                    <Typography variant="h6" noWrap component="div">
                        Espace Visiteur - Agence Urbaine de Fès
                    </Typography>
                </Toolbar>
            </AppBar>

            <Drawer
                sx={{
                    width: drawerWidth,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': {
                        width: drawerWidth,
                        boxSizing: 'border-box',
                        backgroundColor: '#f4f0f8',
                        borderRight: 'none',
                    },
                }}
                variant="permanent"
                anchor="left"
            >
                <Toolbar sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                    <Typography variant="h5" sx={{ fontWeight: 'bold' }}>
                        VISIT
                        <Box component="span" sx={{ color: '#726DFF', ml: '4px' }}>
                            US
                        </Box>
                    </Typography>
                </Toolbar>

                <Box sx={{ p: 2 }}>
                    <List>
                        {menuItems.map((item) => {
                            const isActive = location.pathname === item.path;
                            return (
                                <ListItem key={item.text} disablePadding sx={{ mb: 1.5 }}>
                                    <ListItemButton
                                        component={Link}
                                        to={item.path}
                                        selected={isActive} // Pour la sémantique et l'accessibilité
                                        sx={{
                                            borderRadius: '12px',
                                            py: 1.5,
                                            transition: 'all 0.3s ease',
                                            boxShadow: isActive ? '0 4px 12px rgba(156, 39, 176, 0.4)' : '0 2px 6px rgba(0,0,0,0.08)',
                                            backgroundColor: isActive ? '#726DFF' : 'white',
                                            color: isActive ? 'white' : 'inherit',

                                            '&:hover': {
                                                transform: 'translateY(-2px)',
                                                boxShadow: '0 8px 16px rgba(156, 39, 176, 0.3)',
                                                backgroundColor: isActive ? '#726DFF' : '#f8f9fa',
                                            },
                                            // Applique le style actif directement sans attendre le hover
                                            '&.Mui-selected': {
                                                backgroundColor: '#726DFF',
                                                color: 'white',
                                                '&:hover': {
                                                    backgroundColor: '#726DFF',
                                                }
                                            }
                                        }}
                                    >
                                        <ListItemIcon sx={{
                                            color: isActive ? 'white' : '#726DFF',
                                            minWidth: '40px'
                                        }}>
                                            {item.icon}
                                        </ListItemIcon>
                                        <ListItemText primary={item.text} primaryTypographyProps={{ fontWeight: isActive ? 'bold' : 'normal' }} />
                                    </ListItemButton>
                                </ListItem>
                            );
                        })}
                    </List>
                </Box>

                <Box sx={{ flexGrow: 1 }} />

                <Box sx={{ p: 2 }}>
                    <List>
                        <ListItem disablePadding>
                            <ListItemButton
                                onClick={handleLogout}
                                sx={{
                                    borderRadius: '12px',
                                    py: 1.5,
                                    transition: 'all 0.3s ease',
                                    backgroundColor: 'white',
                                    boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
                                    color: 'error.main',
                                    '&:hover': {
                                        transform: 'translateY(-2px)',
                                        boxShadow: '0 8px 16px rgba(211, 47, 47, 0.3)',
                                        backgroundColor: '#fff0f0',
                                    },
                                }}
                            >
                                <ListItemIcon sx={{ color: '#726DFF', minWidth: '40px' }}>
                                    <LogoutIcon />
                                </ListItemIcon>
                                <ListItemText primary="Déconnexion" sx={{ color: '#726DFF' }} primaryTypographyProps={{ fontWeight: 'bold' }} />
                            </ListItemButton>
                        </ListItem>
                    </List>
                </Box>
            </Drawer>

            <Box
                component="main"
                sx={{ flexGrow: 1, bgcolor: '#f4f6f8', p: 3 }} // Fond légèrement différent pour le contenu
            >
                <Toolbar />
                <Outlet />
            </Box>
        </Box>
    );
};

export default VisiteurLayout;