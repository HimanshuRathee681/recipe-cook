import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Box,
  Paper,
  Grid,
  Stack,
  Alert,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
  ArrowBack as BackIcon,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { selectRecipeById } from '../../features/recipes/selectors';
import { toggleFavorite, totalTimeMinutes } from '../../features/recipes/recipesSlice';
import {
  selectIsAnySessionActive,
  selectActiveSessionProgress,
} from '../../features/session/selectors';
import {
  startSession,
  pauseSession,
  resumeSession,
  stopCurrentStep,
} from '../../features/session/sessionSlice';
import { showSnackbar } from '../../features/snackbar/snackbarSlice';
import { DifficultyChip } from '../../components/DifficultyChip';
import { FavoriteToggle } from '../../components/FavoriteToggle';
import { ActiveStepPanel } from './ActiveStepPanel';
import { Timeline } from './Timeline';
import { OverallProgress } from './OverallProgress';

export function CookRecipe() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const recipe = useAppSelector((state) => selectRecipeById(state, id!));
  const activeRecipeId = useAppSelector(state => state.session.activeRecipeId);
  const isAnySessionActive = useAppSelector(selectIsAnySessionActive);
  const sessionProgress = useAppSelector(selectActiveSessionProgress);

  const [showSessionConflict, setShowSessionConflict] = useState(false);
  const [previousMinute, setPreviousMinute] = useState<number | undefined>();
  const containerRef = useRef<HTMLDivElement>(null);

  // Only use session progress if this recipe is the active one
  const isThisRecipeActive = activeRecipeId === id;
  const currentSessionProgress = isThisRecipeActive ? sessionProgress : null;

  // Define callbacks before early return
  const handlePauseResume = useCallback(() => {
    if (!currentSessionProgress || !id) return;

    // Toggle isRunning without losing stepRemainingSec (drift-safe)
    if (currentSessionProgress.isRunning) {
      dispatch(pauseSession(id));
    } else {
      dispatch(resumeSession(id));
    }
  }, [currentSessionProgress, id, dispatch]);

  // Redirect if recipe not found
  useEffect(() => {
    if (!recipe) {
      navigate('/recipes');
    }
  }, [recipe, navigate]);

  // Track minute changes for announcements
  useEffect(() => {
    if (currentSessionProgress?.stepRemainingSec !== undefined) {
      const currentMinute = Math.floor(currentSessionProgress.stepRemainingSec / 60);
      setPreviousMinute(prev => {
        if (prev !== currentMinute) {
          return currentMinute;
        }
        return prev;
      });
    }
  }, [currentSessionProgress?.stepRemainingSec]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.code === 'Space' && currentSessionProgress) {
        // Only handle space if not typing in an input
        if (document.activeElement?.tagName !== 'INPUT' && 
            document.activeElement?.tagName !== 'TEXTAREA') {
          event.preventDefault();
          handlePauseResume();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentSessionProgress, handlePauseResume]);

  if (!recipe) {
    return null;
  }

  // Guard: Recipe with 0 steps
  if (recipe.steps.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 4 }}>
        <Alert severity="error" sx={{ mb: 3 }}>
          <Typography variant="h6" component="div" gutterBottom>
            Recipe Cannot Be Cooked
          </Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>
            This recipe doesn't have any cooking steps. You need to add at least one step before you can start cooking.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="contained"
              onClick={() => navigate('/create')}
              sx={{ mt: 1 }}
            >
              Create New Recipe
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate('/recipes')}
              sx={{ mt: 1 }}
            >
              Back to Recipes
            </Button>
          </Box>
        </Alert>
      </Container>
    );
  }

  const totalTime = totalTimeMinutes(recipe);
  const totalTimeSeconds = totalTime * 60;
  const canStartSession = !isAnySessionActive || isThisRecipeActive;

  const currentStep = recipe.steps[currentSessionProgress?.currentStepIndex || 0];
  
  // Calculate step progress using proper math
  const stepDurationSec = currentStep ? currentStep.durationMinutes * 60 : 0;
  const stepElapsedSec = currentSessionProgress?.stepRemainingSec 
    ? Math.max(0, stepDurationSec - currentSessionProgress.stepRemainingSec)
    : 0;
  const stepProgressPercent = stepDurationSec > 0 
    ? Math.round((stepElapsedSec / stepDurationSec) * 100)
    : 0;

  // Calculate overall progress using proper math
  const overallElapsedSec = currentSessionProgress?.overallRemainingSec
    ? Math.max(0, totalTimeSeconds - currentSessionProgress.overallRemainingSec)
    : 0;
  const overallProgressPercent = totalTimeSeconds > 0
    ? Math.round((overallElapsedSec / totalTimeSeconds) * 100)
    : 0;

  const showToast = (message: string, severity: 'info' | 'error' = 'info') => {
    dispatch(showSnackbar({ message, severity }));
  };

  const handleStartSession = () => {
    // Check if another recipe session is active
    if (isAnySessionActive && !isThisRecipeActive) {
      showToast('Another cooking session is already running. Please stop it first to start this recipe.', 'error');
      return;
    }

    if (recipe.steps.length === 0) return;

    // Start at step 1 (index 0) immediately
    const firstStep = recipe.steps[0];
    dispatch(startSession({
      recipeId: id!,
      firstStepDurationSec: firstStep.durationMinutes * 60,
      totalDurationSec: totalTimeSeconds,
    }));
  };

  const handleStop = () => {
    if (!id || !currentSessionProgress) return;

    const currentStepIndex = currentSessionProgress.currentStepIndex;
    const isLastStep = currentStepIndex >= recipe.steps.length - 1;
    
    if (isLastStep) {
      // Last step - end session completely
      dispatch(stopCurrentStep({
        recipeId: id,
        isLastStep: true,
      }));
      showToast('Recipe completed!');
    } else {
      // Not last step - end current step and auto-advance
      const nextStep = recipe.steps[currentStepIndex + 1];
      dispatch(stopCurrentStep({
        recipeId: id,
        isLastStep: false,
        nextStepDurationSec: nextStep.durationMinutes * 60,
      }));
      showToast('Step ended');
    }
  };

  const handleToggleFavorite = () => {
    dispatch(toggleFavorite(recipe.id));
  };

  const handleBack = () => {
    navigate('/recipes');
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  return (
    <Box 
      sx={{ width: '100%', py: 3 }} 
      ref={containerRef}
      tabIndex={-1}
      role="main"
      aria-labelledby="recipe-title"
    >
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={handleBack}
          sx={{ mb: 2 }}
        >
          Back to Recipes
        </Button>

        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 2 }}>
          <Box sx={{ flexGrow: 1, mr: 2 }}>
            <Typography variant="h4" component="h1" gutterBottom id="recipe-title">
              {recipe.title}
            </Typography>
            {recipe.cuisine && (
              <Typography variant="subtitle1" color="text.secondary" gutterBottom>
                {recipe.cuisine}
              </Typography>
            )}
          </Box>
          <FavoriteToggle
            isFavorite={recipe.isFavorite}
            onToggle={handleToggleFavorite}
          />
        </Stack>

        <Stack direction="row" spacing={2} alignItems="center">
          <DifficultyChip difficulty={recipe.difficulty} />
          <Typography variant="body1" color="text.secondary">
            Total time: {formatTime(totalTime)}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {recipe.ingredients.length} ingredients • {recipe.steps.length} steps
          </Typography>
        </Stack>
      </Box>

      {/* Session Conflict Alert */}
      {showSessionConflict && (
        <Alert
          severity="warning"
          onClose={() => setShowSessionConflict(false)}
          sx={{ mb: 3 }}
        >
          Another recipe session is already active. Stop the current session to start this one.
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Left Column - Active Step & Controls */}
        <Grid size={{ xs: 12, md: 8 }}>
          <Stack spacing={3}>
            {/* Active Step Panel */}
            {currentSessionProgress && currentStep ? (
              <Paper>
                <ActiveStepPanel
                  step={currentStep}
                  stepIndex={currentSessionProgress.currentStepIndex}
                  totalSteps={recipe.steps.length}
                  remainingSeconds={currentSessionProgress.stepRemainingSec}
                  progressPercent={stepProgressPercent}
                  ingredients={recipe.ingredients}
                  previousMinute={previousMinute}
                />
              </Paper>
            ) : (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h5" gutterBottom>
                  Ready to Cook
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                  Start your cooking session to begin with step 1
                </Typography>
                {recipe.steps.length > 0 && (
                  <Typography variant="body2" color="text.secondary">
                    First step: {recipe.steps[0].description}
                  </Typography>
                )}
              </Paper>
            )}

            {/* Control Buttons */}
            <Paper sx={{ p: 3 }}>
              <Stack direction="row" spacing={2} justifyContent="center">
                {!currentSessionProgress ? (
                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<PlayIcon />}
                    onClick={handleStartSession}
                    disabled={!canStartSession || recipe.steps.length === 0}
                    aria-label="Start cooking session"
                    title="Begin cooking this recipe step by step"
                  >
                    Start Session
                  </Button>
                ) : (
                  <>
                    <Button
                      variant={currentSessionProgress.isRunning ? "outlined" : "contained"}
                      size="large"
                      startIcon={currentSessionProgress.isRunning ? <PauseIcon /> : <PlayIcon />}
                      onClick={handlePauseResume}
                      aria-label={currentSessionProgress.isRunning ? 'Pause cooking session' : 'Resume cooking session'}
                      title={currentSessionProgress.isRunning ? 'Pause timer (Space key)' : 'Resume timer (Space key)'}
                    >
                      {currentSessionProgress.isRunning ? 'Pause' : 'Resume'}
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      startIcon={<StopIcon />}
                      onClick={handleStop}
                      color="error"
                      aria-label="End current step and advance or complete recipe"
                      title="End the current step immediately"
                    >
                      Stop
                    </Button>
                  </>
                )}
              </Stack>

              {recipe.steps.length === 0 && (
                <Alert severity="info" sx={{ mt: 2 }}>
                  This recipe has no steps. Add steps to start cooking.
                </Alert>
              )}
            </Paper>
          </Stack>
        </Grid>

        {/* Right Column - Timeline & Progress */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Stack spacing={3}>
            {/* Overall Progress */}
            {currentSessionProgress && (
              <Paper>
                <OverallProgress
                  progressPercent={overallProgressPercent}
                  remainingSeconds={currentSessionProgress.overallRemainingSec}
                  totalSeconds={totalTimeSeconds}
                />
              </Paper>
            )}

            {/* Timeline */}
            <Paper>
              <Timeline
                steps={recipe.steps}
                currentStepIndex={currentSessionProgress?.currentStepIndex || 0}
                completedStepIds={[]} // Will be populated from session state
              />
            </Paper>
          </Stack>
        </Grid>
      </Grid>

    </Box>
  );
}