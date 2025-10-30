import type { RootState } from '../../app/store';

export const selectSnackbarMessages = (state: RootState) => state.snackbar.messages;

export const selectHasSnackbarMessages = (state: RootState) => state.snackbar.messages.length > 0;