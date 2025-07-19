import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  Paper,
  Grid,
  Card,
  CardContent,
  IconButton,
  Chip,
  Stack,
  Button,
  Tooltip,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Avatar,
  CircularProgress,
  LinearProgress,
} from '@mui/material';
import {
  Create,
  Mail,
  Favorite,
  AutoAwesome,
  History,
  TrendingUp,
  FormatQuote,
  Category,
  EmojiEmotions,
  FavoriteBorder,
  Star,
} from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import { format } from 'date-fns';
import PoemGenerator from '../../features/creative-content/PoemGenerator';
import LoveLetterComposer from '../../features/creative-content/LoveLetterComposer';
import ComplimentGenerator from '../../features/creative-content/ComplimentGenerator';
import { useAppSelector } from '../../store';
import { Poem, LoveLetter } from '../../features/creative-content/types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`creative-tabpanel-${index}`}
      aria-labelledby={`creative-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
};

const CreativeContentPage: React.FC = () => {
  const { companionId } = useParams<{ companionId: string }>();
  const { user } = useAppSelector((state) => state.auth);
  const [currentTab, setCurrentTab] = useState(0);
  const [recentPoems, setRecentPoems] = useState<Poem[]>([]);
  const [recentLetters, setRecentLetters] = useState<LoveLetter[]>([]);
  
  // Use companionId from params or default to user's primary companion
  const activeCompanionId = companionId || user?.primaryCompanionId || '';

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setCurrentTab(newValue);
  };

  const handlePoemGenerated = (poem: Poem) => {
    setRecentPoems((prev) => [poem, ...prev].slice(0, 5));
  };

  const handleLetterGenerated = (letter: LoveLetter) => {
    setRecentLetters((prev) => [letter, ...prev].slice(0, 5));
  };

  // Mock stats for demonstration
  const stats = {
    totalPoems: 42,
    totalLetters: 18,
    totalCompliments: 156,
    favoriteStyle: 'Free Verse',
    mostEffectiveTone: 'Tender',
    weeklyActivity: [
      { day: 'Mon', count: 3 },
      { day: 'Tue', count: 5 },
      { day: 'Wed', count: 2 },
      { day: 'Thu', count: 7 },
      { day: 'Fri', count: 4 },
      { day: 'Sat', count: 8 },
      { day: 'Sun', count: 6 },
    ],
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
        pt: 3,
      }}
    >
      <Container maxWidth="lg">
        {/* Header */}
        <Box mb={4}>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Creative Content Studio
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Express your love through beautiful poems, heartfelt letters, and sweet compliments
          </Typography>
        </Box>

        {/* Stats Overview */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Total Poems
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalPoems}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'primary.light' }}>
                    <Create />
                  </Avatar>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={75}
                  sx={{ mt: 2, height: 6, borderRadius: 3 }}
                />
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Love Letters
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalLetters}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'secondary.light' }}>
                    <Mail />
                  </Avatar>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={45}
                  sx={{ mt: 2, height: 6, borderRadius: 3 }}
                  color="secondary"
                />
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      Compliments
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      {stats.totalCompliments}
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'error.light' }}>
                    <Favorite />
                  </Avatar>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={90}
                  sx={{ mt: 2, height: 6, borderRadius: 3 }}
                  color="error"
                />
              </CardContent>
            </Card>
          </Grid>
          
          <Grid item xs={12} sm={6} md={3}>
            <Card>
              <CardContent>
                <Box display="flex" alignItems="center" justifyContent="space-between">
                  <Box>
                    <Typography color="text.secondary" variant="body2">
                      This Week
                    </Typography>
                    <Typography variant="h4" fontWeight="bold">
                      35
                    </Typography>
                  </Box>
                  <Avatar sx={{ bgcolor: 'success.light' }}>
                    <TrendingUp />
                  </Avatar>
                </Box>
                <Box display="flex" gap={0.5} mt={2}>
                  {stats.weeklyActivity.map((day) => (
                    <Tooltip key={day.day} title={`${day.count} creations`}>
                      <Box
                        sx={{
                          flex: 1,
                          height: 40,
                          bgcolor: 'success.light',
                          borderRadius: 1,
                          position: 'relative',
                        }}
                      >
                        <Box
                          sx={{
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: `${(day.count / 10) * 100}%`,
                            bgcolor: 'success.main',
                            borderRadius: 1,
                          }}
                        />
                      </Box>
                    </Tooltip>
                  ))}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Main Content Area */}
        <Grid container spacing={3}>
          {/* Content Creation */}
          <Grid item xs={12} md={8}>
            <Paper sx={{ borderRadius: 2 }}>
              <Tabs
                value={currentTab}
                onChange={handleTabChange}
                variant="fullWidth"
                sx={{
                  borderBottom: 1,
                  borderColor: 'divider',
                  '& .MuiTab-root': {
                    py: 2,
                  },
                }}
              >
                <Tab
                  label="Poem Generator"
                  icon={<Create />}
                  iconPosition="start"
                />
                <Tab
                  label="Love Letters"
                  icon={<Mail />}
                  iconPosition="start"
                />
                <Tab
                  label="Compliments"
                  icon={<Favorite />}
                  iconPosition="start"
                />
              </Tabs>

              <Box sx={{ p: 3 }}>
                <TabPanel value={currentTab} index={0}>
                  <PoemGenerator
                    companionId={activeCompanionId}
                    onPoemGenerated={handlePoemGenerated}
                  />
                </TabPanel>
                <TabPanel value={currentTab} index={1}>
                  <LoveLetterComposer
                    companionId={activeCompanionId}
                    onLetterGenerated={handleLetterGenerated}
                  />
                </TabPanel>
                <TabPanel value={currentTab} index={2}>
                  <ComplimentGenerator companionId={activeCompanionId} />
                </TabPanel>
              </Box>
            </Paper>
          </Grid>

          {/* Recent Creations Sidebar */}
          <Grid item xs={12} md={4}>
            <Stack spacing={3}>
              {/* Quick Stats */}
              <Paper sx={{ p: 3, borderRadius: 2 }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Your Favorites
                </Typography>
                <Stack spacing={2}>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" gap={1}>
                      <Category fontSize="small" color="action" />
                      <Typography variant="body2">Favorite Style</Typography>
                    </Box>
                    <Chip label={stats.favoriteStyle} size="small" />
                  </Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" gap={1}>
                      <EmojiEmotions fontSize="small" color="action" />
                      <Typography variant="body2">Best Tone</Typography>
                    </Box>
                    <Chip label={stats.mostEffectiveTone} size="small" />
                  </Box>
                  <Box display="flex" justifyContent="space-between" alignItems="center">
                    <Box display="flex" alignItems="center" gap={1}>
                      <Star fontSize="small" color="action" />
                      <Typography variant="body2">Success Rate</Typography>
                    </Box>
                    <Chip label="92%" size="small" color="success" />
                  </Box>
                </Stack>
              </Paper>

              {/* Recent Poems */}
              {recentPoems.length > 0 && (
                <Paper sx={{ p: 3, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Recent Poems
                  </Typography>
                  <List disablePadding>
                    {recentPoems.map((poem) => (
                      <ListItem key={poem.id} alignItems="flex-start" sx={{ px: 0 }}>
                        <ListItemIcon>
                          <FormatQuote color="action" />
                        </ListItemIcon>
                        <ListItemText
                          primary={poem.title}
                          secondary={
                            <>
                              <Typography variant="caption" color="text.secondary">
                                {poem.style} • {poem.mood}
                              </Typography>
                              <Typography variant="body2" sx={{ mt: 0.5 }}>
                                {poem.content.split('\n')[0]}...
                              </Typography>
                            </>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              )}

              {/* Recent Letters */}
              {recentLetters.length > 0 && (
                <Paper sx={{ p: 3, borderRadius: 2 }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    Recent Letters
                  </Typography>
                  <List disablePadding>
                    {recentLetters.map((letter) => (
                      <ListItem key={letter.id} alignItems="flex-start" sx={{ px: 0 }}>
                        <ListItemIcon>
                          <Mail color="action" />
                        </ListItemIcon>
                        <ListItemText
                          primary={letter.subject}
                          secondary={
                            <>
                              <Typography variant="caption" color="text.secondary">
                                {letter.template} • {letter.tone}
                              </Typography>
                              {letter.isSent && (
                                <Chip
                                  label="Sent"
                                  size="small"
                                  color="success"
                                  sx={{ mt: 0.5 }}
                                />
                              )}
                            </>
                          }
                        />
                      </ListItem>
                    ))}
                  </List>
                </Paper>
              )}

              {/* Tips */}
              <Paper sx={{ p: 3, borderRadius: 2, bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Creative Tips
                </Typography>
                <Stack spacing={1}>
                  <Typography variant="body2">
                    • Use specific memories to make content more personal
                  </Typography>
                  <Typography variant="body2">
                    • Try different styles to find what resonates best
                  </Typography>
                  <Typography variant="body2">
                    • Save your favorites to build a collection
                  </Typography>
                  <Typography variant="body2">
                    • Send content at unexpected times for surprise impact
                  </Typography>
                </Stack>
              </Paper>
            </Stack>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

export default CreativeContentPage;