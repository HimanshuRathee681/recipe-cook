export type SnackbarSeverity = 'success' | 'info' | 'warning' | 'error';

export interface SnackbarMessage {
  id: string;
  message: string;
  severity: SnackbarSeverity;
  autoHideDuration?: number;
}

export interface SnackbarState {
  messages: SnackbarMessage[];
}