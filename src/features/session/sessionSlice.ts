import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { SessionState } from './types';

const initialState: SessionState = {
  activeRecipeId: null,
  byRecipeId: {},
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    startSession: (
      state,
      action: PayloadAction<{
        recipeId: string;
        firstStepDurationSec: number;
        totalDurationSec: number;
      }>
    ) => {
      const { recipeId, firstStepDurationSec, totalDurationSec } = action.payload;
      
      // Enforce single active session - reject if another session is active
      if (state.activeRecipeId && state.activeRecipeId !== recipeId) {
        return; // Reject - another session is active
      }
      
      const nowTs = Date.now();
      state.activeRecipeId = recipeId;
      state.byRecipeId[recipeId] = {
        currentStepIndex: 0,
        isRunning: true,
        stepRemainingSec: firstStepDurationSec,
        overallRemainingSec: totalDurationSec,
        lastTickTs: nowTs,
      };
    },

    pauseSession: (state, action: PayloadAction<string>) => {
      const recipeId = action.payload;
      const session = state.byRecipeId[recipeId];
      if (session && state.activeRecipeId === recipeId) {
        session.isRunning = false;
      }
    },

    resumeSession: (state, action: PayloadAction<string>) => {
      const recipeId = action.payload;
      const session = state.byRecipeId[recipeId];
      if (session && state.activeRecipeId === recipeId) {
        session.isRunning = true;
        session.lastTickTs = Date.now();
      }
    },

    stopCurrentStep: (
      state,
      action: PayloadAction<{
        recipeId: string;
        isLastStep: boolean;
        nextStepDurationSec?: number;
      }>
    ) => {
      const { recipeId, isLastStep, nextStepDurationSec } = action.payload;
      const session = state.byRecipeId[recipeId];
      
      if (!session || state.activeRecipeId !== recipeId) return;
      
      // End current step immediately
      session.stepRemainingSec = 0;
      
      if (isLastStep) {
        // End entire session
        state.activeRecipeId = null;
        delete state.byRecipeId[recipeId];
      } else if (nextStepDurationSec !== undefined) {
        // Auto-advance to next step and start immediately
        session.currentStepIndex += 1;
        session.stepRemainingSec = nextStepDurationSec;
        session.overallRemainingSec = Math.max(0, session.overallRemainingSec - (session.stepRemainingSec + nextStepDurationSec));
        session.lastTickTs = Date.now();
        session.isRunning = true; // Ensure next step starts running
      }
    },

    advanceToNextStep: (
      state,
      action: PayloadAction<{
        recipeId: string;
        nextStepDurationSec: number;
      }>
    ) => {
      const { recipeId, nextStepDurationSec } = action.payload;
      const session = state.byRecipeId[recipeId];
      
      if (!session || state.activeRecipeId !== recipeId) return;
      
      session.currentStepIndex += 1;
      session.stepRemainingSec = nextStepDurationSec;
      session.lastTickTs = Date.now();
    },

    resetSession: (state, action: PayloadAction<string>) => {
      const recipeId = action.payload;
      if (state.activeRecipeId === recipeId) {
        state.activeRecipeId = null;
      }
      delete state.byRecipeId[recipeId];
    },

    tickSecond: (
      state,
      action: PayloadAction<{
        recipeId: string;
        nowTs: number;
      }>
    ) => {
      const { recipeId, nowTs } = action.payload;
      const session = state.byRecipeId[recipeId];
      
      if (!session || !session.isRunning || state.activeRecipeId !== recipeId) {
        return;
      }
      
      // Calculate drift-safe delta
      const lastTs = session.lastTickTs || nowTs;
      const deltaSec = Math.max(0, Math.floor((nowTs - lastTs) / 1000));
      
      if (deltaSec > 0) {
        // Update remaining times, never go negative
        session.stepRemainingSec = Math.max(0, session.stepRemainingSec - deltaSec);
        session.overallRemainingSec = Math.max(0, session.overallRemainingSec - deltaSec);
        session.lastTickTs = nowTs;
        
        // Auto-advance when step hits 0 (will be handled by middleware/thunk)
      }
    },
  },
});

export const {
  startSession,
  pauseSession,
  resumeSession,
  stopCurrentStep,
  advanceToNextStep,
  resetSession,
  tickSecond,
} = sessionSlice.actions;

export default sessionSlice.reducer;