import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';

// Base selectors
export const selectActiveRecipeId = (state: RootState) => state.session.activeRecipeId;
export const selectSessionsByRecipeId = (state: RootState) => state.session.byRecipeId;

// Active session selector
export const selectActiveSession = createSelector(
  [selectActiveRecipeId, selectSessionsByRecipeId],
  (activeRecipeId, sessions) => {
    if (!activeRecipeId) return null;
    return sessions[activeRecipeId] || null;
  }
);

// Session for specific recipe
export const selectSessionByRecipeId = createSelector(
  [selectSessionsByRecipeId, (_: RootState, recipeId: string) => recipeId],
  (sessions, recipeId) => sessions[recipeId] || null
);

// Is any session active
export const selectIsAnySessionActive = createSelector(
  [selectActiveRecipeId],
  (activeRecipeId) => activeRecipeId !== null
);

// Current step progress for active session
export const selectActiveSessionProgress = createSelector(
  [selectActiveSession],
  (session) => {
    if (!session) return null;
    
    return {
      currentStepIndex: session.currentStepIndex,
      isRunning: session.isRunning,
      stepRemainingSec: session.stepRemainingSec,
      overallRemainingSec: session.overallRemainingSec,
    };
  }
);

// Step progress percentage (0-100)
export const selectStepProgressPercent = createSelector(
  [selectActiveSession, (_: RootState, stepTotalSec: number) => stepTotalSec],
  (session, stepTotalSec) => {
    if (!session || stepTotalSec <= 0) return 0;
    
    const elapsed = stepTotalSec - session.stepRemainingSec;
    return Math.min(100, Math.max(0, (elapsed / stepTotalSec) * 100));
  }
);

// Overall progress percentage (0-100)
export const selectOverallProgressPercent = createSelector(
  [selectActiveSession, (_: RootState, totalSec: number) => totalSec],
  (session, totalSec) => {
    if (!session || totalSec <= 0) return 0;
    
    const elapsed = totalSec - session.overallRemainingSec;
    return Math.min(100, Math.max(0, (elapsed / totalSec) * 100));
  }
);

// Session status for specific recipe
export const selectRecipeSessionStatus = createSelector(
  [selectSessionByRecipeId, selectActiveRecipeId, (_: RootState, recipeId: string) => recipeId],
  (session, activeRecipeId, recipeId) => ({
    hasSession: !!session,
    isActive: activeRecipeId === recipeId,
    isRunning: session?.isRunning || false,
    currentStepIndex: session?.currentStepIndex || 0,
  })
);