import React, { useEffect, useCallback } from 'react';
import {
  Snackbar,
  Alert,
  AlertTitle,
  Button,
  IconButton,
  Slide,
  SlideProps,
  Box,
  Badge,
  Drawer,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Typography,
  Divider,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  Notifications as NotificationsIcon,
  Info as InfoIcon,
  CheckCircle as SuccessIcon,
  Warning as WarningIcon,
  Error as ErrorIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../store';
import {
  selectToasts,
  selectNotificationList,
  selectUnreadCount,
  removeToast,
  clearToasts,
  markAsReadLocal,
  markAllAsReadLocal,
  removeNotification,
} from '../../store/slices/notificationSlice';
import { selectSnackbar, hideSnackbar } from '../../store/slices/uiSlice';

// Slide transition for toasts
function SlideTransition(props: SlideProps) {
  return <Slide {...props} direction="up" />;
}

// Toast notification component
const ToastNotification: React.FC = () => {
  const dispatch = useAppDispatch();
  const toasts = useAppSelector(selectToasts);
  const snackbar = useAppSelector(selectSnackbar);

  // Auto-dismiss toasts after duration
  useEffect(() => {
    toasts.forEach((toast) => {
      if (toast.duration && toast.duration > 0) {
        const timer = setTimeout(() => {
          dispatch(removeToast(toast.id));
        }, toast.duration);

        return () => clearTimeout(timer);
      }
    });
  }, [toasts, dispatch]);

  // Handle snackbar close
  const handleSnackbarClose = useCallback((event?: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    dispatch(hideSnackbar());
  }, [dispatch]);

  // Handle toast close
  const handleToastClose = useCallback((toastId: string) => {
    dispatch(removeToast(toastId));
  }, [dispatch]);

  // Get icon for alert type
  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <SuccessIcon />;
      case 'error':
        return <ErrorIcon />;
      case 'warning':
        return <WarningIcon />;
      case 'info':
      default:
        return <InfoIcon />;
    }
  };

  return (
    <>
      {/* Global Snackbar */}
      <Snackbar
        open={snackbar.isOpen}
        autoHideDuration={snackbar.duration || 6000}
        onClose={handleSnackbarClose}
        TransitionComponent={SlideTransition}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        sx={{ zIndex: 2000 }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          variant="filled"
          sx={{
            width: '100%',
            '& .MuiAlert-action': {
              alignItems: 'center',
            },
          }}
          action={
            snackbar.action ? (
              <Button
                color="inherit"
                size="small"
                onClick={snackbar.action.onClick}
                sx={{ mr: 1 }}
              >
                {snackbar.action.label}
              </Button>
            ) : undefined
          }
        >
          {snackbar.message}
        </Alert>
      </Snackbar>

      {/* Toast Notifications */}
      {toasts.map((toast) => (
        <Snackbar
          key={toast.id}
          open={true}
          TransitionComponent={SlideTransition}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          sx={{ 
            zIndex: 1900,
            '& .MuiSnackbar-root': {
              position: 'relative',
            },
          }}
        >
          <Alert
            severity={toast.type}
            variant="filled"
            sx={{
              width: '100%',
              minWidth: '300px',
              maxWidth: '500px',
            }}
            icon={getAlertIcon(toast.type)}
            action={
              <IconButton
                size="small"
                aria-label="close"
                color="inherit"
                onClick={() => handleToastClose(toast.id)}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            }
          >
            {toast.message}
            {toast.action && (
              <Box sx={{ mt: 1 }}>
                <Button
                  color="inherit"
                  size="small"
                  onClick={toast.action.onClick}
                  variant="outlined"
                  sx={{ 
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    '&:hover': {
                      borderColor: 'rgba(255, 255, 255, 0.8)',
                    },
                  }}
                >
                  {toast.action.label}
                </Button>
              </Box>
            )}
          </Alert>
        </Snackbar>
      ))}
    </>
  );
};

// Notification panel component
const NotificationPanel: React.FC<{
  open: boolean;
  onClose: () => void;
}> = ({ open, onClose }) => {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const notifications = useAppSelector(selectNotificationList);
  const unreadCount = useAppSelector(selectUnreadCount);

  // Handle notification click
  const handleNotificationClick = useCallback((notificationId: string) => {
    dispatch(markAsReadLocal(notificationId));
  }, [dispatch]);

  // Handle mark all as read
  const handleMarkAllAsRead = useCallback(() => {
    dispatch(markAllAsReadLocal());
  }, [dispatch]);

  // Handle clear all notifications
  const handleClearAll = useCallback(() => {
    notifications.forEach(notification => {
      dispatch(removeNotification(notification.id));
    });
  }, [dispatch, notifications]);

  // Get notification icon
  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <SuccessIcon color="success" />;
      case 'error':
        return <ErrorIcon color="error" />;
      case 'warning':
        return <WarningIcon color="warning" />;
      case 'info':
      default:
        return <InfoIcon color="info" />;
    }
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 400,
          maxWidth: '90vw',
        },
      }}
    >
      <Box sx={{ p: 2, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="h6">
            Notifications
            {unreadCount > 0 && (
              <Badge badgeContent={unreadCount} color="primary" sx={{ ml: 1 }} />
            )}
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon />
          </IconButton>
        </Box>
        
        {notifications.length > 0 && (
          <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
            {unreadCount > 0 && (
              <Button
                size="small"
                variant="outlined"
                onClick={handleMarkAllAsRead}
              >
                Mark all as read
              </Button>
            )}
            <Button
              size="small"
              variant="outlined"
              color="error"
              onClick={handleClearAll}
              startIcon={<ClearIcon />}
            >
              Clear all
            </Button>
          </Box>
        )}
      </Box>

      <Box sx={{ flexGrow: 1, overflow: 'auto' }}>
        {notifications.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <NotificationsIcon
              sx={{
                fontSize: 48,
                color: theme.palette.text.disabled,
                mb: 2,
              }}
            />
            <Typography variant="body2" color="text.secondary">
              No notifications yet
            </Typography>
          </Box>
        ) : (
          <List>
            {notifications.map((notification, index) => (
              <React.Fragment key={notification.id}>
                <ListItem
                  button
                  onClick={() => handleNotificationClick(notification.id)}
                  sx={{
                    backgroundColor: notification.read
                      ? 'transparent'
                      : theme.palette.action.hover,
                    '&:hover': {
                      backgroundColor: theme.palette.action.selected,
                    },
                  }}
                >
                  <ListItemIcon>
                    {getNotificationIcon(notification.type)}
                  </ListItemIcon>
                  <ListItemText
                    primary={notification.title}
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          {notification.message}
                        </Typography>
                        <Typography variant="caption" color="text.disabled">
                          {new Date(notification.timestamp).toLocaleString()}
                        </Typography>
                      </Box>
                    }
                    primaryTypographyProps={{
                      fontWeight: notification.read ? 'normal' : 'medium',
                    }}
                  />
                </ListItem>
                {index < notifications.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        )}
      </Box>
    </Drawer>
  );
};

// Main notification container component
export const NotificationContainer: React.FC = () => {
  const [panelOpen, setPanelOpen] = React.useState(false);

  const handlePanelOpen = useCallback(() => {
    setPanelOpen(true);
  }, []);

  const handlePanelClose = useCallback(() => {
    setPanelOpen(false);
  }, []);

  return (
    <>
      <ToastNotification />
      <NotificationPanel open={panelOpen} onClose={handlePanelClose} />
    </>
  );
};

export default NotificationContainer;