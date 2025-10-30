import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { SnackbarState, SnackbarMessage, SnackbarSeverity } from './types';

const initialState: SnackbarState = {
  messages: [],
};

let messageIdCounter = 0;

export const snackbarSlice = createSlice({
  name: 'snackbar',
  initialState,
  reducers: {
    showSnackbar: (state, action: PayloadAction<{
      message: string;
      severity: SnackbarSeverity;
      autoHideDuration?: number;
    }>) => {
      const id = `snackbar-${++messageIdCounter}`;
      const newMessage: SnackbarMessage = {
        id,
        message: action.payload.message,
        severity: action.payload.severity,
        autoHideDuration: action.payload.autoHideDuration ?? 6000,
      };
      state.messages.push(newMessage);
    },
    
    hideSnackbar: (state, action: PayloadAction<string>) => {
      state.messages = state.messages.filter(msg => msg.id !== action.payload);
    },
    
    clearAllSnackbars: (state) => {
      state.messages = [];
    },
  },
});

export const { showSnackbar, hideSnackbar, clearAllSnackbars } = snackbarSlice.actions;

export default snackbarSlice.reducer;