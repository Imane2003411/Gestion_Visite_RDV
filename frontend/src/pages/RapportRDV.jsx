import React, { useState, useEffect, useMemo } from 'react';
import axiosInstance from '../api/axiosConfig';
import {
    Container, Typography, Box, Paper, Button, CircularProgress, Alert,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField,
    Divider, Tooltip, InputAdornment, Card, CardContent, CardActions, Grid
} from '@mui/material';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

// Icônes
import PostAddIcon from '@mui/icons-material/PostAdd';
import VisibilityIcon from '@mui/icons-material/Visibility';
import SearchIcon from '@mui/icons-material/Search';
import PersonIcon from '@mui/icons-material/Person';
import SubjectIcon from '@mui/icons-material/Subject';
import EventIcon from '@mui/icons-material/Event';

dayjs.locale('fr');

// --- Palette de couleurs  ---
const colorPalette = {
    dark: '#303f9f',   // Bleu indigo foncé
    main: '#3f51b5',   // Couleur principale
    light: '#7986cb',
    lightest: '#e8eaf6',
    bg: '#f4f6f8'      // Fond de page neutre
};

const RapportRDV = () => {
    const [rdvs, setRdvs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedRdv, setSelectedRdv] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [compteRendu, setCompteRendu] = useState('');
    const [searchTerm, setSearchTerm] = useState('');

    const fetchRdvs = async () => {
        setLoading(true);
        try {
            const response = await axiosInstance.get('/employee/rapports/a-traiter');
            setRdvs(response.data);
        } catch (err) {
            setError('Impossible de charger les rendez-vous.');
            console.error("Erreur chargement rapports:", err);
        } finally {
            setLoading(false);
        }
    };
    useEffect(() => { fetchRdvs(); }, []);

    const filteredRdvs = useMemo(() => {
        if (!searchTerm) return rdvs;
        const lowercasedFilter = searchTerm.toLowerCase();
        return rdvs.filter(rdv =>
            rdv.visiteurNomComplet.toLowerCase().includes(lowercasedFilter) ||
            rdv.sujet.toLowerCase().includes(lowercasedFilter)
        );
    }, [rdvs, searchTerm]);

    const handleOpenDialog = (rdv) => {
        setSelectedRdv(rdv);
        // remplit le champ avec le compte-rendu existant s'il y en a un
        setCompteRendu(rdv.compteRendu || '');
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setSelectedRdv(null);
        setCompteRendu('');
    };

    const handleSubmitRapport = async () => {
        if (!compteRendu.trim()) {
            alert("Le compte-rendu ne peut pas être vide.");
            return;
        }
        try {
            if (selectedRdv.compteRendu) {
                // Si un rapport existe déjà, on le MODIFIE (PUT)
                await axiosInstance.put(`/employee/rapports/${selectedRdv.id}`, { compteRendu });
            } else {
                // Sinon, on le CRÉE (POST)
                await axiosInstance.post(`/employee/rapports/${selectedRdv.id}`, { compteRendu });
            }
            handleCloseDialog();
            fetchRdvs(); // Rafraîchit la liste pour mettre à jour le statut et le bouton
        } catch (err) {
            setError("Erreur lors de l'enregistrement du rapport.");
            console.error("Erreur soumission rapport:", err);
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress sx={{ color: colorPalette.main }} /></Box>;
    if (error) return <Container sx={{ mt: 4 }}><Alert severity="error">{error}</Alert></Container>;

    return (
        <Box sx={{ backgroundColor: colorPalette.bg, minHeight: 'calc(100vh - 64px)', py: 4 }}>
            <Container maxWidth="lg">
                <Typography variant="h3" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: colorPalette.dark, textAlign: 'center' }}>
                    Historique et Comptes-Rendus
                </Typography>
                <Typography variant="h6" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
                    Consultez et rédigez les rapports de vos rendez-vous passés.
                </Typography>

                <Paper elevation={3} sx={{ p: 2, mb: 4, borderRadius: '16px', maxWidth: '700px', mx: 'auto' }}>
                    <TextField
                        fullWidth
                        variant="outlined"
                        placeholder="Rechercher par nom de visiteur ou sujet du rendez-vous..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        InputProps={{
                            startAdornment: (<InputAdornment position="start"><SearchIcon /></InputAdornment>),
                        }}
                    />
                </Paper>

                <Grid container spacing={3}>
                    {filteredRdvs.length > 0 ? filteredRdvs.map((rdv) => (
                        <Grid item xs={12} md={6} key={rdv.id}>
                            <Card sx={{
                                borderRadius: '20px', height: '100%', display: 'flex', flexDirection: 'column',
                                boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
                                transition: 'all 0.3s ease-in-out',
                                '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 10px 30px rgba(0,0,0,0.12)' }
                            }}>
                                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                                        <EventIcon sx={{ color: colorPalette.main }} />
                                        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                                            {dayjs(rdv.date).format('dddd D MMMM YYYY à HH:mm')}
                                        </Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
                                        <PersonIcon sx={{ color: 'text.secondary' }} />
                                        <Typography variant="h6">{rdv.visiteurNomComplet}</Typography>
                                    </Box>
                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
                                        <SubjectIcon sx={{ color: 'text.secondary' }} />
                                        <Typography color="text.secondary">{rdv.sujet}</Typography>
                                    </Box>

                                    {rdv.compteRendu && (
                                        <Box sx={{ mt: 2, p: 2, backgroundColor: colorPalette.lightest, borderRadius: '8px' }}>
                                            <Typography variant="body2" sx={{ fontStyle: 'italic', color: colorPalette.dark }}>
                                                "{rdv.compteRendu}"
                                            </Typography>
                                        </Box>
                                    )}
                                </CardContent>
                                <Divider />
                                <CardActions sx={{ p: 2, justifyContent: 'flex-end' }}>
                                    {rdv.compteRendu ? (
                                        <Button variant="outlined" startIcon={<VisibilityIcon />} onClick={() => handleOpenDialog(rdv)} sx={{ borderColor: colorPalette.main, color: colorPalette.dark }}>
                                            Consulter / Modifier
                                        </Button>
                                    ) : (
                                        <Button variant="contained" startIcon={<PostAddIcon />} onClick={() => handleOpenDialog(rdv)} sx={{ bgcolor: colorPalette.main, '&:hover': { bgcolor: colorPalette.dark } }}>
                                            Ajouter un rapport
                                        </Button>
                                    )}
                                </CardActions>
                            </Card>
                        </Grid>
                    )) : (
                        <Grid item xs={12}>
                            <Box sx={{ p: 2, width: '100%' }}>
                                {searchTerm ? (
                                    <Alert severity="warning">Aucun rendez-vous ne correspond à votre recherche.</Alert>
                                ) : (
                                    <Alert severity="info">Aucun rendez-vous passé n'a été trouvé.</Alert>
                                )}
                            </Box>
                        </Grid>
                    )}
                </Grid>

                <Dialog open={openDialog} onClose={handleCloseDialog} fullWidth maxWidth="sm">
                    <DialogTitle>Compte-Rendu pour le RDV du {dayjs(selectedRdv?.date).format('D MMM YYYY')}</DialogTitle>
                    <DialogContent>
                        <Typography gutterBottom>
                            <strong>Visiteur :</strong> {selectedRdv?.visiteurNomComplet}
                        </Typography>
                        <Typography gutterBottom>
                            <strong>Sujet :</strong> {selectedRdv?.sujet}
                        </Typography>
                        <TextField
                            autoFocus
                            margin="dense"
                            label="Saisissez ou modifiez votre compte-rendu..."
                            type="text"
                            fullWidth
                            multiline
                            rows={6}
                            value={compteRendu}
                            onChange={(e) => setCompteRendu(e.target.value)}
                            sx={{ mt: 2 }}
                        />
                    </DialogContent>
                    <DialogActions sx={{ p: '16px 24px' }}>
                        <Button onClick={handleCloseDialog}>Annuler</Button>
                        <Button onClick={handleSubmitRapport} variant="contained">Enregistrer</Button>
                    </DialogActions>
                </Dialog>
            </Container>
        </Box>
    );
};

export default RapportRDV;