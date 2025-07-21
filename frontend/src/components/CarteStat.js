import React from 'react';
import { Card, CardContent, Typography, Box } from '@mui/material';

const CarteStat = ({ icon, title, value, color }) => {
    return (
        <Card sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: '16px', boxShadow: 3, '&:hover': { boxShadow: 6 } }}>
            <Box
                sx={{
                    p: 2,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: `${color}.light`,
                    color: `${color}.dark`,
                    mr: 2
                }}
            >
                {React.cloneElement(icon, { sx: { fontSize: 32 } })}
            </Box>
            <Box>
                <Typography color="text.secondary" variant="body1">
                    {title}
                </Typography>
                <Typography variant="h4" component="p" sx={{ fontWeight: 'bold' }}>
                    {value}
                </Typography>
            </Box>
        </Card>
    );
};

export default CarteStat;