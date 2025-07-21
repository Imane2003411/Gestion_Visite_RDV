import React, { useState, useEffect, useMemo } from 'react';
import { Box, Typography, Grid, Card, CardContent, CircularProgress, Alert } from '@mui/material';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import axiosInstance from '../api/axiosConfig';

import StatCard from '../components/CarteStat';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import CancelOutlinedIcon from '@mui/icons-material/CancelOutlined';
import ListAltIcon from '@mui/icons-material/ListAlt';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

// Traduction des statuts pour l'affichage
const statusTranslations = {
    VALIDE: "Validé",
    EN_ATTENTE: "En attente",
    REFUSE: "Refusé",
    REPORTE: "Reporté",
    TERMINE: "Terminé"
};

const TableauBord = () => {
    // --- États pour gérer les données, le chargement et les erreurs ---
    const [dashboardData, setDashboardData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // --- Appel à l'API au chargement du composant ---
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await axiosInstance.get('/dashboard/visiteur');
                setDashboardData(response.data);
            } catch (err) {
                setError('Impossible de charger les données du tableau de bord. Veuillez réessayer.');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []); // Le tableau vide signifie que cet effet ne s'exécute qu'une fois

    // --- Transformation des données pour les graphiques avec useMemo pour la performance ---
    const chartData = useMemo(() => {
        if (!dashboardData) return { barData: {}, doughnutData: {} };

        // Données pour le graphique en barres
        const barData = {
            labels: Object.keys(dashboardData.activiteMensuelle),
            datasets: [{
                label: 'Nombre de RDV par mois',
                data: Object.values(dashboardData.activiteMensuelle),
                backgroundColor: 'rgba(25, 118, 210, 0.7)',
                borderColor: 'rgba(25, 118, 210, 1)',
                borderWidth: 1,
                borderRadius: 5,
            }],
        };

        // Données pour le graphique en doughnut
        const doughnutData = {
            labels: Object.keys(dashboardData.repartitionStatuts).map(key => statusTranslations[key] || key),
            datasets: [{
                label: '# de RDV',
                data: Object.values(dashboardData.repartitionStatuts),
                backgroundColor: ['#4caf50', '#ff9800', '#f44336', '#2196f3', '#9e9e9e'], // Couleurs pour VALIDE, EN_ATTENTE, REFUSE, REPORTE, TERMINE
                hoverOffset: 4,
            }],
        };

        return { barData, doughnutData };
    }, [dashboardData]);

    // --- Gestion des différents états d'affichage ---
    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}><CircularProgress /></Box>;
    }

    if (error) {
        return <Alert severity="error" sx={{ m: 3 }}>{error}</Alert>;
    }

    if (!dashboardData) {
        return <Alert severity="info" sx={{ m: 3 }}>Aucune donnée de tableau de bord disponible.</Alert>;
    }

    // --- Rendu du composant avec les données dynamiques ---
    return (
        <Box sx={{ flexGrow: 1, p: 3, backgroundColor: '#f4f6f8' }}>
            <Typography variant="h4" sx={{ mb: 1, fontWeight: 'bold' }}>
                Tableau de bord
            </Typography>
            <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 4 }}>
                Bonjour {dashboardData.prenomVisiteur}, bienvenue sur votre espace personnalisé.
            </Typography>

            <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="RDV Validés" value={dashboardData.rdvValides} icon={<CheckCircleOutlineIcon />} color={{ light: '#e8f5e9', dark: '#388e3c' }} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="RDV en Attente" value={dashboardData.rdvEnAttente} icon={<HourglassEmptyIcon />} color={{ light: '#fffde7', dark: '#fbc02d' }} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="RDV Refusés" value={dashboardData.rdvRefuses} icon={<CancelOutlinedIcon />} color={{ light: '#ffebee', dark: '#d32f2f' }} />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard title="Total des demandes" value={dashboardData.totalDemandes} icon={<ListAltIcon />} color={{ light: '#e3f2fd', dark: '#1976d2' }} />
                </Grid>
            </Grid>

            <Grid container spacing={3} sx={{ mt: 2 }}>
                <Grid item xs={12} lg={8}>
                    <Card sx={{ borderRadius: '16px', boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" sx={{ mb: 2 }}>Activité mensuelle (6 derniers mois)</Typography>
                            <Bar data={chartData.barData} options={{ responsive: true }} />
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} lg={4}>
                    <Card sx={{ borderRadius: '16px', boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" sx={{ mb: 2, textAlign: 'center' }}>Répartition par statut</Typography>
                            <Box sx={{ display: 'flex', justifyContent: 'center', height: '280px' }}>
                                <Doughnut data={chartData.doughnutData} options={{ responsive: true, maintainAspectRatio: false }} />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Box>
    );
};

export default TableauBord;