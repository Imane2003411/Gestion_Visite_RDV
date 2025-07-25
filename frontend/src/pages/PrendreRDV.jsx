import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosConfig';
import {
    Container, Box, Stepper, Step, StepLabel, Button, Typography, Paper, Grid,
    FormControl, InputLabel, Select, MenuItem, TextField, CircularProgress,
    ToggleButtonGroup, ToggleButton, Alert, InputAdornment, Divider
} from '@mui/material';
import { styled } from '@mui/material/styles';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { StaticDatePicker } from '@mui/x-date-pickers/StaticDatePicker';
import 'dayjs/locale/fr';
import dayjs from 'dayjs';

// Icônes
import NotesIcon from '@mui/icons-material/Notes';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import Check from '@mui/icons-material/Check';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';

const colorPalette = {
    dark: '#303f9f',   // Bleu indigo foncé
    main: '#3f51b5',   // Couleur principale
    light: '#7986cb',
    lightest: '#e8eaf6',
    bg: '#f4f6f8'      // Fond de page neutre
};

const CustomStepIconRoot = styled('div')(({ theme, ownerState }) => ({
    backgroundColor: theme.palette.mode === 'dark' ? theme.palette.grey[700] : '#ccc',
    zIndex: 1, color: '#fff', width: 28, height: 28, display: 'flex', borderRadius: '50%',
    justifyContent: 'center', alignItems: 'center',
    ...(ownerState.active && { backgroundColor: colorPalette.main, boxShadow: '0 4px 10px 0 rgba(0,0,0,.25)' }),
    ...(ownerState.completed && { backgroundColor: colorPalette.dark }),
}));

function CustomStepIcon(props) {
    const { active, completed, className, icon } = props;
    return (
        <CustomStepIconRoot ownerState={{ completed, active }} className={className}>
            {completed ? <Check sx={{ fontSize: '1rem' }} /> : <div>{icon}</div>}
        </CustomStepIconRoot>
    );
}

const steps = ['Informations sur le RDV', 'Choix du créneau', 'Confirmation'];

