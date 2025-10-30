/**
 * Session state for managing active cooking sessions
 */
export type SessionState = {
  activeRecipeId: string | null;
  byRecipeId: Record<string, {
    currentStepIndex: number; // 0-based
    isRunning: boolean;
    stepRemainingSec: number; // current step remaining
    overallRemainingSec: number; // current + future
    lastTickTs?: number; // for drift-safe deltas
  }>;
};