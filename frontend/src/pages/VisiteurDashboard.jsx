import React from 'react';
import { Container, Typography, Box, Card, CardContent, Grid, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Importe notre hook personnalisé

// Icônes pour les cartes d'action
import AddCircleIcon from '@mui/icons-material/AddCircle';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import ListAltIcon from '@mui/icons-material/ListAlt';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';

// Composant interne pour les cartes d'action
const ActionCard = ({ title, description, icon, path, color }) => (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: '16px', boxShadow: 3, transition: '0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: 7 } }}>
        <CardContent sx={{ flexGrow: 1 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                {React.cloneElement(icon, { sx: { fontSize: 40, color: `${color}.main`, mr: 2 } })}
                <Typography variant="h6" component="h3" sx={{ fontWeight: 'bold' }}>
                    {title}
                </Typography>
            </Box>
            <Typography color="text.secondary">
                {description}
            </Typography>
        </CardContent>
        <Box sx={{ p: 2, pt: 0 }}>
            <Button component={Link} to={path} variant="contained" color={color} fullWidth>
                Commencer
            </Button>
        </Box>
    </Card>
);


const VisiteurDashboard = () => {
    const { user } = useAuth(); // Récupère les informations de l'utilisateur connecté

    // Si les infos ne sont pas encore chargées, on peut afficher un message simple
    if (!user) {
        return <Container><Typography>Chargement des informations...</Typography></Container>;
    }

    return (
        <Container maxWidth="lg" sx={{ mt: 4 }}>
            <Card sx={{ backgroundColor: '#e8eaf6', borderLeft: '5px solid #3f51b5', mb: 4 }}>
                <CardContent>
                    <Typography variant="h4" component="h1" gutterBottom>
                        Bonjour, {user.prenom} {user.nom} !
                    </Typography>
                    <Typography variant="subtitle1" color="text.secondary">
                        Bienvenue sur votre espace personnel.
                    </Typography>
                </CardContent>
            </Card>

            {/* Grille des actions possibles */}
            <Grid container spacing={4}>
                <Grid item xs={12} md={6}>
                    <ActionCard
                        title="Prendre un Rendez-vous"
                        description="Planifiez facilement une nouvelle rencontre avec l'un de nos agents pour discuter de votre dossier."
                        icon={<AddCircleIcon />}
                        path="/visiteur/prendre-rdv"
                        color="primary"
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <ActionCard
                        title="Mes Demandes de RDV"
                        description="Suivez en temps réel le statut de toutes vos demandes : en attente, validées, refusées ou terminées."
                        icon={<ListAltIcon />}
                        path="/visiteur/mes-rdv"
                        color="secondary"
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <ActionCard
                        title="Consulter les Plannings"
                        description="Visualisez les disponibilités de nos services et de nos employés pour mieux organiser votre visite."
                        icon={<CalendarMonthIcon />}
                        path="/visiteur/planning"
                        color="success"
                    />
                </Grid>
                <Grid item xs={12} md={6}>
                    <ActionCard
                        title="Gérer mon Profil"
                        description="Mettez à jour vos informations personnelles, votre adresse e-mail ou modifiez votre mot de passe."
                        icon={<AccountCircleIcon />}
                        path="/visiteur/profil"
                        color="warning"
                    />
                </Grid>
            </Grid>
        </Container>
    );
};

export default VisiteurDashboard;