const PrendreRDV = () => {
    const [activeStep, setActiveStep] = useState(0);
    const [services, setServices] = useState([]);
    const [formData, setFormData] = useState({ serviceId: '', sujet: '', date: dayjs(), creneau: '' });
    const [selectedFile, setSelectedFile] = useState(null);
    const [availableSlots, setAvailableSlots] = useState([]);
    const [loadingServices, setLoadingServices] = useState(true);
    const [loadingSlots, setLoadingSlots] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchServices = async () => {
            try {
                const response = await axiosInstance.get('/services');
                setServices(response.data);
            } catch (err) {
                setError('Impossible de charger la liste des services. Veuillez rafraîchir la page.');
            } finally {
                setLoadingServices(false);
            }
        };
        fetchServices();
    }, []);

    const fetchAvailableSlots = async (serviceId, date) => {
        if (!serviceId || !date) return;
        setLoadingSlots(true);
        setError('');
        try {
            const response = await axiosInstance.get('/rendezvous/creneaux', { params: { serviceId, date: date.format('YYYY-MM-DD') } });
            setAvailableSlots(response.data);
        } catch (err) {
            setError('Impossible de récupérer les créneaux pour cette date.');
        } finally {
            setLoadingSlots(false);
        }
    };

    const handleSubmit = async () => {
        setError('');
        const formDataApi = new FormData();

        const rdvData = {
            serviceId: formData.serviceId,
            sujet: formData.sujet,
            date: formData.date.format('YYYY-MM-DD'),
            creneau: formData.creneau,
        };
        formDataApi.append('rdvData', new Blob([JSON.stringify(rdvData)], { type: 'application/json' }));

        if (selectedFile) {
            formDataApi.append('file', selectedFile);
        }

        try {
            // L'en-tête Content-Type n'est pas nécessaire, axios et le navigateur le gèrent
            // automatiquement pour les FormData. Le supprimer peut résoudre des problèmes.
            const response = await axiosInstance.post('/rendezvous', formDataApi);
            if (response.status === 201) {
                handleNext();
            }
        } catch (err) {
            setError(err.response?.data?.message || "Une erreur est survenue lors de l'envoi. Veuillez réessayer.");
            console.error(err); // Affichez l'erreur complète dans la console pour déboguer
        }
    };

    const handleNext = () => setActiveStep((prev) => prev + 1);
    const handleBack = () => { setError(''); setActiveStep((prev) => prev - 1); };
    const handleFormChange = (event) => {
        const { name, value } = event.target;
        setFormData(prev => ({ ...prev, [name]: value }));
        if (name === 'serviceId') {
            fetchAvailableSlots(value, formData.date);
        }
    };
    const handleDateChange = (newDate) => { setFormData(prev => ({ ...prev, date: newDate, creneau: '' })); fetchAvailableSlots(formData.serviceId, newDate); };
    const handleSlotSelect = (event, newCreneau) => { if (newCreneau !== null) setFormData(prev => ({ ...prev, creneau: newCreneau })); };
    const handleFileChange = (event) => {
        if (event.target.files && event.target.files[0]) {
            setSelectedFile(event.target.files[0]);
        }
    };
    const resetForm = () => {
        setActiveStep(0);
        setFormData({ serviceId: '', sujet: '', date: dayjs(), creneau: '' });
        setSelectedFile(null);
        setAvailableSlots([]);
    };

    const getStepContent = (step) => {
        switch (step) {
            case 0:
                return (
                    <Box sx={{ p: { xs: 1, md: 3 } }}>
                        <Typography variant="h5" gutterBottom sx={{ fontWeight: 500 }}>Dites-nous en plus sur votre demande</Typography>
                        <Grid container spacing={3} sx={{ mt: 1 }}>
                            <Grid item xs={12}><FormControl fullWidth sx={{ minWidth: 300 }} ><InputLabel>Choisir un service</InputLabel><Select name="serviceId" value={formData.serviceId} label="Choisir un service" onChange={handleFormChange} disabled={loadingServices}>{loadingServices ? <MenuItem disabled>Chargement...</MenuItem> : services.map(s => <MenuItem key={s.id} value={s.id}>{s.nom}</MenuItem>)}</Select></FormControl></Grid>
                            <Grid item xs={12}><TextField fullWidth name="sujet" label="Sujet du rendez-vous" value={formData.sujet} onChange={handleFormChange} multiline rows={4} InputProps={{ startAdornment: (<InputAdornment position="start"><NotesIcon color="action" /></InputAdornment>) }} /></Grid>
                            <Grid item xs={12}>
                                <Button component="label" variant="outlined" startIcon={<CloudUploadIcon />} fullWidth sx={{ py: 1.5 }}>
                                    Téléverser un fichier explicatif (optionnel)
                                    <input type="file" hidden onChange={handleFileChange} />
                                </Button>
                                {selectedFile && (
                                    <Typography variant="body2" sx={{ mt: 1, textAlign: 'center' }} color="text.secondary">
                                        Fichier sélectionné : {selectedFile.name}
                                    </Typography>
                                )}
                            </Grid>
                        </Grid>
                    </Box>
                );
            case 1:
                return (
                    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
                        <Grid container spacing={{ xs: 2, md: 4 }} sx={{ mt: 1 }}>
                            <Grid item xs={12} md={7}><Paper elevation={0} sx={{ border: '1px solid #eee', borderRadius: 4 }}><StaticDatePicker disablePast value={formData.date} onChange={handleDateChange} disabled={!formData.serviceId} /></Paper></Grid>
                            <Grid item xs={12} md={5}><Typography variant="h6" gutterBottom>Créneaux disponibles</Typography>{loadingSlots ? <CircularProgress sx={{ color: colorPalette.main }} /> : <ToggleButtonGroup orientation="vertical" value={formData.creneau} exclusive onChange={handleSlotSelect} sx={{ width: '100%', gap: 1 }}>{availableSlots.length > 0 ? availableSlots.map(slot => (<ToggleButton value={slot} key={slot} sx={{ borderRadius: '8px !important', border: `1px solid ${colorPalette.light} !important`, '&.Mui-selected, &.Mui-selected:hover': { backgroundColor: colorPalette.main, color: 'white' }, '&:hover': { backgroundColor: colorPalette.lightest } }}>{slot}</ToggleButton>)) : <Alert severity="info" variant="outlined" sx={{ mt: 2 }}>Aucun créneau disponible.</Alert>}</ToggleButtonGroup>}</Grid>
                        </Grid>
                    </LocalizationProvider>
                );
            case 2:
                const selectedService = services.find(s => s.id === formData.serviceId);
                return (
                    <Box sx={{ mt: 2, p: 3, backgroundColor: colorPalette.bg, borderRadius: 2 }}>
                        <Typography variant="h5" gutterBottom sx={{ fontWeight: 500 }}>Veuillez confirmer votre demande</Typography><Divider sx={{ my: 2 }} />
                        <Typography sx={{ mb: 1 }}><b>Service :</b> {selectedService?.nom || 'N/A'}</Typography>
                        <Typography sx={{ mb: 1 }}><b>Sujet :</b> {formData.sujet}</Typography>
                        <Typography sx={{ mb: 1 }}><b>Date :</b> {formData.date.format('dddd D MMMM YYYY')}</Typography>
                        <Typography sx={{ mb: 1 }}><b>Heure :</b> {formData.creneau}</Typography>
                        {selectedFile && (
                            <Typography><b>Fichier joint :</b> {selectedFile.name}</Typography>
                        )}
                    </Box>
                );
            default:
                return 'Étape inconnue';
        }
    };

    return (
        <Box sx={{ backgroundColor: colorPalette.bg, py: 4, minHeight: 'calc(100vh - 64px)' }}>
            <Container component="main" maxWidth="md">
                <Paper sx={{ p: { xs: 2, md: 4 }, borderRadius: '24px', boxShadow: '0 8px 32px rgba(0,0,0,0.08)' }}>
                    <Typography component="h1" variant="h4" align="center" sx={{ mb: 1, fontWeight: 'bold', color: colorPalette.dark }}>Prendre un rendez-vous</Typography>
                    <Typography align="center" color="text.secondary" sx={{ mb: 4 }}>Suivez ces 3 étapes simples pour planifier votre visite.</Typography>
                    <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
                        {steps.map((label, index) => (<Step key={label}><StepLabel StepIconComponent={(props) => <CustomStepIcon {...props} icon={index + 1} />}>{label}</StepLabel></Step>))}
                    </Stepper>
                    {activeStep === steps.length ? (
                        <React.Fragment>
                            <Alert severity="success" icon={<CheckCircleIcon fontSize="inherit" />} sx={{ mb: 2 }}>Votre demande a été envoyée avec succès !</Alert>
                            <Typography>Vous pouvez suivre son statut dans la section "Mes demandes de RDV".</Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}><Button variant="contained" sx={{ bgcolor: colorPalette.main, '&:hover': { bgcolor: colorPalette.dark } }} onClick={resetForm}>Prendre un autre RDV</Button></Box>
                        </React.Fragment>
                    ) : (
                        <React.Fragment>
                            {getStepContent(activeStep)}
                            {error && <Alert severity="error" sx={{ mt: 3, width: '100%' }}>{error}</Alert>}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4, alignItems: 'center' }}>
                                <Button disabled={activeStep === 0} onClick={handleBack}>Précédent</Button>
                                <Button variant="contained" onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext} sx={{ bgcolor: colorPalette.main, '&:hover': { bgcolor: colorPalette.dark } }} disabled={(activeStep === 0 && (!formData.serviceId || !formData.sujet)) || (activeStep === 1 && !formData.creneau)}>{activeStep === steps.length - 1 ? 'Confirmer le RDV' : 'Suivant'}</Button>
                            </Box>
                        </React.Fragment>
                    )}
                </Paper>
            </Container>
        </Box>
    );
};

export default PrendreRDV;