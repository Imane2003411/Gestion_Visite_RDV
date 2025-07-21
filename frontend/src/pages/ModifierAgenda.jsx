import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosConfig';
import {
    Container, Typography, Box, Grid, Paper, Button,
    ToggleButtonGroup, ToggleButton, CircularProgress, Switch, FormControlLabel,
    Divider, Snackbar, Alert
} from '@mui/material';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateCalendar } from '@mui/x-date-pickers/DateCalendar';
import 'dayjs/locale/fr';
import dayjs from 'dayjs';
import SaveIcon from '@mui/icons-material/Save';

dayjs.locale('fr');

const ALL_DAY_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00'];

const ModifierAgenda = () => {
    // --- États ---
    const [selectedDate, setSelectedDate] = useState(dayjs());
    const [allBlockedSlots, setAllBlockedSlots] = useState({}); // L'objet complet des indisponibilités
    const [currentDaySelection, setCurrentDaySelection] = useState([]);
    const [isDayBlocked, setIsDayBlocked] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [notification, setNotification] = useState({ open: false, message: '' });

    // --- LOGIQUE API ---
    const fetchAgenda = async () => {
        try {
            const response = await axiosInstance.get('/employee/agenda');
            setAllBlockedSlots(response.data.blockedSlots || {});
        } catch (err) {
            setError('Impossible de charger votre agenda.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAgenda();
    }, []);

    useEffect(() => {
        const dateKey = selectedDate.format('YYYY-MM-DD');
        const slotsForDate = allBlockedSlots[dateKey] || [];

        if (slotsForDate.includes('all')) {
            setIsDayBlocked(true);
            setCurrentDaySelection(ALL_DAY_SLOTS);
        } else {
            setIsDayBlocked(false);
            setCurrentDaySelection(slotsForDate);
        }
    }, [selectedDate, allBlockedSlots]);

    const handleSaveChanges = async () => {
        const dateKey = selectedDate.format('YYYY-MM-DD');
        let slotsToSave = [];
        if (isDayBlocked) {
            slotsToSave = ['all'];
        } else {
            slotsToSave = currentDaySelection;
        }

        try {
            await axiosInstance.post('/employee/agenda', {
                date: dateKey,
                slots: slotsToSave,
            });
            // Met à jour l'état local pour un retour visuel immédiat
            const newAllBlockedSlots = { ...allBlockedSlots };
            newAllBlockedSlots[dateKey] = slotsToSave;
            setAllBlockedSlots(newAllBlockedSlots);
            setNotification({ open: true, message: 'Agenda mis à jour avec succès !' });
        } catch (err) {
            setError("Erreur lors de la sauvegarde.");
        }
    };

    // --- Handlers ---
    const handleDateChange = (newDate) => setSelectedDate(newDate);
    const handleSlotToggle = (event, newSlots) => {
        if (!isDayBlocked) setCurrentDaySelection(newSlots);
    };
    const handleBlockDayToggle = (event) => {
        const isBlocked = event.target.checked;
        setIsDayBlocked(isBlocked);
        setCurrentDaySelection(isBlocked ? ALL_DAY_SLOTS : []);
    };
    const handleCloseNotification = () => setNotification({ ...notification, open: false });

    // --- Rendu ---
    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
                Modifier mon Agenda
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
                Sélectionnez un jour pour gérer vos indisponibilités.
            </Typography>
            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

            <Grid container spacing={4}>
                <Grid item xs={12} md={5}>
                    <Paper elevation={3} sx={{ borderRadius: '16px', p: 1 }}>
                        <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
                            <DateCalendar value={selectedDate} onChange={handleDateChange} disablePast />
                        </LocalizationProvider>
                    </Paper>
                </Grid>
                <Grid item xs={12} md={7}>
                    <Paper elevation={3} sx={{ borderRadius: '16px', p: 3, height: '100%' }}>
                        <Typography variant="h5" sx={{ fontWeight: 500 }}>
                            Gérer la journée du {selectedDate.format('dddd D MMMM YYYY')}
                        </Typography>
                        <Divider sx={{ my: 2 }} />
                        <FormControlLabel
                            control={<Switch checked={isDayBlocked} onChange={handleBlockDayToggle} color="error" />}
                            label="Bloquer la journée entière"
                        />
                        <Typography variant="h6" sx={{ mt: 2, mb: 1 }}>
                            Sélectionner les créneaux à bloquer :
                        </Typography>
                        <ToggleButtonGroup
                            value={currentDaySelection}
                            onChange={handleSlotToggle}
                            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
                            disabled={isDayBlocked}
                        >
                            {ALL_DAY_SLOTS.map(slot => (
                                <ToggleButton key={slot} value={slot} color="error" sx={{ flexGrow: 1 }}>
                                    {slot}
                                </ToggleButton>
                            ))}
                        </ToggleButtonGroup>
                        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
                            <Button variant="contained" startIcon={<SaveIcon />} onClick={handleSaveChanges}>
                                Enregistrer les modifications
                            </Button>
                        </Box>
                    </Paper>
                </Grid>
            </Grid>
            <Snackbar open={notification.open} autoHideDuration={4000} onClose={handleCloseNotification}>
                <Alert onClose={handleCloseNotification} severity="success" sx={{ width: '100%' }}>
                    {notification.message}
                </Alert>
            </Snackbar>
        </Container>
    );
};

export default ModifierAgenda;