import React, { useState, useEffect } from 'react';
import axiosInstance from '../api/axiosConfig';
import {
    Box, Typography, Paper, Chip, Tooltip, IconButton,
    Dialog, DialogTitle, DialogContent, DialogActions,
    Button, TextField, Alert
} from '@mui/material';
import { DataGrid, GridToolbar } from '@mui/x-data-grid';
import { frFR } from '@mui/x-data-grid/locales';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import dayjs from 'dayjs';
import 'dayjs/locale/fr';

// Icônes
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import EditCalendarIcon from '@mui/icons-material/EditCalendar';
import HourglassTopIcon from '@mui/icons-material/HourglassTop';
import HistoryIcon from '@mui/icons-material/History';
import InfoIcon from '@mui/icons-material/Info';

const statusConfig = {
    EN_ATTENTE: { label: 'En attente', color: 'warning', icon: <HourglassTopIcon /> },
    VALIDE: { label: 'Validé', color: 'success', icon: <CheckCircleIcon /> },
    REFUSE: { label: 'Refusé', color: 'error', icon: <CancelIcon /> },
    REPORTE: { label: 'Reporté', color: 'info', icon: <EditCalendarIcon /> },
    TERMINE: { label: 'Terminé', color: 'default', icon: <HistoryIcon /> },
};

