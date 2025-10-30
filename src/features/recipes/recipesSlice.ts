import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Recipe, Difficulty } from './types';
import { loadRecipesV1, saveRecipesV1 } from './storage';
import { showSnackbar } from '../snackbar/snackbarSlice';
import type { RootState } from '../../app/store';

/**
 * Recipes slice state
 */
type RecipesState = {
  recipes: Recipe[];
  loaded: boolean;
};

const initialState: RecipesState = {
  recipes: loadRecipesV1(),
  loaded: true,
};

/**
 * Safe delete thunk that checks for active session before deleting
 */
export const safeDeleteRecipe = createAsyncThunk<
  void,
  string,
  { state: RootState }
>(
  'recipes/safeDeleteRecipe',
  async (recipeId, { getState, dispatch }) => {
    const state = getState();
    const activeRecipeId = state.session.activeRecipeId;
    
    // Guard: Prevent deleting active recipe
    if (activeRecipeId === recipeId) {
      dispatch(showSnackbar({
        message: 'Cannot delete recipe while cooking session is active. Please stop the session first.',
        severity: 'error',
      }));
      return;
    }
    
    // Safe to delete
    dispatch(deleteRecipe(recipeId));
    dispatch(showSnackbar({
      message: 'Recipe deleted successfully',
      severity: 'success',
    }));
  }
);

/**
 * Safe update thunk that warns about editing active recipe
 */
export const safeUpdateRecipe = createAsyncThunk<
  void,
  Recipe,
  { state: RootState }
>(
  'recipes/safeUpdateRecipe',
  async (recipe, { getState, dispatch }) => {
    const state = getState();
    const activeRecipeId = state.session.activeRecipeId;
    
    // Warning for editing active recipe (allow but warn)
    if (activeRecipeId === recipe.id) {
      dispatch(showSnackbar({
        message: 'Warning: You are editing a recipe with an active cooking session. Changes may affect your current session.',
        severity: 'warning',
      }));
    }
    
    // Always allow update
    dispatch(updateRecipe(recipe));
    dispatch(showSnackbar({
      message: 'Recipe updated successfully',
      severity: 'success',
    }));
  }
);

const recipesSlice = createSlice({
  name: 'recipes',
  initialState,
  reducers: {
    addRecipe: (state, action: PayloadAction<Recipe>) => {
      state.recipes.push(action.payload);
      saveRecipesV1(state.recipes);
    },
    updateRecipe: (state, action: PayloadAction<Recipe>) => {
      const index = state.recipes.findIndex(recipe => recipe.id === action.payload.id);
      if (index !== -1) {
        state.recipes[index] = action.payload;
        saveRecipesV1(state.recipes);
      }
    },
    toggleFavorite: (state, action: PayloadAction<string>) => {
      const recipe = state.recipes.find(recipe => recipe.id === action.payload);
      if (recipe) {
        recipe.isFavorite = !recipe.isFavorite;
        recipe.updatedAt = new Date().toISOString();
        saveRecipesV1(state.recipes);
      }
    },
    deleteRecipe: (state, action: PayloadAction<string>) => {
      const recipeId = action.payload;
      const index = state.recipes.findIndex(recipe => recipe.id === recipeId);
      if (index !== -1) {
        state.recipes.splice(index, 1);
        saveRecipesV1(state.recipes);
      }
    },
  },
});

export const { addRecipe, updateRecipe, toggleFavorite, deleteRecipe } = recipesSlice.actions;

// Derived helper functions (pure)
/**
 * Calculate total cooking time in minutes
 */
export function totalTimeMinutes(recipe: Recipe): number {
  return recipe.steps.reduce((sum, step) => sum + step.durationMinutes, 0);
}

/**
 * Get total number of ingredients
 */
export function totalIngredients(recipe: Recipe): number {
  return recipe.ingredients.length;
}

/**
 * Calculate complexity score based on difficulty and step count
 */
export function complexityScore(recipe: Recipe): number {
  const base: Record<Difficulty, number> = {
    Easy: 1,
    Medium: 2,
    Hard: 3,
  };
  return base[recipe.difficulty] * recipe.steps.length;
}

export default recipesSlice.reducer;