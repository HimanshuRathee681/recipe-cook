import { Box, Typography, CircularProgress, Chip, Stack } from '@mui/material';
import { AccessTime as TimeIcon } from '@mui/icons-material';
import { formatTime } from '../../features/session/timer';
import type { RecipeStep, Ingredient } from '../../features/recipes/types';

interface ActiveStepPanelProps {
  step: RecipeStep;
  stepIndex: number;
  totalSteps: number;
  remainingSeconds: number;
  progressPercent: number;
  ingredients: Ingredient[];
  previousMinute?: number;
}

export function ActiveStepPanel({
  step,
  stepIndex,
  totalSteps,
  remainingSeconds,
  progressPercent,
  ingredients,
  previousMinute,
}: ActiveStepPanelProps) {
  const getIngredientName = (id: string) => {
    return ingredients.find(ing => ing.id === id)?.name || 'Unknown';
  };



  const currentMinute = Math.floor(remainingSeconds / 60);
  const shouldAnnounce = previousMinute !== undefined && previousMinute !== currentMinute;
  
  return (
    <Box sx={{ p: 3, textAlign: 'center' }}>
      <Typography variant="h6" color="primary" gutterBottom>
        Step {stepIndex + 1} of {totalSteps}
      </Typography>

      {/* Circular Progress */}
      <Box sx={{ position: 'relative', display: 'inline-flex', mb: 3 }}>
        <CircularProgress
          variant="determinate"
          value={progressPercent}
          size={120}
          thickness={4}
          sx={{ color: 'primary.main' }}
          aria-valuenow={Math.round(progressPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Step ${stepIndex + 1} progress: ${Math.round(progressPercent)}% complete`}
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
            flexDirection: 'column',
          }}
        >
          <TimeIcon sx={{ color: 'text.secondary', mb: 0.5 }} />
          <Typography 
            variant="h6" 
            component="div" 
            color="text.primary"
            aria-live="polite"
            aria-atomic="true"
          >
            {formatTime(remainingSeconds)}
          </Typography>
          {/* Hidden live region for minute announcements */}
          <Box
            aria-live="polite"
            aria-atomic="true"
            sx={{
              position: 'absolute',
              left: -10000,
              width: 1,
              height: 1,
              overflow: 'hidden',
            }}
          >
            {shouldAnnounce && `${currentMinute} minute${currentMinute !== 1 ? 's' : ''} remaining`}
          </Box>
        </Box>
      </Box>

      {/* Step Description */}
      <Typography 
        variant="h5" 
        gutterBottom 
        sx={{ mb: 3 }}
        component="h2"
        id="current-step-description"
      >
        {step.description}
      </Typography>

      {/* Context Chips */}
      <Stack
        direction="row"
        spacing={1}
        justifyContent="center"
        flexWrap="wrap"
        sx={{ gap: 1 }}
      >
        <Chip
          label={step.type}
          color={step.type === 'cooking' ? 'primary' : 'secondary'}
          variant="outlined"
        />
        
        <Chip
          label={`${step.durationMinutes} min`}
          variant="outlined"
        />

        {step.cookingSettings && (
          <>
            <Chip
              label={`${step.cookingSettings.temperature}°C`}
              color="error"
              variant="outlined"
            />
            <Chip
              label={`Speed ${step.cookingSettings.speed}`}
              color="info"
              variant="outlined"
            />
          </>
        )}

        {step.ingredientIds && step.ingredientIds.length > 0 && (
          <>
            {step.ingredientIds.map((ingredientId) => (
              <Chip
                key={ingredientId}
                label={getIngredientName(ingredientId)}
                color="success"
                variant="outlined"
                size="small"
              />
            ))}
          </>
        )}
      </Stack>
    </Box>
  );
}