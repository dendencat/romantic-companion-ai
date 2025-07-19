import React from 'react';
import { Box } from '@mui/material';
import PersonalityDashboard from '../../features/personality/screens/PersonalityDashboard';

const PersonalityCustomizationPage: React.FC = () => {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <PersonalityDashboard />
    </Box>
  );
};

export default PersonalityCustomizationPage;