import React, { useState, useCallback } from 'react';
import {
  Box,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemButton,
  Divider,
  Avatar,
  Badge,
  Menu,
  MenuItem,
  useTheme,
  useMediaQuery,
  styled,
  Tooltip,
  Chip,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Dashboard as DashboardIcon,
  Chat as ChatIcon,
  Favorite as FavoriteIcon,
  Analytics as AnalyticsIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  Notifications as NotificationsIcon,
  LogoutOutlined as LogoutIcon,
  Heart,
  DateRange as DateRangeIcon,
  Create as CreateIcon,
  VoiceChat as VoiceChatIcon,
  Photo as PhotoIcon,
  ChevronLeft as ChevronLeftIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useAppSelector, useAppDispatch } from '../../store';
import { selectUnreadCount } from '../../store/slices/notificationSlice';
import { selectSidebar, toggleSidebar, setSidebarOpen } from '../../store/slices/uiSlice';

interface MainLayoutProps {
  children: React.ReactNode;
}

const DRAWER_WIDTH = 280;

const StyledAppBar = styled(AppBar)(({ theme }) => ({
  zIndex: theme.zIndex.drawer + 1,
  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
  backdropFilter: 'blur(10px)',
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const StyledDrawer = styled(Drawer)(({ theme }) => ({
  width: DRAWER_WIDTH,
  flexShrink: 0,
  '& .MuiDrawer-paper': {
    width: DRAWER_WIDTH,
    boxSizing: 'border-box',
    background: `linear-gradient(180deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.default} 100%)`,
    borderRight: `1px solid ${theme.palette.divider}`,
  },
}));

const MainContent = styled(Box)(({ theme }) => ({
  flexGrow: 1,
  padding: theme.spacing(3),
  marginTop: 64, // AppBar height
  minHeight: 'calc(100vh - 64px)',
  backgroundColor: theme.palette.background.default,
  [theme.breakpoints.down('sm')]: {
    padding: theme.spacing(2),
  },
}));

const UserSection = styled(Box)(({ theme }) => ({
  padding: theme.spacing(3, 2),
  background: `linear-gradient(135deg, ${theme.palette.primary.light} 0%, ${theme.palette.secondary.light} 100%)`,
  borderRadius: theme.spacing(2),
  margin: theme.spacing(2),
  color: 'white',
  textAlign: 'center',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'url("data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cg fill="none" fill-rule="evenodd"%3E%3Cg fill="%23ffffff" fill-opacity="0.05"%3E%3Cpath d="M30 30c0-11.046-8.954-20-20-20s-20 8.954-20 20 8.954 20 20 20 20-8.954 20-20z"/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
  },
}));

const StyledListItem = styled(ListItem)(({ theme }) => ({
  margin: theme.spacing(0.5, 1),
  borderRadius: theme.spacing(1),
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
}));

const navigationItems = [
  { id: 'dashboard', label: 'Dashboard', icon: DashboardIcon, path: '/dashboard' },
  { id: 'chat', label: 'Chat', icon: ChatIcon, path: '/chat' },
  { id: 'features', label: 'Features', icon: FavoriteIcon, path: '/features', submenu: [
    { id: 'virtual-date', label: 'Virtual Date', icon: DateRangeIcon, path: '/features/virtual-date' },
    { id: 'poem-generator', label: 'Poem Generator', icon: CreateIcon, path: '/features/poem-generator' },
    { id: 'love-letter', label: 'Love Letter', icon: CreateIcon, path: '/features/love-letter' },
    { id: 'anniversary', label: 'Anniversary', icon: DateRangeIcon, path: '/features/anniversary' },
    { id: 'activities', label: 'Activities', icon: PhotoIcon, path: '/features/activities' },
  ]},
  { id: 'analytics', label: 'Analytics', icon: AnalyticsIcon, path: '/analytics' },
  { id: 'insights', label: 'Insights', icon: AnalyticsIcon, path: '/insights' },
];

const profileItems = [
  { id: 'profile', label: 'Profile', icon: PersonIcon, path: '/profile' },
  { id: 'settings', label: 'Settings', icon: SettingsIcon, path: '/settings' },
];

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  
  const { user, logout, getUserDisplayName, getUserInitials, getSubscriptionStatus } = useAuth();
  const sidebarState = useAppSelector(selectSidebar);
  const unreadCount = useAppSelector(selectUnreadCount);
  
  const [userMenuAnchor, setUserMenuAnchor] = useState<null | HTMLElement>(null);
  const [moreMenuAnchor, setMoreMenuAnchor] = useState<null | HTMLElement>(null);

  // Handle sidebar toggle
  const handleSidebarToggle = useCallback(() => {
    dispatch(toggleSidebar());
  }, [dispatch]);

  // Handle navigation
  const handleNavigate = useCallback((path: string) => {
    navigate(path);
    if (isMobile) {
      dispatch(setSidebarOpen(false));
    }
  }, [navigate, isMobile, dispatch]);

  // Handle user menu
  const handleUserMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget);
  }, []);

  const handleUserMenuClose = useCallback(() => {
    setUserMenuAnchor(null);
  }, []);

  // Handle more menu
  const handleMoreMenuOpen = useCallback((event: React.MouseEvent<HTMLElement>) => {
    setMoreMenuAnchor(event.currentTarget);
  }, []);

  const handleMoreMenuClose = useCallback(() => {
    setMoreMenuAnchor(null);
  }, []);

  // Handle logout
  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/auth/login');
    } catch (error) {
      console.error('Logout failed:', error);
    }
    handleUserMenuClose();
  }, [logout, navigate, handleUserMenuClose]);

  // Check if path is active
  const isActivePath = useCallback((path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/');
  }, [location.pathname]);

  // Render navigation items
  const renderNavigationItems = (items: typeof navigationItems) => {
    return items.map((item) => (
      <StyledListItem key={item.id} disablePadding>
        <ListItemButton
          onClick={() => handleNavigate(item.path)}
          selected={isActivePath(item.path)}
          sx={{
            borderRadius: 1,
            '&.Mui-selected': {
              backgroundColor: theme.palette.primary.main,
              color: 'white',
              '& .MuiListItemIcon-root': {
                color: 'white',
              },
            },
          }}
        >
          <ListItemIcon>
            <item.icon />
          </ListItemIcon>
          <ListItemText 
            primary={item.label}
            primaryTypographyProps={{
              fontSize: '0.9rem',
              fontWeight: isActivePath(item.path) ? 600 : 400,
            }}
          />
        </ListItemButton>
      </StyledListItem>
    ));
  };

  // Drawer content
  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* User section */}
      <UserSection>
        <Box position="relative" zIndex={1}>
          <Avatar
            sx={{
              width: 60,
              height: 60,
              mx: 'auto',
              mb: 2,
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              fontSize: '1.5rem',
              fontWeight: 600,
            }}
            src={user?.avatar}
          >
            {getUserInitials()}
          </Avatar>
          <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
            {getUserDisplayName()}
          </Typography>
          <Chip
            label={getSubscriptionStatus()}
            size="small"
            sx={{
              bgcolor: 'rgba(255, 255, 255, 0.2)',
              color: 'white',
              textTransform: 'capitalize',
            }}
          />
        </Box>
      </UserSection>

      {/* Main navigation */}
      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        <List>
          {renderNavigationItems(navigationItems)}
        </List>
        
        <Divider sx={{ my: 2 }} />
        
        <List>
          {renderNavigationItems(profileItems)}
        </List>
      </Box>

      {/* Footer */}
      <Box sx={{ p: 2, textAlign: 'center' }}>
        <Typography variant="caption" color="text.secondary">
          Romantic AI v1.0.0
        </Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: 'flex' }}>
      {/* App Bar */}
      <StyledAppBar position="fixed">
        <Toolbar>
          <IconButton
            color="inherit"
            aria-label="toggle sidebar"
            onClick={handleSidebarToggle}
            edge="start"
            sx={{ mr: 2 }}
          >
            {sidebarState.isOpen ? <ChevronLeftIcon /> : <MenuIcon />}
          </IconButton>

          <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
            <Heart sx={{ mr: 1 }} />
            <Typography variant="h6" noWrap component="div">
              Romantic AI
            </Typography>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Tooltip title="Search">
              <IconButton color="inherit" size="large">
                <SearchIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Notifications">
              <IconButton color="inherit" size="large">
                <Badge badgeContent={unreadCount} color="error">
                  <NotificationsIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            <Tooltip title="Profile">
              <IconButton
                color="inherit"
                onClick={handleUserMenuOpen}
                size="large"
              >
                <Avatar
                  sx={{ width: 32, height: 32 }}
                  src={user?.avatar}
                >
                  {getUserInitials()}
                </Avatar>
              </IconButton>
            </Tooltip>

            <IconButton
              color="inherit"
              onClick={handleMoreMenuOpen}
              size="large"
            >
              <MoreVertIcon />
            </IconButton>
          </Box>
        </Toolbar>
      </StyledAppBar>

      {/* Sidebar */}
      <StyledDrawer
        variant={isMobile ? 'temporary' : 'persistent'}
        open={sidebarState.isOpen}
        onClose={handleSidebarToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
      >
        {drawerContent}
      </StyledDrawer>

      {/* Main content */}
      <MainContent
        sx={{
          marginLeft: !isMobile && sidebarState.isOpen ? 0 : isMobile ? 0 : `-${DRAWER_WIDTH}px`,
          transition: theme.transitions.create('margin', {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.leavingScreen,
          }),
        }}
      >
        {children}
      </MainContent>

      {/* User menu */}
      <Menu
        anchorEl={userMenuAnchor}
        open={Boolean(userMenuAnchor)}
        onClose={handleUserMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={() => { handleNavigate('/profile'); handleUserMenuClose(); }}>
          <ListItemIcon>
            <PersonIcon fontSize="small" />
          </ListItemIcon>
          Profile
        </MenuItem>
        <MenuItem onClick={() => { handleNavigate('/settings'); handleUserMenuClose(); }}>
          <ListItemIcon>
            <SettingsIcon fontSize="small" />
          </ListItemIcon>
          Settings
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleLogout}>
          <ListItemIcon>
            <LogoutIcon fontSize="small" />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      {/* More menu */}
      <Menu
        anchorEl={moreMenuAnchor}
        open={Boolean(moreMenuAnchor)}
        onClose={handleMoreMenuClose}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <MenuItem onClick={handleMoreMenuClose}>
          <ListItemIcon>
            <VoiceChatIcon fontSize="small" />
          </ListItemIcon>
          Voice Chat
        </MenuItem>
        <MenuItem onClick={handleMoreMenuClose}>
          <ListItemIcon>
            <PhotoIcon fontSize="small" />
          </ListItemIcon>
          Media Gallery
        </MenuItem>
        <Divider />
        <MenuItem onClick={handleMoreMenuClose}>
          <ListItemIcon>
            <Heart fontSize="small" />
          </ListItemIcon>
          Favorites
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default MainLayout;