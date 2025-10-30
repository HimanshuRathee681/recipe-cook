import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Paper,
  Box,
  Stack,

  Alert,
} from '@mui/material';
import { Save as SaveIcon, ArrowBack as BackIcon } from '@mui/icons-material';
import { useAppDispatch } from '../../app/hooks';
import { addRecipe } from '../../features/recipes/recipesSlice';
import { showSnackbar } from '../../features/snackbar/snackbarSlice';
import { totalTimeMinutes, totalIngredients, complexityScore } from '../../features/recipes/recipesSlice';
import { validateRecipe, validateTitle, validateIngredients, validateSteps } from '../../features/recipes/validation';
import { IngredientEditor } from './IngredientEditor';
import { StepEditor } from './StepEditor';
import type { Recipe, Difficulty, Ingredient, RecipeStep } from '../../features/recipes/types';

interface CreateRecipeForm {
  title: string;
  cuisine: string;
  difficulty: Difficulty;
}

export function CreateRecipe() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [form, setForm] = useState<CreateRecipeForm>({
    title: '',
    cuisine: '',
    difficulty: 'Easy',
  });

  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [steps, setSteps] = useState<RecipeStep[]>([]);
  const [errors, setErrors] = useState<Partial<CreateRecipeForm>>({});
  const [ingredientsError, setIngredientsError] = useState<string>('');
  const [stepsError, setStepsError] = useState<string>('');

  // Derived fields for preview
  const previewRecipe: Partial<Recipe> = {
    title: form.title,
    cuisine: form.cuisine || undefined,
    difficulty: form.difficulty,
    ingredients,
    steps,
  };

  const derivedStats = {
    totalTime: ingredients.length > 0 && steps.length > 0 ? totalTimeMinutes(previewRecipe as Recipe) : 0,
    totalIngredients: totalIngredients(previewRecipe as Recipe),
    complexityScore: ingredients.length > 0 && steps.length > 0 ? complexityScore(previewRecipe as Recipe) : 0,
  };

  const validateAllFields = useCallback((): void => {
    const newErrors: Partial<CreateRecipeForm> = {};

    // Validate title
    const titleValidation = validateTitle(form.title);
    if (!titleValidation.valid) {
      newErrors.title = titleValidation.error;
    }

    // Validate ingredients
    const ingredientsValidation = validateIngredients(ingredients);
    setIngredientsError(ingredientsValidation.valid ? '' : ingredientsValidation.error || '');

    // Validate steps
    const stepsValidation = validateSteps(steps, ingredients);
    setStepsError(stepsValidation.valid ? '' : stepsValidation.error || '');

    setErrors(newErrors);
  }, [form.title, ingredients, steps]);

  const validateForm = (): boolean => {
    validateAllFields();
    return !errors.title && !ingredientsError && !stepsError;
  };

  const canSave = (): boolean => {
    // Create a temporary recipe object for validation
    const tempRecipe: Recipe = {
      id: 'temp',
      title: form.title,
      cuisine: form.cuisine,
      difficulty: form.difficulty,
      ingredients,
      steps,
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const validation = validateRecipe(tempRecipe);
    return validation.valid;
  };

  const handleSave = () => {
    if (!validateForm() || !canSave()) {
      return;
    }

    const newRecipe: Recipe = {
      id: crypto.randomUUID(),
      title: form.title.trim(),
      cuisine: form.cuisine.trim() || undefined,
      difficulty: form.difficulty,
      ingredients,
      steps,
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    dispatch(addRecipe(newRecipe));
    
    // Show success snackbar
    dispatch(showSnackbar({
      message: `Recipe "${newRecipe.title}" saved successfully!`,
      severity: 'success',
    }));

    // Navigate back to recipes list
    navigate('/recipes');
  };

  const handleFormChange = (field: keyof CreateRecipeForm, value: string | Difficulty) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleBack = () => {
    navigate('/recipes');
  };

  // Validate form whenever ingredients, steps, or form fields change
  useEffect(() => {
    validateAllFields();
  }, [validateAllFields]);

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Button
          startIcon={<BackIcon />}
          onClick={handleBack}
          sx={{ mb: 2 }}
        >
          Back to Recipes
        </Button>
        
        <Typography variant="h4" component="h1" gutterBottom>
          Create New Recipe
        </Typography>
      </Box>

      <Stack spacing={4}>
        {/* Basic Info */}
        <Paper sx={{ p: 3 }}>
          <Typography variant="h6" gutterBottom>
            Basic Information
          </Typography>
          <Stack spacing={2}>
            <TextField
              label="Recipe Title"
              value={form.title}
              onChange={(e) => handleFormChange('title', e.target.value)}
              error={!!errors.title}
              helperText={errors.title || 'Minimum 3 characters'}
              fullWidth
              required
            />
            
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField
                label="Cuisine (Optional)"
                value={form.cuisine}
                onChange={(e) => handleFormChange('cuisine', e.target.value)}
                placeholder="Italian, Asian, Mexican..."
                sx={{ flex: 1 }}
              />
              
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Difficulty</InputLabel>
                <Select
                  value={form.difficulty}
                  onChange={(e) => handleFormChange('difficulty', e.target.value as Difficulty)}
                  label="Difficulty"
                >
                  <MenuItem value="Easy">Easy</MenuItem>
                  <MenuItem value="Medium">Medium</MenuItem>
                  <MenuItem value="Hard">Hard</MenuItem>
                </Select>
              </FormControl>
            </Box>
          </Stack>
        </Paper>

        {/* Derived Stats Preview */}
        <Paper sx={{ p: 3, bgcolor: 'primary.50' }}>
          <Typography variant="h6" gutterBottom>
            Recipe Statistics
          </Typography>
          <Box sx={{ display: 'flex', gap: 4 }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Total Time
              </Typography>
              <Typography variant="h6">
                {derivedStats.totalTime > 0 ? `${derivedStats.totalTime} min` : '—'}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Ingredients
              </Typography>
              <Typography variant="h6">
                {derivedStats.totalIngredients}
              </Typography>
            </Box>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Complexity Score
              </Typography>
              <Typography variant="h6">
                {derivedStats.complexityScore > 0 ? derivedStats.complexityScore : '—'}
              </Typography>
            </Box>
          </Box>
        </Paper>

        {/* Ingredients Editor */}
        <IngredientEditor
          ingredients={ingredients}
          onChange={setIngredients}
        />
        {ingredientsError && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {ingredientsError}
          </Alert>
        )}

        {/* Steps Editor */}
        <StepEditor
          steps={steps}
          ingredients={ingredients}
          onChange={setSteps}
        />
        {stepsError && (
          <Alert severity="error" sx={{ mt: 1 }}>
            {stepsError}
          </Alert>
        )}

        {/* Save Section */}
        <Paper sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="h6" gutterBottom>
                Save Recipe
              </Typography>
              {!canSave() && (
                <Alert severity="warning" sx={{ mt: 1 }}>
                  Please fix all validation errors before saving the recipe.
                </Alert>
              )}
            </Box>
            
            <Button
              variant="contained"
              size="large"
              startIcon={<SaveIcon />}
              onClick={handleSave}
              disabled={!canSave()}
            >
              Save Recipe
            </Button>
          </Box>
        </Paper>
      </Stack>

    </Container>
  );
}