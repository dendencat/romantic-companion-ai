import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  Card,
  CardContent,
  CardMedia,
  Typography,
  TextField,
  Box,
  Chip,
  Stack,
  IconButton,
  Tooltip,
  FormControl,
  RadioGroup,
  FormControlLabel,
  Radio,
  Collapse,
  Alert,
} from '@mui/material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import {
  Close,
  Schedule,
  Info,
  ExpandMore,
  ExpandLess,
  Favorite,
  MusicNote,
  Palette,
} from '@mui/icons-material';
import { format, isBefore, addHours } from 'date-fns';
import { useAppDispatch, useAppSelector } from '../../store';
import { scheduleDate } from '../../store/slices/virtualDatesSlice';
import { dateActivities, getActivityIcon } from './dateActivities';
import { DateActivityType, DateScheduleRequest } from './types';

interface DateSchedulerProps {
  open: boolean;
  onClose: () => void;
  companionId: string;
}

const DateScheduler: React.FC<DateSchedulerProps> = ({ open, onClose, companionId }) => {
  const dispatch = useAppDispatch();
  const { loading } = useAppSelector((state) => state.virtualDates);
  
  const [selectedActivity, setSelectedActivity] = useState<DateActivityType | null>(null);
  const [scheduledAt, setScheduledAt] = useState<Date | null>(addHours(new Date(), 24));
  const [notes, setNotes] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [ambiance, setAmbiance] = useState<string>('romantic');
  const [musicGenre, setMusicGenre] = useState<string>('');
  const [conversationDepth, setConversationDepth] = useState<string>('meaningful');
  const [error, setError] = useState<string>('');

  const handleSchedule = async () => {
    if (!selectedActivity || !scheduledAt) {
      setError('Please select an activity and date/time');
      return;
    }

    if (isBefore(scheduledAt, new Date())) {
      setError('Please select a future date and time');
      return;
    }

    const request: DateScheduleRequest = {
      companionId,
      scheduledAt: scheduledAt.toISOString(),
      activityType: selectedActivity,
      notes,
      settings: showAdvanced ? {
        ambiance: ambiance as any,
        music: musicGenre ? { genre: musicGenre } : undefined,
        conversation: { depth: conversationDepth as any, topics: [] },
      } : undefined,
    };

    try {
      await dispatch(scheduleDate(request)).unwrap();
      handleClose();
    } catch (err) {
      setError('Failed to schedule date. Please try again.');
    }
  };

  const handleClose = () => {
    setSelectedActivity(null);
    setNotes('');
    setError('');
    setShowAdvanced(false);
    onClose();
  };

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          background: 'linear-gradient(135deg, #fff5f5 0%, #ffe0e0 100%)',
        },
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={1}>
            <Schedule color="primary" />
            <Typography variant="h5" component="span" fontWeight="bold">
              Schedule a Virtual Date
            </Typography>
          </Box>
          <IconButton onClick={handleClose} size="small">
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ pt: 2 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>
            {error}
          </Alert>
        )}

        {/* Activity Selection */}
        <Typography variant="h6" gutterBottom sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Favorite color="primary" fontSize="small" />
          Choose Your Date Activity
        </Typography>
        
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {Object.entries(dateActivities).map(([key, activity]) => {
            const Icon = getActivityIcon(key as DateActivityType);
            const isSelected = selectedActivity === key;
            
            return (
              <Grid item xs={12} sm={6} md={4} key={key}>
                <Card
                  sx={{
                    cursor: 'pointer',
                    transition: 'all 0.3s',
                    border: isSelected ? '2px solid' : '1px solid',
                    borderColor: isSelected ? 'primary.main' : 'divider',
                    transform: isSelected ? 'scale(1.02)' : 'scale(1)',
                    '&:hover': {
                      transform: 'scale(1.02)',
                      boxShadow: 3,
                    },
                  }}
                  onClick={() => setSelectedActivity(key as DateActivityType)}
                >
                  <CardContent sx={{ p: 2 }}>
                    <Box display="flex" alignItems="center" gap={1} mb={1}>
                      <Icon color={isSelected ? 'primary' : 'action'} />
                      <Typography variant="subtitle1" fontWeight="bold">
                        {activity.title}
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                      {activity.description}
                    </Typography>
                    <Box display="flex" gap={0.5} flexWrap="wrap">
                      {activity.moodTags.map((tag) => (
                        <Chip
                          key={tag}
                          label={tag}
                          size="small"
                          variant={isSelected ? 'filled' : 'outlined'}
                          color={isSelected ? 'primary' : 'default'}
                        />
                      ))}
                    </Box>
                    <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                      Duration: ~{activity.suggestedDuration} minutes
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {/* Date and Time Selection */}
        <Typography variant="h6" gutterBottom sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
          <Schedule color="primary" fontSize="small" />
          When Would You Like to Meet?
        </Typography>
        
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <DateTimePicker
            label="Date and Time"
            value={scheduledAt}
            onChange={(newValue) => setScheduledAt(newValue)}
            minDateTime={new Date()}
            sx={{ width: '100%', mb: 3 }}
          />
        </LocalizationProvider>

        {/* Notes */}
        <TextField
          fullWidth
          multiline
          rows={2}
          label="Special Requests or Notes (Optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any special requests for your date..."
          sx={{ mb: 2 }}
        />

        {/* Advanced Settings */}
        <Box>
          <Button
            onClick={() => setShowAdvanced(!showAdvanced)}
            endIcon={showAdvanced ? <ExpandLess /> : <ExpandMore />}
            sx={{ mb: 1 }}
          >
            Advanced Settings
          </Button>
          
          <Collapse in={showAdvanced}>
            <Box sx={{ pl: 2, pr: 2, pb: 2 }}>
              <Stack spacing={3}>
                {/* Ambiance */}
                <FormControl>
                  <Typography variant="subtitle2" gutterBottom>
                    Ambiance Preference
                  </Typography>
                  <RadioGroup
                    row
                    value={ambiance}
                    onChange={(e) => setAmbiance(e.target.value)}
                  >
                    <FormControlLabel value="romantic" control={<Radio />} label="Romantic" />
                    <FormControlLabel value="playful" control={<Radio />} label="Playful" />
                    <FormControlLabel value="intimate" control={<Radio />} label="Intimate" />
                    <FormControlLabel value="adventurous" control={<Radio />} label="Adventurous" />
                  </RadioGroup>
                </FormControl>

                {/* Music */}
                <Box>
                  <Typography variant="subtitle2" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                    <MusicNote fontSize="small" />
                    Music Preference (Optional)
                  </Typography>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder="e.g., Jazz, Classical, Acoustic..."
                    value={musicGenre}
                    onChange={(e) => setMusicGenre(e.target.value)}
                  />
                </Box>

                {/* Conversation Depth */}
                <FormControl>
                  <Typography variant="subtitle2" gutterBottom>
                    Conversation Style
                  </Typography>
                  <RadioGroup
                    row
                    value={conversationDepth}
                    onChange={(e) => setConversationDepth(e.target.value)}
                  >
                    <FormControlLabel value="light" control={<Radio />} label="Light & Fun" />
                    <FormControlLabel value="meaningful" control={<Radio />} label="Meaningful" />
                    <FormControlLabel value="deep" control={<Radio />} label="Deep & Intimate" />
                  </RadioGroup>
                </FormControl>
              </Stack>
            </Box>
          </Collapse>
        </Box>

        {/* Selected Date Preview */}
        {selectedActivity && scheduledAt && (
          <Alert severity="info" icon={<Info />} sx={{ mt: 2 }}>
            <Typography variant="body2">
              Your {dateActivities[selectedActivity].title} is scheduled for{' '}
              <strong>{format(scheduledAt, 'EEEE, MMMM d at h:mm a')}</strong>
            </Typography>
          </Alert>
        )}
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={handleClose} disabled={loading}>
          Cancel
        </Button>
        <Button
          onClick={handleSchedule}
          variant="contained"
          disabled={!selectedActivity || !scheduledAt || loading}
          startIcon={<Favorite />}
        >
          Schedule Date
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DateScheduler;