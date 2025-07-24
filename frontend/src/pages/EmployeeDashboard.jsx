import React, { useState, useEffect, useMemo } from 'react';
import { Container, Typography, Grid, Card, CardContent, Box, CircularProgress, Alert } from '@mui/material';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import axiosInstance from '../api/axiosConfig';
import { useAuth } from '../context/AuthContext';

import NotificationsIcon from '@mui/icons-material/Notifications';
import TodayIcon from '@mui/icons-material/Today';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Title, Tooltip, Legend);

const statusConfig = {
    EN_ATTENTE: { label: 'En attente', color: '#ff9800' }, // Orange
    VALIDE: { label: 'Validé', color: '#4caf50' },   // Vert
    REFUSE: { label: 'Refusé', color: '#f44336' },   // Rouge
    REPORTE: { label: 'Reporté', color: '#2196f3' },   // Bleu
    TERMINE: { label: 'Terminé', color: '#9e9e9e' },   // Gris
};
// ----------------------------------------------------

const StatCard = ({ title, value, icon, bgColor }) => (
    <Card sx={{ display: 'flex', p: 2, borderRadius: '16px', color: 'white', backgroundColor: bgColor, boxShadow: 3 }}>
        <Box sx={{ pr: 2 }}>{React.cloneElement(icon, { sx: { fontSize: '3rem' } })}</Box>
        <Box>
            <Typography variant="h4" sx={{ fontWeight: 'bold' }}>{value}</Typography>
            <Typography>{title}</Typography>
        </Box>
    </Card>
);

const EmployeeDashboard = () => {
    const { user } = useAuth();
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axiosInstance.get('/dashboard/employee');
                setData(response.data);
            } catch (err) {
                setError("Impossible de charger les données du tableau de bord.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const chartData = useMemo(() => {
        if (!data) return { barData: { labels: [], datasets: [] }, doughnutData: { labels: [], datasets: [] } };

        const barData = {
            labels: Object.keys(data.chargeHebdomadaire || {}),
            datasets: [{
                label: 'Nombre de RDV',
                data: Object.values(data.chargeHebdomadaire || {}),
                backgroundColor: 'rgba(63, 81, 181, 0.6)',
                borderRadius: 4
            }]
        };

        const doughnutLabels = Object.keys(data.repartitionStatuts || {}).map(key => statusConfig[key]?.label || key);
        const doughnutValues = Object.values(data.repartitionStatuts || {});
        const doughnutColors = Object.keys(data.repartitionStatuts || {}).map(key => statusConfig[key]?.color || '#cccccc');

        const doughnutData = {
            labels: doughnutLabels,
            datasets: [{
                data: doughnutValues,
                backgroundColor: doughnutColors,
                borderColor: '#fff',
                borderWidth: 2,
            }]
        };

        return { barData, doughnutData };
    }, [data]);

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;
    if (error) return <Alert severity="error">{error}</Alert>;
    if (!data) return <Alert severity="info">Aucune donnée disponible.</Alert>;

    return (
        <Container maxWidth="xl">
            <Card sx={{ backgroundColor: '#e8eaf6', borderLeft: '5px solid #3f51b5', mb: 4 }}>
                <CardContent>
                    <Typography variant="h4" component="h1" gutterBottom>Bonjour, {data.nomCompletEmploye} !</Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                        Vous avez <strong>{data.rdvEnAttente}</strong> nouvelle(s) demande(s) à traiter.
                    </Typography>
                </CardContent>
            </Card>

            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} md={4}><StatCard title="Nouvelles Demandes" value={data.rdvEnAttente} icon={<NotificationsIcon />} bgColor="#ff9800" /></Grid>
                <Grid item xs={12} md={4}><StatCard title="RDV Aujourd'hui" value={data.rdvAujourdhui} icon={<TodayIcon />} bgColor="#2196f3" /></Grid>
                <Grid item xs={12} md={4}><StatCard title="RDV cette semaine" value={data.rdvCetteSemaine} icon={<EventAvailableIcon />} bgColor="#4caf50" /></Grid>
            </Grid>

            <Grid container spacing={3}>
                <Grid item xs={12} lg={8}>
                    <Card sx={{ p: 2, borderRadius: '16px', boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>Charge de travail sur 7 jours</Typography>
                            <Bar data={chartData.barData} options={{ responsive: true }} />
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} lg={4}>
                    <Card sx={{ p: 2, borderRadius: '16px', boxShadow: 3 }}>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>Répartition des statuts</Typography>
                            <Box sx={{ height: '300px', display: 'flex', justifyContent: 'center' }}>
                                <Doughnut data={chartData.doughnutData} options={{ responsive: true, maintainAspectRatio: false }} />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>
        </Container>
    );
};

export default EmployeeDashboard;