const GererDemandes = () => {
    const [demandes, setDemandes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selectedRdv, setSelectedRdv] = useState(null);
    const [openRefusDialog, setOpenRefusDialog] = useState(false);
    const [motifRefus, setMotifRefus] = useState('');
    const [openReportDialog, setOpenReportDialog] = useState(false);
    const [reportData, setReportData] = useState({ nouvelleDateHeure: null, motif: '' });

    const fetchDemandes = async () => {
        setLoading(true);
        try {
            const response = await axiosInstance.get('/employee/demandes');
            const formattedDemandes = response.data.map(demande => ({
                ...demande,
                // On convertit la chaîne ISO de l'API en objet Date JavaScript natif.
                dateHeure: new Date(demande.dateHeure),
            }));
            setDemandes(formattedDemandes);
        } catch (err) {
            setError('Impossible de charger les demandes.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDemandes();
    }, []);

    const handleAction = async (action, rdv) => {
        setSelectedRdv(rdv);
        setError('');
        if (action === 'refuser') {
            setMotifRefus('');
            setOpenRefusDialog(true);
        } else if (action === 'reporter') {
            setReportData({ nouvelleDateHeure: dayjs(rdv.dateHeure), motif: '' });
            setOpenReportDialog(true);
        } else if (action === 'valider') {
            if (window.confirm(`Êtes-vous sûr de vouloir valider le RDV de ${rdv.visiteurNomComplet} ?`)) {
                try {
                    await axiosInstance.post(`/employee/demandes/${rdv.id}/valider`);
                    fetchDemandes();
                } catch (err) {
                    setError('Erreur lors de la validation.');
                }
            }
        }
    };

    const handleConfirmRefus = async () => {
        try {
            await axiosInstance.post(`/employee/demandes/${selectedRdv.id}/refuser`, motifRefus, {
                headers: { 'Content-Type': 'text/plain' }
            });
            setOpenRefusDialog(false);
            setMotifRefus('');
            setSelectedRdv(null);
            fetchDemandes();
        } catch (err) {
            setError('Erreur lors du refus.');
        }
    };

    const handleConfirmReport = async () => {
        if (!reportData.nouvelleDateHeure || !reportData.motif) {
            setError("Veuillez choisir une nouvelle date et saisir un motif.");
            return;
        }
        try {
            await axiosInstance.post(`/employee/demandes/${selectedRdv.id}/reporter`, {
                nouvelleDateHeure: reportData.nouvelleDateHeure.toISOString(),
                motif: reportData.motif,
            });
            setOpenReportDialog(false);
            setSelectedRdv(null);
            fetchDemandes();
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors du report du rendez-vous.');
        }
    };

    const columns = [
        { field: 'id', headerName: 'ID', width: 70 },
        { field: 'visiteurNomComplet', headerName: 'Visiteur', width: 180 },
        { field: 'sujet', headerName: 'Sujet', flex: 1, minWidth: 250 },
        {
            field: 'dateHeure',
            headerName: 'Date et Heure',
            width: 200,
            type: 'dateTime',
            renderCell: (params) => {
                if (!params.value || !dayjs(params.value).isValid()) return "";
                return dayjs(params.value).locale('fr').format('ddd D MMM YYYY à HH:mm');
            }
        },
        {
            field: 'statut',
            headerName: 'Statut',
            width: 150,
            renderCell: (params) => {
                const config = statusConfig[params.value] || { label: params.value, color: 'default' };
                return <Chip icon={config.icon} label={config.label} color={config.color} size="small" />;
            },
        },
        {
            field: 'actions',
            headerName: 'Actions',
            width: 150,
            sortable: false,
            filterable: false,
            renderCell: (params) => {
                if (params.row.statut !== 'EN_ATTENTE') {
                    return <Tooltip title={params.row.motif || "Détails"}><IconButton><InfoIcon /></IconButton></Tooltip>;
                }
                return (
                    <Box>
                        <Tooltip title="Valider"><IconButton color="success" onClick={() => handleAction('valider', params.row)}><CheckCircleIcon /></IconButton></Tooltip>
                        <Tooltip title="Refuser"><IconButton color="error" onClick={() => handleAction('refuser', params.row)}><CancelIcon /></IconButton></Tooltip>
                        <Tooltip title="Reporter"><IconButton color="info" onClick={() => handleAction('reporter', params.row)}><EditCalendarIcon /></IconButton></Tooltip>
                    </Box>
                );
            },
        },
    ];

    return (
        <Paper sx={{ p: 3, height: '85vh', width: '100%', borderRadius: '16px', boxShadow: 3 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold', color: '#726DFF' }}>
                Gestion des Demandes de Rendez-vous
            </Typography>
            {error && <Alert severity="error" onClose={() => setError('')} sx={{ mb: 2 }}>{error}</Alert>}
            <Box sx={{ height: 'calc(100% - 100px)', mt: 2 }}>
                <DataGrid
                    rows={demandes}
                    columns={columns}
                    loading={loading}
                    slots={{ toolbar: GridToolbar }}
                    localeText={frFR.components.MuiDataGrid.defaultProps.localeText}
                    disableRowSelectionOnClick
                    initialState={{
                        pagination: { paginationModel: { pageSize: 10 } },
                    }}
                    pageSizeOptions={[5, 10, 25]}
                />
            </Box>

            <Dialog open={openRefusDialog} onClose={() => setOpenRefusDialog(false)} fullWidth maxWidth="sm">
                <DialogTitle>Motif du Refus</DialogTitle>
                <DialogContent>
                    <Typography gutterBottom>
                        Veuillez indiquer le motif du refus pour le RDV de <strong>{selectedRdv?.visiteurNomComplet}</strong>.
                    </Typography>
                    <TextField autoFocus margin="dense" label="Motif" type="text" fullWidth multiline rows={3} value={motifRefus} onChange={(e) => setMotifRefus(e.target.value)} />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenRefusDialog(false)}>Annuler</Button>
                    <Button onClick={handleConfirmRefus} color="error" variant="contained">Confirmer le Refus</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={openReportDialog} onClose={() => setOpenReportDialog(false)} fullWidth maxWidth="sm">
                <DialogTitle>Reporter le Rendez-vous</DialogTitle>
                <DialogContent>
                    <Typography gutterBottom>
                        Veuillez choisir une nouvelle date et heure, et indiquer un motif pour le report du RDV de <strong>{selectedRdv?.visiteurNomComplet}</strong>.
                    </Typography>

                    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="fr">
                        <DateTimePicker
                            label="Nouvelle date et heure"
                            value={reportData.nouvelleDateHeure}
                            onChange={(newValue) => setReportData(prev => ({ ...prev, nouvelleDateHeure: newValue }))}
                            disablePast
                            sx={{ width: '100%', mt: 2 }}
                        />
                    </LocalizationProvider>

                    <TextField
                        margin="dense"
                        label="Motif du report"
                        type="text"
                        fullWidth
                        multiline
                        rows={3}
                        value={reportData.motif}
                        onChange={(e) => setReportData(prev => ({ ...prev, motif: e.target.value }))}
                        sx={{ mt: 2 }}
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenReportDialog(false)}>Annuler</Button>
                    <Button onClick={handleConfirmReport} color="info" variant="contained">Confirmer le Report</Button>
                </DialogActions>
            </Dialog>
        </Paper>
    );
};

export default GererDemandes;