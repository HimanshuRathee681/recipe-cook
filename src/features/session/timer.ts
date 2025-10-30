import type { Store } from '@reduxjs/toolkit';
import type { RootState, AppDispatch } from '../../app/store';
import { tickSecond, resetSession, advanceToNextStep } from './sessionSlice';

/**
 * Timer utilities for session management
 */

/**
 * Format seconds into MM:SS format
 */
export function formatTime(seconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Parse time string (MM:SS or HH:MM:SS) into seconds
 */
export function parseTimeToSeconds(timeString: string): number {
  const parts = timeString.split(':').map(Number);
  
  if (parts.length === 2) {
    // MM:SS format
    return parts[0] * 60 + parts[1];
  } else if (parts.length === 3) {
    // HH:MM:SS format
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  
  return 0;
}

/**
 * Calculate drift-safe time delta in seconds
 */
export function calculateTimeDelta(nowTs: number, lastTs: number): number {
  return Math.max(0, Math.floor((nowTs - lastTs) / 1000));
}

/**
 * Check if a timer should auto-advance (step time <= 0)
 */
export function shouldAutoAdvance(stepRemainingSec: number): boolean {
  return stepRemainingSec <= 0;
}

/**
 * Calculate step duration in seconds
 */
export function getStepDurationSec(stepDurationMinutes: number): number {
  return stepDurationMinutes * 60;
}

/**
 * Calculate total duration in seconds for all steps
 */
export function getTotalDurationSec(steps: { durationMinutes: number }[]): number {
  return steps.reduce((total, step) => total + step.durationMinutes * 60, 0);
}

/**
 * Calculate step elapsed seconds
 */
export function getStepElapsedSec(stepDurationSec: number, stepRemainingSec: number): number {
  return Math.max(0, stepDurationSec - stepRemainingSec);
}

/**
 * Calculate step progress percentage (0-100)
 */
export function getStepProgressPercent(stepDurationSec: number, stepRemainingSec: number): number {
  if (stepDurationSec <= 0) return 0;
  const elapsedSec = getStepElapsedSec(stepDurationSec, stepRemainingSec);
  return Math.round((elapsedSec / stepDurationSec) * 100);
}

/**
 * Calculate overall elapsed seconds
 */
export function getOverallElapsedSec(totalDurationSec: number, overallRemainingSec: number): number {
  return Math.max(0, totalDurationSec - overallRemainingSec);
}

/**
 * Calculate overall progress percentage (0-100)
 */
export function getOverallProgressPercent(totalDurationSec: number, overallRemainingSec: number): number {
  if (totalDurationSec <= 0) return 0;
  const elapsedSec = getOverallElapsedSec(totalDurationSec, overallRemainingSec);
  return Math.round((elapsedSec / totalDurationSec) * 100);
}

// Global timer management
let globalTimerInterval: number | null = null;

/**
 * Start the global timer that ticks every second
 */
function startGlobalTicker(dispatch: AppDispatch, getState: () => RootState): void {
  if (globalTimerInterval !== null) {
    return; // Already running
  }

  globalTimerInterval = window.setInterval(() => {
    const state = getState();
    const { activeRecipeId, byRecipeId } = state.session;
    
    if (!activeRecipeId) {
      return; // No active session
    }
    
    const activeSession = byRecipeId[activeRecipeId];
    if (!activeSession || !activeSession.isRunning) {
      return; // Session not running
    }
    
    // Dispatch tick with current timestamp
    dispatch(tickSecond({
      recipeId: activeRecipeId,
      nowTs: Date.now(),
    }));
    
    // Check for auto-advancement after tick
    const updatedState = getState();
    const updatedSession = updatedState.session.byRecipeId[activeRecipeId];
    
    if (updatedSession && shouldAutoAdvance(updatedSession.stepRemainingSec)) {
      // Get current recipe to determine if this is the last step
      const recipe = Object.values(updatedState.recipes.recipes).find(r => r.id === activeRecipeId);
      if (recipe) {
        const isLastStep = updatedSession.currentStepIndex >= recipe.steps.length - 1;
        
        if (isLastStep) {
          // End session if last step
          dispatch(resetSession(activeRecipeId));
        } else {
          // Advance to next step
          const nextStep = recipe.steps[updatedSession.currentStepIndex + 1];
          if (nextStep) {
            dispatch(advanceToNextStep({
              recipeId: activeRecipeId,
              nextStepDurationSec: nextStep.durationMinutes * 60,
            }));
          }
        }
      }
    }
  }, 1000);
}

/**
 * Stop the global timer
 */
export function stopGlobalTicker(): void {
  if (globalTimerInterval !== null) {
    clearInterval(globalTimerInterval);
    globalTimerInterval = null;
  }
}

/**
 * Initialize the timer system with the Redux store
 * Call this once in main.tsx
 */
export function initTimer(store: Store): void {
  startGlobalTicker(store.dispatch as AppDispatch, store.getState as () => RootState);
  
  // Handle page visibility changes to maintain accurate timing
  document.addEventListener('visibilitychange', () => {
    // Timer continues to run using Date.now() deltas for accuracy
    // No special handling needed - the tickSecond reducer handles drift
  });
}