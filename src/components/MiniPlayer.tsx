import { useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Paper,
  Box,
  Typography,
  IconButton,
  CircularProgress,
  Tooltip,
} from '@mui/material';
import {
  PlayArrow as PlayIcon,
  Pause as PauseIcon,
  Stop as StopIcon,
} from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../app/hooks';
import {
  selectActiveSessionProgress,
  selectIsAnySessionActive,
} from '../features/session/selectors';
import { selectRecipeById } from '../features/recipes/selectors';
import {
  pauseSession,
  resumeSession,
  stopCurrentStep,
} from '../features/session/sessionSlice';
import { formatTime } from '../features/session/timer';

export function MiniPlayer() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  
  const isAnySessionActive = useAppSelector(selectIsAnySessionActive);
  const sessionProgress = useAppSelector(selectActiveSessionProgress);
  const activeRecipeId = useAppSelector(state => state.session.activeRecipeId);
  const recipe = useAppSelector(state => 
    activeRecipeId ? selectRecipeById(state, activeRecipeId) : null
  );

  const handlePauseResume = useCallback(() => {
    if (!sessionProgress || !activeRecipeId) return;

    if (sessionProgress.isRunning) {
      dispatch(pauseSession(activeRecipeId));
    } else {
      dispatch(resumeSession(activeRecipeId));
    }
  }, [sessionProgress, activeRecipeId, dispatch]);

  const handleStop = useCallback(() => {
    if (!activeRecipeId || !sessionProgress || !recipe) return;

    const currentStepIndex = sessionProgress.currentStepIndex;
    const isLastStep = currentStepIndex >= recipe.steps.length - 1;
    
    if (isLastStep) {
      dispatch(stopCurrentStep({
        recipeId: activeRecipeId,
        isLastStep: true,
      }));
    } else {
      const nextStep = recipe.steps[currentStepIndex + 1];
      dispatch(stopCurrentStep({
        recipeId: activeRecipeId,
        isLastStep: false,
        nextStepDurationSec: nextStep.durationMinutes * 60,
      }));
    }
  }, [activeRecipeId, sessionProgress, recipe, dispatch]);

  const handleCardClick = useCallback(() => {
    if (activeRecipeId) {
      navigate(`/cook/${activeRecipeId}`);
    }
  }, [activeRecipeId, navigate]);

  // Don't show mini player if:
  // 1. No active session
  // 2. Currently on the cook page for the active recipe
  const isOnActiveCookPage = location.pathname === `/cook/${activeRecipeId}`;
  
  if (!isAnySessionActive || !sessionProgress || !recipe || isOnActiveCookPage) {
    return null;
  }

  // Calculate step progress for circular indicator
  const currentStep = recipe.steps[sessionProgress.currentStepIndex];
  const stepDurationSec = currentStep ? currentStep.durationMinutes * 60 : 0;
  const stepElapsedSec = stepDurationSec - sessionProgress.stepRemainingSec;
  const stepProgressPercent = stepDurationSec > 0 
    ? (stepElapsedSec / stepDurationSec) * 100
    : 0;

  return (
    <Paper
      elevation={8}
      onClick={handleCardClick}
      sx={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1300,
        backgroundColor: 'background.paper',
        borderRadius: 0,
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: 'action.hover',
        },
      }}
      role="region"
      aria-label="Mini cooking timer - click to open full cooking view"
    >
      <Box sx={{ 
        display: 'flex', 
        alignItems: 'center', 
        px: 2,
        py: 1.5,
        gap: 2,
      }}>
        {/* Circular Progress */}
        <Box sx={{ position: 'relative', display: 'inline-flex' }}>
          <CircularProgress
            variant="determinate"
            value={stepProgressPercent}
            size={40}
            thickness={4}
            aria-valuenow={Math.round(stepProgressPercent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Step progress: ${Math.round(stepProgressPercent)}% complete`}
          />
          <Box
            sx={{
              top: 0,
              left: 0,
              bottom: 0,
              right: 0,
              position: 'absolute',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Typography 
              variant="caption" 
              component="div" 
              color="text.secondary"
              sx={{ fontSize: '0.7rem', fontWeight: 'bold' }}
            >
              {sessionProgress.currentStepIndex + 1}
            </Typography>
          </Box>
        </Box>

        {/* Title and Status */}
        <Box sx={{ flexGrow: 1, minWidth: 0 }}>
          <Typography 
            variant="subtitle2" 
            component="h3"
            sx={{ 
              fontWeight: 600,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {recipe.title}
          </Typography>
          <Typography 
            variant="body2" 
            color="text.secondary"
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <Box
              component="span"
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: sessionProgress.isRunning ? 'success.main' : 'warning.main',
                display: 'inline-block',
                flexShrink: 0,
              }}
            />
            {sessionProgress.isRunning ? 'Running' : 'Paused'} · 
            Step {sessionProgress.currentStepIndex + 1} of {recipe.steps.length} · 
            {formatTime(sessionProgress.stepRemainingSec)}
          </Typography>
        </Box>
        
        {/* Control Buttons */}
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title={sessionProgress.isRunning ? 'Pause' : 'Resume'}>
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                handlePauseResume();
              }}
              size="small"
              color="primary"
              aria-label={sessionProgress.isRunning ? 'Pause cooking session' : 'Resume cooking session'}
            >
              {sessionProgress.isRunning ? <PauseIcon /> : <PlayIcon />}
            </IconButton>
          </Tooltip>
          
          <Tooltip title="Stop current step">
            <IconButton
              onClick={(e) => {
                e.stopPropagation();
                handleStop();
              }}
              size="small"
              color="error"
              aria-label="End current step and advance or complete recipe"
            >
              <StopIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Paper>
  );
}