import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosConfig';
import {
    Container, Typography, Paper, FormControl, InputLabel, Select, MenuItem,
    Grid, Card, CardContent, Box, CircularProgress, Chip, Alert, Avatar
} from '@mui/material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

// Icônes
import BusinessCenterIcon from '@mui/icons-material/BusinessCenter';
import EventIcon from '@mui/icons-material/Event';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PersonIcon from '@mui/icons-material/Person';

dayjs.locale('fr');

// --- NOTRE NOUVELLE PALETTE DE COULEURS ---
const colorPalette = {
    dark: '#a33e8b',   // Violet foncé pour les titres/icônes
    main: '#c766b2',   // Couleur principale pour les accents
    light: '#e094d1',  // Plus clair pour les puces
    lightest: '#f5c6ea', // Très clair pour les fonds
    bg: '#fdf6fb'      // Couleur de fond pour la page
};
// ----------------------------------------

const ConsulterPlanning = () => {
    // ---- STATES (ÉTATS) ----
    const [services, setServices] = useState([]);
    const [selectedService, setSelectedService] = useState('');
    const [employeePlannings, setEmployeePlannings] = useState([]);
    const [loadingServices, setLoadingServices] = useState(true);
    const [loadingPlannings, setLoadingPlannings] = useState(false);
    const [error, setError] = useState('');

    // --- LOGIQUE API ---
    useEffect(() => {
        const fetchServices = async () => {
            try {
                const response = await axiosInstance.get('/services');
                setServices(response.data);
            } catch (err) {
                setError('Impossible de charger les services.');
            } finally {
                setLoadingServices(false);
            }
        };
        fetchServices();
    }, []);

    const handleServiceChange = async (event) => {
        const serviceId = event.target.value;
        setSelectedService(serviceId);
        setEmployeePlannings([]);

        if (serviceId) {
            setLoadingPlannings(true);
            setError('');
            try {
                const response = await axiosInstance.get(`/public/plannings/service/${serviceId}`);
                setEmployeePlannings(response.data);
            } catch (err) {
                setError('Impossible de charger les plannings.');
            } finally {
                setLoadingPlannings(false);
            }
        }
    };

    // --- AFFICHAGE (Render) ---
    return (
        <Box sx={{ backgroundColor: colorPalette.bg, minHeight: '100vh', py: 4 }}>
            <Container maxWidth="lg">
                <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: colorPalette.dark, textAlign: 'center' }}>
                    Plannings des Employés
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
                    Consultez les disponibilités de nos services.
                </Typography>

                <Paper elevation={3} sx={{ p: 2, mb: 5, borderRadius: '16px', display: 'flex', alignItems: 'center', gap: 2, maxWidth: '600px', mx: 'auto' }}>
                    <BusinessCenterIcon sx={{ color: colorPalette.main }} />
                    <FormControl fullWidth variant="outlined">
                        <InputLabel id="service-filter-label">Filtrer par service</InputLabel>
                        <Select
                            labelId="service-filter-label"
                            value={selectedService}
                            label="Filtrer par service"
                            onChange={handleServiceChange}
                            disabled={loadingServices}
                        >
                            {loadingServices ? (
                                <MenuItem disabled>Chargement...</MenuItem>
                            ) : (
                                services.map((service) => (
                                    <MenuItem key={service.id} value={service.id}>{service.nom}</MenuItem>
                                ))
                            )}
                        </Select>
                    </FormControl>
                </Paper>

                {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

                <Box>
                    {loadingPlannings ? (
                        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress sx={{ color: colorPalette.main }} size={50} /></Box>
                    ) : (
                        selectedService ? (
                            employeePlannings.length > 0 ? (
                                <Grid container spacing={4}>
                                    {employeePlannings.map((employee) => (
                                        <Grid item xs={12} md={6} lg={4} key={employee.id}>
                                            <Card sx={{
                                                borderRadius: '20px',
                                                height: '100%',
                                                boxShadow: '0 4px 20px rgba(0,0,0,0.1)', // Ombre douce
                                                transition: 'all 0.3s ease-in-out',
                                                '&:hover': {
                                                    transform: 'translateY(-8px)', // Effet flottant
                                                    boxShadow: '0 10px 30px rgba(0,0,0,0.15)'
                                                }
                                            }}>
                                                <CardContent sx={{ p: 3 }}>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                                                        <Avatar sx={{ bgcolor: colorPalette.dark, mr: 2 }}>
                                                            <PersonIcon />
                                                        </Avatar>
                                                        <Box>
                                                            <Typography variant="h5" component="div" sx={{ fontWeight: 'bold' }}>{employee.nom}</Typography>
                                                            <Typography color="text.secondary">{employee.serviceNom}</Typography>
                                                        </Box>
                                                    </Box>

                                                    {employee.planning.length > 0 ? employee.planning.map((day, index) => (
                                                        <Box key={index} sx={{ mb: 2 }}>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                                                                <EventIcon sx={{ color: colorPalette.main }} fontSize="small" />
                                                                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: colorPalette.dark }}>
                                                                    {day.date}
                                                                </Typography>
                                                            </Box>
                                                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, pl: '28px' }}>
                                                                {day.creneaux.map((slot) => (
                                                                    <Chip
                                                                        key={slot}
                                                                        icon={<AccessTimeIcon />}
                                                                        label={slot}
                                                                        sx={{ backgroundColor: colorPalette.lightest, color: colorPalette.dark, fontWeight: 500 }}
                                                                    />
                                                                ))}
                                                            </Box>
                                                        </Box>
                                                    )) : (
                                                        <Alert severity="info" variant="outlined" sx={{ mt: 2, borderColor: colorPalette.light, color: colorPalette.dark }}>
                                                            Aucun rendez-vous programmé pour les jours à venir.
                                                        </Alert>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        </Grid>
                                    ))}
                                </Grid>
                            ) : (
                                <Alert severity="warning" icon={<InfoOutlinedIcon />}>Aucun planning de rendez-vous trouvé pour les employés de ce service.</Alert>
                            )
                        ) : (
                            <Alert severity="info" icon={<InfoOutlinedIcon />} sx={{ maxWidth: '600px', mx: 'auto' }}>Veuillez sélectionner un service pour commencer.</Alert>
                        )
                    )}
                </Box>
            </Container>
        </Box>
    );
};

export default ConsulterPlanning;