import { useCallback } from 'react';
import { Snackbar, Alert } from '@mui/material';
import { useAppSelector, useAppDispatch } from '../app/hooks';
import { selectSnackbarMessages } from '../features/snackbar/selectors';
import { hideSnackbar } from '../features/snackbar/snackbarSlice';

export function SnackbarProvider() {
  const dispatch = useAppDispatch();
  const messages = useAppSelector(selectSnackbarMessages);

  const handleClose = useCallback((messageId: string) => {
    dispatch(hideSnackbar(messageId));
  }, [dispatch]);

  const handleSnackbarClose = useCallback((_event: React.SyntheticEvent | Event, reason?: string, messageId?: string) => {
    if (reason === 'clickaway') {
      return;
    }
    if (messageId) {
      handleClose(messageId);
    }
  }, [handleClose]);

  // Only show the most recent message
  const currentMessage = messages[messages.length - 1];

  if (!currentMessage) {
    return null;
  }

  return (
    <Snackbar
      open={true}
      autoHideDuration={currentMessage.autoHideDuration}
      onClose={(event, reason) => handleSnackbarClose(event, reason, currentMessage.id)}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        onClose={() => handleClose(currentMessage.id)}
        severity={currentMessage.severity}
        variant="filled"
        sx={{ width: '100%' }}
      >
        {currentMessage.message}
      </Alert>
    </Snackbar>
  );
}