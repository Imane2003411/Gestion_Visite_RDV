import React, { useState, useEffect, useMemo } from 'react';
import axiosInstance from '../api/axiosConfig';
import {
    Container, Typography, Grid, Paper, Avatar, Box, Button, TextField,
    Divider, Snackbar, Alert, CircularProgress, Chip
} from '@mui/material';

// Icônes
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import LockResetIcon from '@mui/icons-material/LockReset';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';

// --- Palette de couleurs harmonisée ---
const colorPalette = {
    dark: '#303f9f',   // Bleu indigo foncé
    main: '#3f51b5',   // Couleur principale
    lightest: '#7986cb',
    bg: '#f4f6f8'      // Fond de page neutre
};


// Fonction helper pour générer une couleur constante pour l'avatar
const stringToColor = (str) => {
    let hash = 0;
    if (!str || str.length === 0) return colorPalette.main;
    for (let i = 0; i < str.length; i++) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return `hsl(${hash % 360}, 50%, 60%)`;
};

const initialPasswordState = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
};

const EmployeeProfile = () => {
    // --- États ---
    const [profileData, setProfileData] = useState(null);
    const [originalProfileData, setOriginalProfileData] = useState(null);
    const [passwordData, setPasswordData] = useState(initialPasswordState);
    const [isEditMode, setIsEditMode] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

    // --- Logique API ---
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const response = await axiosInstance.get('/profil/me');
                setProfileData(response.data);
                setOriginalProfileData(response.data);
            } catch (err) {
                setError("Impossible de charger vos informations.");
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    // --- CORRECTION : Le hook useMemo est appelé avant les returns conditionnels ---
    const avatarColor = useMemo(() => {
        if (!profileData) return '#cccccc'; // Couleur de secours pendant le chargement
        return stringToColor(`${profileData.prenom} ${profileData.nom}`);
    }, [profileData]);

    // --- Handlers ---
    const handleSaveProfile = async () => {
        setError('');
        try {
            const response = await axiosInstance.put('/profil/me', profileData);
            setProfileData(response.data);
            setOriginalProfileData(response.data);
            setIsEditMode(false);
            setNotification({ open: true, message: 'Profil mis à jour avec succès !', severity: 'success' });
        } catch (err) {
            setError(err.response?.data?.message || "Erreur lors de la mise à jour.");
        }
    };

    const handleChangePassword = async () => {
        setError('');
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setError("Les nouveaux mots de passe ne correspondent pas.");
            return;
        }
        try {
            const response = await axiosInstance.post('/profil/change-password', {
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            setNotification({ open: true, message: response.data, severity: 'success' });
            setPasswordData(initialPasswordState);
        } catch (err) {
            setError(err.response?.data || "Erreur lors du changement de mot de passe.");
        }
    };

    const handleProfileInputChange = (event) => setProfileData({ ...profileData, [event.target.name]: event.target.value });
    const handlePasswordInputChange = (event) => setPasswordData({ ...passwordData, [event.target.name]: event.target.value });
    const handleCancel = () => {
        setProfileData(originalProfileData);
        setIsEditMode(false);
    };
    const handleCloseNotification = () => setNotification({ ...notification, open: false });

    // --- Rendu Conditionnel ---
    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress sx={{ color: colorPalette.main }} /></Box>;
    if (!profileData) return <Container><Alert severity="error">{error || 'Aucune donnée de profil trouvée.'}</Alert></Container>;

    return (
        <Box sx={{ backgroundColor: colorPalette.bg, minHeight: 'calc(100vh - 64px)', py: 4 }}>
            <Container maxWidth="lg">
                <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: colorPalette.dark, textAlign: 'center' }}>
                    Mon Profil
                </Typography>

                {error && <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>{error}</Alert>}

                <Grid container spacing={4} sx={{ mt: 2 }}>
                    <Grid item xs={12} md={4}>
                        <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: '20px', transition: 'all 0.3s ease-in-out', '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' } }}>
                            <Avatar sx={{ width: 120, height: 120, mb: 2, bgcolor: avatarColor, fontSize: '3rem' }}>
                                {profileData.prenom.charAt(0)}{profileData.nom.charAt(0)}
                            </Avatar>
                            <Typography variant="h5" sx={{ fontWeight: 500 }}>{profileData.prenom} {profileData.nom}</Typography>
                            <Typography color="text.secondary">{profileData.email}</Typography>
                            {profileData.service && <Chip icon={<BusinessCenterIcon />} label={profileData.service} sx={{ mt: 2, backgroundColor: colorPalette.lightest, color: colorPalette.dark }} />}
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={8}>
                        <Paper sx={{ p: 3, borderRadius: '20px', transition: 'all 0.3s ease-in-out', '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }, mb: 4 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Typography variant="h6" sx={{ fontWeight: 'bold', color: colorPalette.dark }}><AccountBoxIcon sx={{ verticalAlign: 'middle', mr: 1 }} />Informations personnelles</Typography>
                                {!isEditMode && <Button variant="outlined" sx={{ borderColor: colorPalette.main, color: colorPalette.dark }} startIcon={<EditIcon />} onClick={() => setIsEditMode(true)}>Modifier</Button>}
                            </Box>
                            <Divider />
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid item xs={12} sm={6}><TextField fullWidth label="Prénom" name="prenom" value={profileData.prenom} onChange={handleProfileInputChange} disabled={!isEditMode} variant={isEditMode ? "outlined" : "filled"} /></Grid>
                                <Grid item xs={12} sm={6}><TextField fullWidth label="Nom" name="nom" value={profileData.nom} onChange={handleProfileInputChange} disabled={!isEditMode} variant={isEditMode ? "outlined" : "filled"} /></Grid>
                                <Grid item xs={12}><TextField fullWidth label="Adresse e-mail" name="email" type="email" value={profileData.email} onChange={handleProfileInputChange} disabled={!isEditMode} variant={isEditMode ? "outlined" : "filled"} /></Grid>
                                {profileData.service && <Grid item xs={12}><TextField fullWidth label="Service" value={profileData.service} disabled variant="filled" /></Grid>}
                            </Grid>
                            {isEditMode && (
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 2 }}>
                                    <Button variant="text" startIcon={<CancelIcon />} onClick={handleCancel}>Annuler</Button>
                                    <Button variant="contained" sx={{ bgcolor: colorPalette.dark, '&:hover': { bgcolor: colorPalette.main } }} startIcon={<SaveIcon />} onClick={handleSaveProfile}>Enregistrer</Button>
                                </Box>
                            )}
                        </Paper>

                        <Paper sx={{ p: 3, borderRadius: '20px', transition: 'all 0.3s ease-in-out', '&:hover': { transform: 'translateY(-8px)', boxShadow: '0 10px 30px rgba(0,0,0,0.1)' } }}>
                            <Typography variant="h6" sx={{ mb: 2, fontWeight: 'bold', color: colorPalette.dark }}><LockResetIcon sx={{ verticalAlign: 'middle', mr: 1 }} />Changer le mot de passe</Typography>
                            <Divider />
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid item xs={12}><TextField fullWidth type="password" label="Mot de passe actuel" name="currentPassword" value={passwordData.currentPassword} onChange={handlePasswordInputChange} /></Grid>
                                <Grid item xs={12}><TextField fullWidth type="password" label="Nouveau mot de passe" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordInputChange} /></Grid>
                                <Grid item xs={12}><TextField fullWidth type="password" label="Confirmer le nouveau mot de passe" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordInputChange} /></Grid>
                            </Grid>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                <Button variant="contained" sx={{ bgcolor: colorPalette.main, '&:hover': { bgcolor: colorPalette.dark } }} onClick={handleChangePassword}>Mettre à jour</Button>
                            </Box>
                        </Paper>
                    </Grid>
                </Grid>
            </Container>
            <Snackbar open={notification.open} autoHideDuration={6000} onClose={handleCloseNotification} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={handleCloseNotification} severity={notification.severity} sx={{ width: '100%' }}>{notification.message}</Alert>
            </Snackbar>
        </Box>
    );
};

export default EmployeeProfile;