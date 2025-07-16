import React, { useState, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Typography,
  Avatar,
  Chip,
  useTheme,
  alpha,
  styled,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  Heart,
  SmartToy,
  SupportAgent,
  Favorite as FavoriteIcon,
  Chat as ChatIcon,
  Psychology as PsychologyIcon,
} from '@mui/icons-material';
import { useFormik } from 'formik';
import * as yup from 'yup';

interface NewConversationDialogProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; type: string; initialMessage?: string }) => void;
}

const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: theme.spacing(2),
    maxWidth: 500,
    width: '100%',
    margin: theme.spacing(2),
  },
}));

const ConversationTypeCard = styled(Box)<{ selected: boolean }>(({ theme, selected }) => ({
  display: 'flex',
  alignItems: 'center',
  gap: theme.spacing(2),
  padding: theme.spacing(2),
  borderRadius: theme.spacing(1.5),
  border: `2px solid ${selected ? theme.palette.primary.main : theme.palette.divider}`,
  backgroundColor: selected 
    ? alpha(theme.palette.primary.main, 0.05)
    : theme.palette.background.default,
  cursor: 'pointer',
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    borderColor: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.03),
  },
}));

const TypeAvatar = styled(Avatar)<{ selected: boolean }>(({ theme, selected }) => ({
  width: 48,
  height: 48,
  backgroundColor: selected 
    ? theme.palette.primary.main
    : alpha(theme.palette.primary.main, 0.1),
  color: selected 
    ? theme.palette.primary.contrastText
    : theme.palette.primary.main,
}));

const validationSchema = yup.object({
  title: yup
    .string()
    .required('Conversation title is required')
    .min(2, 'Title must be at least 2 characters')
    .max(100, 'Title must be less than 100 characters'),
  type: yup
    .string()
    .required('Conversation type is required')
    .oneOf(['romantic', 'casual', 'support'], 'Invalid conversation type'),
  initialMessage: yup
    .string()
    .max(500, 'Initial message must be less than 500 characters'),
});

const conversationTypes = [
  {
    id: 'romantic',
    name: 'Romantic',
    description: 'Deep, meaningful conversations with romantic undertones',
    icon: Heart,
    color: '#e91e63',
    examples: ['Love letters', 'Date planning', 'Romantic poems'],
  },
  {
    id: 'casual',
    name: 'Casual Chat',
    description: 'Friendly, everyday conversations about life and interests',
    icon: SmartToy,
    color: '#2196f3',
    examples: ['Daily updates', 'Hobbies', 'General chat'],
  },
  {
    id: 'support',
    name: 'Emotional Support',
    description: 'Supportive conversations for guidance and comfort',
    icon: SupportAgent,
    color: '#ff9800',
    examples: ['Advice', 'Comfort', 'Listening'],
  },
];

export const NewConversationDialog: React.FC<NewConversationDialogProps> = ({
  open,
  onClose,
  onSubmit,
}) => {
  const theme = useTheme();
  const [selectedType, setSelectedType] = useState('romantic');

  const formik = useFormik({
    initialValues: {
      title: '',
      type: 'romantic',
      initialMessage: '',
    },
    validationSchema,
    onSubmit: async (values) => {
      onSubmit(values);
      formik.resetForm();
      setSelectedType('romantic');
    },
  });

  const handleClose = useCallback(() => {
    formik.resetForm();
    setSelectedType('romantic');
    onClose();
  }, [formik, onClose]);

  const handleTypeSelect = useCallback((type: string) => {
    setSelectedType(type);
    formik.setFieldValue('type', type);
  }, [formik]);

  const selectedTypeInfo = conversationTypes.find(t => t.id === selectedType);

  return (
    <StyledDialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <ChatIcon color="primary" />
          <Typography variant="h6">
            Start New Conversation
          </Typography>
        </Box>
        <IconButton onClick={handleClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ pb: 2 }}>
        <Box component="form" onSubmit={formik.handleSubmit}>
          {/* Conversation Title */}
          <TextField
            fullWidth
            name="title"
            label="Conversation Title"
            value={formik.values.title}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.title && Boolean(formik.errors.title)}
            helperText={formik.touched.title && formik.errors.title}
            placeholder="Give your conversation a memorable name"
            sx={{ mb: 3 }}
          />

          {/* Conversation Type Selection */}
          <Typography variant="h6" sx={{ mb: 2 }}>
            Choose Conversation Type
          </Typography>
          
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
            {conversationTypes.map((type) => (
              <ConversationTypeCard
                key={type.id}
                selected={selectedType === type.id}
                onClick={() => handleTypeSelect(type.id)}
              >
                <TypeAvatar selected={selectedType === type.id}>
                  <type.icon />
                </TypeAvatar>
                
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {type.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    {type.description}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                    {type.examples.map((example, index) => (
                      <Chip
                        key={index}
                        label={example}
                        size="small"
                        variant="outlined"
                        sx={{
                          fontSize: '0.75rem',
                          height: 24,
                          borderColor: selectedType === type.id ? 'primary.main' : 'divider',
                          color: selectedType === type.id ? 'primary.main' : 'text.secondary',
                        }}
                      />
                    ))}
                  </Box>
                </Box>
              </ConversationTypeCard>
            ))}
          </Box>

          {/* Selected Type Info */}
          {selectedTypeInfo && (
            <Box
              sx={{
                p: 2,
                borderRadius: 1,
                backgroundColor: alpha(theme.palette.primary.main, 0.05),
                border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                mb: 3,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                <selectedTypeInfo.icon 
                  sx={{ color: 'primary.main', fontSize: '1.2rem' }} 
                />
                <Typography variant="subtitle2" color="primary">
                  {selectedTypeInfo.name} Conversation
                </Typography>
              </Box>
              <Typography variant="body2" color="text.secondary">
                {selectedTypeInfo.description}
              </Typography>
            </Box>
          )}

          {/* Initial Message (Optional) */}
          <TextField
            fullWidth
            name="initialMessage"
            label="Initial Message (Optional)"
            multiline
            rows={3}
            value={formik.values.initialMessage}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            error={formik.touched.initialMessage && Boolean(formik.errors.initialMessage)}
            helperText={formik.touched.initialMessage && formik.errors.initialMessage}
            placeholder="Start the conversation with a message..."
            sx={{ mb: 2 }}
          />

          {/* Character count */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 2 }}>
            <Typography variant="caption" color="text.secondary">
              {formik.values.initialMessage.length}/500 characters
            </Typography>
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 0 }}>
        <Button onClick={handleClose} variant="outlined">
          Cancel
        </Button>
        <Button
          onClick={formik.handleSubmit}
          variant="contained"
          disabled={!formik.isValid || formik.isSubmitting}
          sx={{
            minWidth: 120,
            background: `linear-gradient(45deg, ${theme.palette.primary.main} 30%, ${theme.palette.secondary.main} 90%)`,
            '&:hover': {
              background: `linear-gradient(45deg, ${theme.palette.primary.dark} 30%, ${theme.palette.secondary.dark} 90%)`,
            },
          }}
        >
          {formik.isSubmitting ? 'Creating...' : 'Create Conversation'}
        </Button>
      </DialogActions>
    </StyledDialog>
  );
};

export default NewConversationDialog;