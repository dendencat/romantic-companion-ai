import React from 'react';
import { Box, Container } from '@mui/material';
import { useParams } from 'react-router-dom';
import DateCalendar from '../../features/virtual-dates/DateCalendar';
import { useAppSelector } from '../../store';

const VirtualDatesPage: React.FC = () => {
  const { companionId } = useParams<{ companionId: string }>();
  const { user } = useAppSelector((state) => state.auth);

  // Use companionId from params or default to user's primary companion
  const activeCompanionId = companionId || user?.primaryCompanionId || '';

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        pt: 3,
      }}
    >
      <Container maxWidth="lg">
        <DateCalendar companionId={activeCompanionId} />
      </Container>
    </Box>
  );
};

export default VirtualDatesPage;