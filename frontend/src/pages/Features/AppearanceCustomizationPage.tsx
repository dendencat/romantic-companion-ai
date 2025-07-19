import React from 'react';
import { Box } from '@mui/material';
import AppearanceBuilder from '../../features/appearance/screens/AppearanceBuilder';

const AppearanceCustomizationPage: React.FC = () => {
  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppearanceBuilder />
    </Box>
  );
};

export default AppearanceCustomizationPage;