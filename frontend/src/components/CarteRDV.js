import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import StatusRDV from '../components/StatusRDV';

const CarteRDV = ({ rdv }) => {
    return (
        <Card sx={{ mb: 2 }}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Typography variant="h6" component="div">
                        {rdv.sujet}
                    </Typography>
                    <StatusRDV statut={rdv.statut} />
                </Box>
                <Typography sx={{ mt: 1.5 }} color="text.secondary">
                    Avec : {rdv.employee}
                </Typography>
                <Typography variant="body2">
                    Date : {format(new Date(rdv.date), "eeee dd MMMM yyyy 'à' HH:mm", { locale: fr })}
                </Typography>
                {rdv.statut === 'Refusé' && rdv.motifRefus && (
                    <Typography variant="caption" color="error" sx={{ mt: 1, display: 'block' }}>
                        Motif du refus : {rdv.motifRefus}
                    </Typography>
                )}
            </CardContent>
        </Card>
    );
};

export default CarteRDV;