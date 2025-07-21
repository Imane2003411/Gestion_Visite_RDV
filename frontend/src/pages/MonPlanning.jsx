import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosConfig'; // Assurez-vous que le chemin est correct
import {
    Container, Typography, Box, Grid, Card, Accordion,
    AccordionSummary, AccordionDetails, Chip, Divider, Alert, CircularProgress
} from '@mui/material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

// Icônes
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import TodayIcon from '@mui/icons-material/Today';
import EventNoteIcon from '@mui/icons-material/EventNote';
import PersonIcon from '@mui/icons-material/Person';
import SubjectIcon from '@mui/icons-material/Subject';

dayjs.locale('fr');

// Configuration pour l'affichage des statuts
const statusConfig = {
    EN_ATTENTE: { label: 'En attente', color: 'warning' },
    VALIDE: { label: 'Validé', color: 'success' },
    REFUSE: { label: 'Refusé', color: 'error' },
    REPORTE: { label: 'Reporté', color: 'info' },
    TERMINE: { label: 'Terminé', color: 'default' },
};

const MonPlanning = () => {
    const [planningData, setPlanningData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchPlanning = async () => {
            try {
                const response = await axiosInstance.get('/employee/planning/me');
                setPlanningData(response.data);
            } catch (err) {
                setError('Impossible de charger votre planning. Veuillez réessayer.');
                console.error("Erreur chargement planning:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchPlanning();
    }, []); // Le tableau vide [] assure que l'appel ne se fait qu'une fois

    // Affiche un état de chargement
    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
    }

    // Affiche une erreur si l'appel API a échoué
    if (error) {
        return <Container sx={{ mt: 4 }}><Alert severity="error">{error}</Alert></Container>;
    }

    // Affiche un message si aucune donnée n'est disponible
    if (!planningData) {
        return <Container sx={{ mt: 4 }}><Alert severity="info">Aucune donnée de planning trouvée.</Alert></Container>;
    }

    // Extrait les données et trie les jours pour l'affichage
    const { rdvAujourdhui, rdvCetteSemaine, planningHebdomadaire } = planningData;
    const sortedDays = Object.keys(planningHebdomadaire).sort((a, b) =>
        dayjs(a, 'dddd D MMMM YYYY', 'fr').diff(dayjs(b, 'dddd D MMMM YYYY', 'fr'))
    );
    const todayFormatted = dayjs().format('dddd D MMMM YYYY');

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Mon Planning
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
                Voici un aperçu de vos rendez-vous pour la semaine à venir.
            </Typography>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={6}>
                    <Card sx={{ p: 2, display: 'flex', alignItems: 'center', backgroundColor: 'primary.lightest' }}>
                        <TodayIcon sx={{ fontSize: 40, mr: 2, color: 'primary.dark' }} />
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>{rdvAujourdhui}</Typography>
                            <Typography>Rendez-vous aujourd'hui</Typography>
                        </Box>
                    </Card>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Card sx={{ p: 2, display: 'flex', alignItems: 'center', backgroundColor: 'success.lightest' }}>
                        <EventNoteIcon sx={{ fontSize: 40, mr: 2, color: 'success.dark' }} />
                        <Box>
                            <Typography variant="h5" sx={{ fontWeight: 'bold' }}>{rdvCetteSemaine}</Typography>
                            <Typography>Total RDV cette semaine</Typography>
                        </Box>
                    </Card>
                </Grid>
            </Grid>

            <Typography variant="h5" component="h2" sx={{ mb: 2, fontWeight: 'bold' }}>
                Agenda de la semaine
            </Typography>

            {sortedDays.length > 0 ? (
                sortedDays.map((date) => {
                    const appointments = planningHebdomadaire[date];
                    return (
                        <Accordion key={date} defaultExpanded={date === todayFormatted}>
                            <AccordionSummary
                                expandIcon={<ExpandMoreIcon />}
                                aria-controls={`panel-${date}-content`}
                                id={`panel-${date}-header`}
                                sx={{ backgroundColor: '#f5f5f5' }}
                            >
                                <Typography sx={{ width: '50%', flexShrink: 0, fontWeight: 500 }}>
                                    {date}
                                </Typography>
                                <Chip label={`${appointments.length} RDV`} color="primary" size="small" />
                            </AccordionSummary>
                            <AccordionDetails>
                                {appointments.map((rdv, index) => (
                                    <React.Fragment key={rdv.id}>
                                        <Grid container spacing={2} sx={{ py: 2, alignItems: 'center' }}>
                                            <Grid item xs={2} sm={1} sx={{ fontWeight: 'bold', fontSize: '1.1rem' }}>
                                                {rdv.heure}
                                            </Grid>
                                            <Grid item xs={10} sm={4} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <PersonIcon color="action" />
                                                <Typography>{rdv.visiteurNomComplet}</Typography>
                                            </Grid>
                                            <Grid item xs={10} sm={5} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                <SubjectIcon color="action" />
                                                <Typography color="text.secondary">{rdv.sujet}</Typography>
                                            </Grid>
                                            <Grid item xs={2} sm={2} sx={{ textAlign: 'right' }}>
                                                <Chip
                                                    label={statusConfig[rdv.statut]?.label || rdv.statut}
                                                    color={statusConfig[rdv.statut]?.color || 'default'}
                                                    size="small"
                                                    variant="outlined"
                                                />
                                            </Grid>
                                        </Grid>
                                        {index < appointments.length - 1 && <Divider />}
                                    </React.Fragment>
                                ))}
                            </AccordionDetails>
                        </Accordion>
                    );
                })
            ) : (
                <Alert severity="info">Vous n'avez aucun rendez-vous programmé pour les 7 prochains jours.</Alert>
            )}
        </Container>
    );
};

export default MonPlanning;