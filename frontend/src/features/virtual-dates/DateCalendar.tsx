import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  Card,
  CardContent,
  CardActions,
  Grid,
  Chip,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Stack,
  Alert,
  Fab,
} from '@mui/material';
import {
  Add,
  CalendarMonth,
  Schedule,
  Cancel,
  PlayArrow,
  Edit,
  Delete,
  Favorite,
  Timer,
  LocationOn,
  MusicNote,
} from '@mui/icons-material';
import { format, isPast, isToday, isTomorrow, differenceInHours } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import {
  fetchScheduledDates,
  startDate,
  cancelDate,
} from '../../store/slices/virtualDatesSlice';
import { dateActivities, getActivityIcon } from './dateActivities';
import { VirtualDate } from './types';
import DateScheduler from './DateScheduler';

interface DateCalendarProps {
  companionId: string;
}

const DateCalendar: React.FC<DateCalendarProps> = ({ companionId }) => {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { scheduledDates, loading, error } = useAppSelector((state) => state.virtualDates);
  
  const [showScheduler, setShowScheduler] = useState(false);
  const [selectedDate, setSelectedDate] = useState<VirtualDate | null>(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  useEffect(() => {
    dispatch(fetchScheduledDates(companionId));
  }, [dispatch, companionId]);

  const handleStartDate = async (date: VirtualDate) => {
    try {
      await dispatch(startDate(date.id)).unwrap();
      navigate('/date-experience');
    } catch (err) {
      console.error('Failed to start date:', err);
    }
  };

  const handleCancelDate = async () => {
    if (!selectedDate) return;
    
    try {
      await dispatch(cancelDate(selectedDate.id)).unwrap();
      setShowCancelDialog(false);
      setSelectedDate(null);
    } catch (err) {
      console.error('Failed to cancel date:', err);
    }
  };

  const getDateStatus = (date: VirtualDate) => {
    const scheduledTime = new Date(date.scheduledAt);
    
    if (date.status === 'completed') return 'Completed';
    if (date.status === 'cancelled') return 'Cancelled';
    if (isPast(scheduledTime)) return 'Missed';
    if (isToday(scheduledTime)) return 'Today';
    if (isTomorrow(scheduledTime)) return 'Tomorrow';
    
    const hoursUntil = differenceInHours(scheduledTime, new Date());
    if (hoursUntil < 24) return `In ${hoursUntil} hours`;
    
    return 'Upcoming';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Today':
      case 'In progress':
        return 'success';
      case 'Tomorrow':
      case 'Upcoming':
        return 'primary';
      case 'Completed':
        return 'default';
      case 'Missed':
      case 'Cancelled':
        return 'error';
      default:
        return 'default';
    }
  };

  const canStartDate = (date: VirtualDate) => {
    const scheduledTime = new Date(date.scheduledAt);
    const now = new Date();
    const hoursBefore = 1; // Can start 1 hour before scheduled time
    const hoursAfter = 2; // Can start up to 2 hours after scheduled time
    
    const earliestStart = new Date(scheduledTime.getTime() - hoursBefore * 60 * 60 * 1000);
    const latestStart = new Date(scheduledTime.getTime() + hoursAfter * 60 * 60 * 1000);
    
    return now >= earliestStart && now <= latestStart && date.status === 'scheduled';
  };

  const sortedDates = [...scheduledDates].sort((a, b) => 
    new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
  );

  const upcomingDates = sortedDates.filter(d => d.status === 'scheduled' && !isPast(new Date(d.scheduledAt)));
  const pastDates = sortedDates.filter(d => d.status !== 'scheduled' || isPast(new Date(d.scheduledAt)));

  return (
    <Box sx={{ p: 3 }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Virtual Dates
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Schedule and manage your romantic virtual dates
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setShowScheduler(true)}
          size="large"
        >
          Schedule New Date
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Upcoming Dates */}
      {upcomingDates.length > 0 && (
        <Box mb={4}>
          <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <CalendarMonth color="primary" />
            Upcoming Dates
          </Typography>
          <Grid container spacing={3}>
            {upcomingDates.map((date) => {
              const activity = dateActivities[date.activity.type];
              const ActivityIcon = getActivityIcon(date.activity.type);
              const status = getDateStatus(date);
              const canStart = canStartDate(date);
              
              return (
                <Grid item xs={12} sm={6} md={4} key={date.id}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'transform 0.2s, box-shadow 0.2s',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        boxShadow: 4,
                      },
                    }}
                  >
                    <CardContent sx={{ flex: 1 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <ActivityIcon color="primary" />
                          <Typography variant="h6" fontWeight="bold">
                            {activity.title}
                          </Typography>
                        </Box>
                        <Chip
                          label={status}
                          size="small"
                          color={getStatusColor(status) as any}
                        />
                      </Box>
                      
                      <Stack spacing={1} sx={{ mb: 2 }}>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Schedule fontSize="small" color="action" />
                          <Typography variant="body2">
                            {format(new Date(date.scheduledAt), 'EEEE, MMM d')}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <Timer fontSize="small" color="action" />
                          <Typography variant="body2">
                            {format(new Date(date.scheduledAt), 'h:mm a')} • {activity.suggestedDuration} min
                          </Typography>
                        </Box>
                        {date.activity.settings?.music && (
                          <Box display="flex" alignItems="center" gap={1}>
                            <MusicNote fontSize="small" color="action" />
                            <Typography variant="body2">
                              {date.activity.settings.music.genre}
                            </Typography>
                          </Box>
                        )}
                      </Stack>
                      
                      <Typography variant="body2" color="text.secondary">
                        {activity.description}
                      </Typography>
                      
                      <Box display="flex" gap={0.5} flexWrap="wrap" mt={2}>
                        {activity.moodTags.map((tag) => (
                          <Chip key={tag} label={tag} size="small" variant="outlined" />
                        ))}
                      </Box>
                    </CardContent>
                    
                    <CardActions sx={{ justifyContent: 'space-between', px: 2, pb: 2 }}>
                      {canStart ? (
                        <Button
                          variant="contained"
                          color="primary"
                          startIcon={<PlayArrow />}
                          onClick={() => handleStartDate(date)}
                          fullWidth
                        >
                          Start Date
                        </Button>
                      ) : (
                        <Button
                          variant="outlined"
                          startIcon={<Edit />}
                          onClick={() => {
                            // TODO: Implement edit functionality
                          }}
                        >
                          Edit
                        </Button>
                      )}
                      <IconButton
                        color="error"
                        onClick={() => {
                          setSelectedDate(date);
                          setShowCancelDialog(true);
                        }}
                      >
                        <Cancel />
                      </IconButton>
                    </CardActions>
                  </Card>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {/* Past Dates */}
      {pastDates.length > 0 && (
        <Box>
          <Typography variant="h5" fontWeight="bold" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Favorite color="action" />
            Past Dates
          </Typography>
          <Grid container spacing={2}>
            {pastDates.map((date) => {
              const activity = dateActivities[date.activity.type];
              const ActivityIcon = getActivityIcon(date.activity.type);
              
              return (
                <Grid item xs={12} sm={6} key={date.id}>
                  <Paper
                    sx={{
                      p: 2,
                      opacity: 0.8,
                      transition: 'opacity 0.2s',
                      '&:hover': {
                        opacity: 1,
                      },
                    }}
                  >
                    <Box display="flex" justifyContent="space-between" alignItems="center">
                      <Box display="flex" alignItems="center" gap={2}>
                        <ActivityIcon color="action" />
                        <Box>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {activity.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {format(new Date(date.scheduledAt), 'MMM d, yyyy')}
                          </Typography>
                        </Box>
                      </Box>
                      {date.memory && (
                        <Box display="flex" alignItems="center" gap={1}>
                          <Rating value={date.memory.rating} readOnly size="small" />
                          <Tooltip title="View Memory">
                            <IconButton size="small">
                              <Favorite fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Box>
                      )}
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        </Box>
      )}

      {/* Empty State */}
      {scheduledDates.length === 0 && !loading && (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <CalendarMonth sx={{ fontSize: 64, color: 'action.disabled', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No dates scheduled yet
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Plan your first virtual date and create special memories together
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setShowScheduler(true)}
          >
            Schedule Your First Date
          </Button>
        </Paper>
      )}

      {/* Date Scheduler Dialog */}
      <DateScheduler
        open={showScheduler}
        onClose={() => setShowScheduler(false)}
        companionId={companionId}
      />

      {/* Cancel Confirmation Dialog */}
      <Dialog open={showCancelDialog} onClose={() => setShowCancelDialog(false)}>
        <DialogTitle>Cancel Date?</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to cancel this date? Your companion might be disappointed.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setShowCancelDialog(false)}>Keep Date</Button>
          <Button onClick={handleCancelDate} color="error" variant="contained">
            Cancel Date
          </Button>
        </DialogActions>
      </Dialog>

      {/* Floating Action Button for mobile */}
      <Fab
        color="primary"
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          display: { xs: 'flex', md: 'none' },
        }}
        onClick={() => setShowScheduler(true)}
      >
        <Add />
      </Fab>
    </Box>
  );
};

export default DateCalendar;