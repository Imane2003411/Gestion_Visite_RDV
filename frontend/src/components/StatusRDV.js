import React from 'react';
import { Chip } from '@mui/material';

const StatusRDV = ({ statut }) => {
    const statusColors = {
        'Validé': 'success',
        'En attente': 'warning',
        'Refusé': 'error',
        'Terminé': 'default',
        'Reporté': 'info',
    };

    return (
        <Chip
            label={statut}
            color={statusColors[statut] || 'default'}
            size="small"
        />
    );
};

export default StatusRDV;