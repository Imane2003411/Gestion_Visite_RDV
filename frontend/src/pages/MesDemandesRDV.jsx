import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosConfig';
import {
    Container, Typography, Box, Card, CardContent, Grid, Chip,
    ToggleButton, ToggleButtonGroup, Divider, Alert, CircularProgress
} from '@mui/material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

// Icônes
import EventNoteIcon from '@mui/icons-material/EventNote';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import CancelIcon from '@mui/icons-material/Cancel';
import HistoryIcon from '@mui/icons-material/History';
import ForwardIcon from '@mui/icons-material/Forward';

// Objet de configuration pour le style des statuts
const statusConfig = {
    'Tous': { color: 'primary', icon: <EventNoteIcon /> },
    'EN_ATTENTE': { label: 'En attente', color: 'warning', icon: <HourglassTopIcon /> },
    'VALIDE': { label: 'Validé', color: 'success', icon: <CheckCircleIcon /> },
    'REFUSE': { label: 'Refusé', color: 'error', icon: <CancelIcon /> },
    'REPORTE': { label: 'Reporté', color: 'info', icon: <ForwardIcon /> },
    'TERMINE': { label: 'Terminé', color: 'default', icon: <HistoryIcon /> },
};

const MesDemandesRDV = () => {
    // ---- STATES (ÉTATS) ----
    const [allDemandes, setAllDemandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [filter, setFilter] = useState('Tous');

    // --- LOGIQUE API ---
    useEffect(() => {
        const fetchDemandes = async () => {
            try {
                const response = await axiosInstance.get('/rendezvous/mes-rdv');
                setAllDemandes(response.data);
            } catch (err) {
                setError('Impossible de charger vos demandes de rendez-vous.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchDemandes();
    }, []);

    // --- LOGIQUE DE FILTRAGE ---
    const handleFilterChange = (event, newFilter) => {
        if (newFilter !== null) {
            setFilter(newFilter);
        }
    };

    const filteredDemandes = filter === 'Tous'
        ? allDemandes
        : allDemandes.filter(d => d.statut === filter);

    // --- AFFICHAGE (Render) ---
    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
    }

    if (error) {
        return <Container sx={{ mt: 4 }}><Alert severity="error">{error}</Alert></Container>;
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Mes Demandes de Rendez-vous
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 3 }}>
                Suivez ici l'état d'avancement de toutes vos demandes.
            </Typography>

            <Box sx={{ mb: 4, display: 'flex', justifyContent: 'center' }}>
                <ToggleButtonGroup value={filter} exclusive onChange={handleFilterChange}>
                    {Object.entries(statusConfig).map(([key, config]) => (
                        <ToggleButton key={key} value={key} aria-label={config.label || key}>
                            {config.label || key}
                        </ToggleButton>
                    ))}
                </ToggleButtonGroup>
            </Box>

            {filteredDemandes.length > 0 ? (
                <Grid container spacing={3}>
                    {filteredDemandes.map(demande => {
                        const config = statusConfig[demande.statut] || statusConfig['Terminé'];
                        return (
                            <Grid item xs={12} md={6} key={demande.id}>
                                <Card sx={{ display: 'flex', borderRadius: '12px', boxShadow: 2, transition: '0.2s', '&:hover': { boxShadow: 5 } }}>
                                    <Box sx={{ width: '8px', backgroundColor: `${config.color}.main` }} />
                                    <CardContent sx={{ flex: 1, p: '16px !important' }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                                            <Typography variant="h6" component="p" sx={{ fontWeight: 500 }}>{demande.sujet}</Typography>
                                            <Chip icon={config.icon} label={config.label} color={config.color} size="small" />
                                        </Box>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                            {demande.serviceNom}
                                        </Typography>
                                        <Divider sx={{ my: 1.5 }} />
                                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                            {dayjs(demande.date).locale('fr').format('dddd D MMMM YYYY [à] HH:mm')}
                                        </Typography>
                                        {demande.motifRefus && <Alert severity="error" sx={{ mt: 1.5, fontSize: '0.8rem' }}>{demande.motifRefus}</Alert>}
                                        {demande.motifReport && <Alert severity="info" sx={{ mt: 1.5, fontSize: '0.8rem' }}>{demande.motifReport}</Alert>}
                                    </CardContent>
                                </Card>
                            </Grid>
                        );
                    })}
                </Grid>
            ) : (
                <Alert severity="info" icon={<InfoOutlinedIcon />} sx={{ mt: 4 }}>
                    {filter === 'Tous' ? "Vous n'avez aucune demande de rendez-vous pour le moment." : "Aucune demande ne correspond à ce filtre."}
                </Alert>
            )}
        </Container>
    );
};

export default MesDemandesRDV;