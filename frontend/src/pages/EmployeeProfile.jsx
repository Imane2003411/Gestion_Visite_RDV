import React, { useState } from 'react';
import {
    Container, Typography, Grid, Paper, Avatar, Box, Button, TextField,
    Divider, Snackbar, Alert, Chip
} from '@mui/material';
import { blue, green, deepOrange, purple, red, cyan } from '@mui/material/colors';
import EditIcon from '@mui/icons-material/Edit';
import SaveIcon from '@mui/icons-material/Save';
import CancelIcon from '@mui/icons-material/Cancel';
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import LockResetIcon from '@mui/icons-material/LockReset';

const mockEmployee = {
    prenom: 'Ali',
    nom: 'Alami',
    email: 'ahmed.alami@agence.ma',
    service: 'Service des autorisations de construire',
};
const MUI_COLORS = [blue[500], green[600], deepOrange[500], purple[500], red[500], cyan[700]];
const stringToColor = (str) => {
    let hash = 0;
    if (!str || str.length === 0) return MUI_COLORS[0];
    for (let i = 0; i < str.length; i += 1) {
        hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash % MUI_COLORS.length);
    return MUI_COLORS[index];
};

const EmployeeProfile = () => {
    const [isEditMode, setIsEditMode] = useState(false);
    const [profileData, setProfileData] = useState(mockEmployee);
    const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });

    const avatarColor = stringToColor(`${profileData.prenom} ${profileData.nom}`);

    const handleInputChange = (event) => {
        setProfileData({ ...profileData, [event.target.name]: event.target.value });
    };

    const handleSave = () => {
        Object.assign(mockEmployee, profileData);
        setIsEditMode(false);
        setNotification({ open: true, message: 'Profil mis à jour avec succès !', severity: 'success' });
    };

    const handleCancel = () => {
        setProfileData(mockEmployee);
        setIsEditMode(false);
    };

    const handleCloseNotification = (event, reason) => {
        if (reason === 'clickaway') {
            return;
        }
        setNotification({ ...notification, open: false });
    };

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Mon Profil
            </Typography>

            <Grid container spacing={4}>
                <Grid item xs={12} md={4}>
                    <Paper sx={{ p: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', borderRadius: '16px', boxShadow: 3 }}>
                        <Avatar sx={{ width: 120, height: 120, mb: 2, bgcolor: avatarColor, fontSize: '3rem' }}>
                            {profileData.prenom.charAt(0)}{profileData.nom.charAt(0)}
                        </Avatar>
                        <Typography variant="h5" component="p" sx={{ fontWeight: 500 }}>
                            {profileData.prenom} {profileData.nom}
                        </Typography>
                        <Typography color="text.secondary">{profileData.email}</Typography>
                        <Chip icon={<BusinessCenterIcon />} label={profileData.service} sx={{ mt: 2 }} />
                    </Paper>
                </Grid>

                <Grid item xs={12} md={8}>
                    <Paper sx={{ p: 3, borderRadius: '16px', boxShadow: 3, mb: 4 }}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                            <Typography variant="h6">Informations personnelles</Typography>
                            {!isEditMode && <Button variant="outlined" startIcon={<EditIcon />} onClick={() => setIsEditMode(true)}>Modifier</Button>}
                        </Box>
                        <Divider />
                        <Box component="form" noValidate sx={{ mt: 3 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth label="Prénom" name="prenom" value={profileData.prenom} onChange={handleInputChange} disabled={!isEditMode} variant={isEditMode ? "outlined" : "filled"} />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField fullWidth label="Nom" name="nom" value={profileData.nom} onChange={handleInputChange} disabled={!isEditMode} variant={isEditMode ? "outlined" : "filled"} />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField fullWidth label="Adresse e-mail" name="email" type="email" value={profileData.email} onChange={handleInputChange} disabled={!isEditMode} variant={isEditMode ? "outlined" : "filled"} />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField fullWidth label="Service" name="service" value={profileData.service} disabled variant="filled" />
                                </Grid>
                            </Grid>
                            {isEditMode && (
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3, gap: 2 }}>
                                    <Button variant="text" startIcon={<CancelIcon />} onClick={handleCancel}>Annuler</Button>
                                    <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSave}>Enregistrer</Button>
                                </Box>
                            )}
                        </Box>
                    </Paper>

                    <Paper sx={{ p: 3, borderRadius: '16px', boxShadow: 3 }}>
                        <Typography variant="h6" sx={{ mb: 2 }}><LockResetIcon sx={{ verticalAlign: 'middle', mr: 1 }} />Changer le mot de passe</Typography>
                        <Divider />
                        <Box component="form" noValidate sx={{ mt: 3 }}>
                            <Grid container spacing={2}>
                                <Grid item xs={12}><TextField fullWidth type="password" label="Mot de passe actuel" /></Grid>
                                <Grid item xs={12}><TextField fullWidth type="password" label="Nouveau mot de passe" /></Grid>
                                <Grid item xs={12}><TextField fullWidth type="password" label="Confirmer le nouveau mot de passe" /></Grid>
                            </Grid>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                <Button variant="contained" color="secondary">Mettre à jour</Button>
                            </Box>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>

            <Snackbar open={notification.open} autoHideDuration={6000} onClose={handleCloseNotification} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
                <Alert onClose={handleCloseNotification} severity={notification.severity} sx={{ width: '100%' }}>
                    {notification.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default EmployeeProfile;