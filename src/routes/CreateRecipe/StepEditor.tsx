import { useState } from 'react';
import {
  Box,
  Button,
  TextField,
  IconButton,
  Paper,
  Typography,
  Stack,
  Divider,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  OutlinedInput,
  FormHelperText,
} from '@mui/material';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  KeyboardArrowUp as UpIcon,
  KeyboardArrowDown as DownIcon,
} from '@mui/icons-material';
import { validateStepDuration, validateCookingSettings } from '../../features/recipes/validation';
import type { RecipeStep, Ingredient } from '../../features/recipes/types';

interface StepEditorProps {
  steps: RecipeStep[];
  ingredients: Ingredient[];
  onChange: (steps: RecipeStep[]) => void;
}

interface StepForm {
  description: string;
  type: 'cooking' | 'instruction';
  durationMinutes: string;
  temperature: string;
  speed: string;
  ingredientIds: string[];
}

const initialForm: StepForm = {
  description: '',
  type: 'instruction',
  durationMinutes: '',
  temperature: '',
  speed: '',
  ingredientIds: [],
};

export function StepEditor({ steps, ingredients, onChange }: StepEditorProps) {
  const [form, setForm] = useState<StepForm>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof StepForm, string>>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof StepForm, string>> = {};

    if (!form.description.trim()) {
      newErrors.description = 'Description is required';
    }

    const duration = parseInt(form.durationMinutes);
    if (!form.durationMinutes || isNaN(duration)) {
      newErrors.durationMinutes = 'Duration must be a valid number';
    } else {
      const durationValidation = validateStepDuration(duration);
      if (!durationValidation.valid) {
        newErrors.durationMinutes = durationValidation.error;
      }
    }

    if (form.type === 'cooking') {
      const temp = parseInt(form.temperature);
      const speed = parseInt(form.speed);
      
      if (!form.temperature || isNaN(temp) || !form.speed || isNaN(speed)) {
        if (!form.temperature || isNaN(temp)) {
          newErrors.temperature = 'Temperature must be a valid number';
        }
        if (!form.speed || isNaN(speed)) {
          newErrors.speed = 'Speed must be a valid number';
        }
      } else {
        const cookingValidation = validateCookingSettings(temp, speed);
        if (!cookingValidation.valid) {
          // Split the error message to assign to appropriate field
          if (cookingValidation.error?.includes('Temperature')) {
            newErrors.temperature = cookingValidation.error;
          } else if (cookingValidation.error?.includes('Speed')) {
            newErrors.speed = cookingValidation.error;
          } else {
            newErrors.temperature = cookingValidation.error;
          }
        }
      }
    }

    if (form.type === 'instruction') {
      if (form.ingredientIds.length === 0) {
        newErrors.ingredientIds = 'At least one ingredient is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddStep = () => {
    if (!validateForm()) return;

    const newStep: RecipeStep = {
      id: crypto.randomUUID(),
      description: form.description.trim(),
      type: form.type,
      durationMinutes: parseInt(form.durationMinutes),
    };

    if (form.type === 'cooking') {
      newStep.cookingSettings = {
        temperature: parseInt(form.temperature),
        speed: parseInt(form.speed),
      };
    } else {
      newStep.ingredientIds = form.ingredientIds;
    }

    onChange([...steps, newStep]);
    setForm(initialForm);
    setErrors({});
  };

  const handleRemoveStep = (id: string) => {
    onChange(steps.filter(step => step.id !== id));
  };

  const handleMoveStep = (index: number, direction: 'up' | 'down') => {
    const newSteps = [...steps];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    
    if (targetIndex >= 0 && targetIndex < newSteps.length) {
      [newSteps[index], newSteps[targetIndex]] = [newSteps[targetIndex], newSteps[index]];
      onChange(newSteps);
    }
  };

  const handleFormChange = (field: keyof StepForm, value: string | string[]) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const getIngredientName = (id: string) => {
    return ingredients.find(ing => ing.id === id)?.name || 'Unknown';
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Steps ({steps.length})
      </Typography>

      {/* Existing Steps */}
      {steps.length > 0 && (
        <>
          <Stack spacing={1} sx={{ mb: 3 }}>
            {steps.map((step, index) => (
              <Box
                key={step.id}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  p: 2,
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                }}
              >
                <Box sx={{ mr: 2, minWidth: 24 }}>
                  <Typography variant="body2" color="primary" fontWeight="bold">
                    {index + 1}
                  </Typography>
                </Box>
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body1" gutterBottom>
                    {step.description}
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                    <Chip
                      label={step.type}
                      size="small"
                      color={step.type === 'cooking' ? 'primary' : 'secondary'}
                      variant="outlined"
                    />
                    <Chip
                      label={`${step.durationMinutes} min`}
                      size="small"
                      variant="outlined"
                    />
                    {step.cookingSettings && (
                      <>
                        <Chip
                          label={`${step.cookingSettings.temperature}°C`}
                          size="small"
                          variant="outlined"
                        />
                        <Chip
                          label={`Speed ${step.cookingSettings.speed}`}
                          size="small"
                          variant="outlined"
                        />
                      </>
                    )}
                  </Box>
                  {step.ingredientIds && step.ingredientIds.length > 0 && (
                    <Typography variant="body2" color="text.secondary">
                      Ingredients: {step.ingredientIds.map(getIngredientName).join(', ')}
                    </Typography>
                  )}
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                  <IconButton
                    size="small"
                    onClick={() => handleMoveStep(index, 'up')}
                    disabled={index === 0}
                  >
                    <UpIcon />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => handleMoveStep(index, 'down')}
                    disabled={index === steps.length - 1}
                  >
                    <DownIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => handleRemoveStep(step.id)}
                    color="error"
                    size="small"
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Box>
            ))}
          </Stack>
          <Divider sx={{ mb: 3 }} />
        </>
      )}

      {/* Add New Step Form */}
      <Typography variant="subtitle1" gutterBottom>
        Add Step
      </Typography>
      <Stack spacing={2}>
        <TextField
          label="Step Description"
          value={form.description}
          onChange={(e) => handleFormChange('description', e.target.value)}
          error={!!errors.description}
          helperText={errors.description}
          multiline
          rows={2}
          fullWidth
          size="small"
        />
        
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Type</InputLabel>
            <Select
              value={form.type}
              onChange={(e) => handleFormChange('type', e.target.value)}
              label="Type"
            >
              <MenuItem value="instruction">Instruction</MenuItem>
              <MenuItem value="cooking">Cooking</MenuItem>
            </Select>
          </FormControl>
          
          <TextField
            label="Duration (minutes)"
            type="number"
            value={form.durationMinutes}
            onChange={(e) => handleFormChange('durationMinutes', e.target.value)}
            error={!!errors.durationMinutes}
            helperText={errors.durationMinutes}
            inputProps={{ min: 1 }}
            sx={{ flex: 1 }}
            size="small"
          />
        </Box>

        {form.type === 'cooking' && (
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              label="Temperature (°C)"
              type="number"
              value={form.temperature}
              onChange={(e) => handleFormChange('temperature', e.target.value)}
              error={!!errors.temperature}
              helperText={errors.temperature || '40-200°C'}
              inputProps={{ min: 40, max: 200 }}
              sx={{ flex: 1 }}
              size="small"
            />
            <TextField
              label="Speed"
              type="number"
              value={form.speed}
              onChange={(e) => handleFormChange('speed', e.target.value)}
              error={!!errors.speed}
              helperText={errors.speed || '1-5'}
              inputProps={{ min: 1, max: 5 }}
              sx={{ flex: 1 }}
              size="small"
            />
          </Box>
        )}

        {form.type === 'instruction' && (
          <FormControl size="small" error={!!errors.ingredientIds}>
            <InputLabel>Ingredients</InputLabel>
            <Select
              multiple
              value={form.ingredientIds}
              onChange={(e) => handleFormChange('ingredientIds', e.target.value as string[])}
              input={<OutlinedInput label="Ingredients" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((value) => (
                    <Chip key={value} label={getIngredientName(value)} size="small" />
                  ))}
                </Box>
              )}
              disabled={ingredients.length === 0}
            >
              {ingredients.map((ingredient) => (
                <MenuItem key={ingredient.id} value={ingredient.id}>
                  {ingredient.name}
                </MenuItem>
              ))}
            </Select>
            <FormHelperText>
              {errors.ingredientIds || 
               (ingredients.length === 0 ? 'Add ingredients first' : 'Select at least one ingredient')}
            </FormHelperText>
          </FormControl>
        )}

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddStep}
          sx={{ alignSelf: 'flex-start' }}
        >
          Add Step
        </Button>
      </Stack>
    </Paper>
  );
}