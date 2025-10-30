import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from '../../app/store';
import type { Recipe } from './types';
import { totalTimeMinutes, totalIngredients, complexityScore } from './recipesSlice';

// Base selectors
export const selectRecipes = (state: RootState) => state.recipes.recipes;
export const selectRecipesLoaded = (state: RootState) => state.recipes.loaded;

// Recipe by ID
export const selectRecipeById = createSelector(
  [selectRecipes, (_: RootState, recipeId: string) => recipeId],
  (recipes, recipeId) => recipes.find(recipe => recipe.id === recipeId)
);

// Favorite recipes
export const selectFavoriteRecipes = createSelector(
  [selectRecipes],
  (recipes) => recipes.filter(recipe => recipe.isFavorite === true)
);

// Recipes with derived data
export const selectRecipesWithMetadata = createSelector(
  [selectRecipes],
  (recipes) => recipes.map(recipe => ({
    ...recipe,
    totalTimeMinutes: totalTimeMinutes(recipe),
    totalIngredients: totalIngredients(recipe),
    complexityScore: complexityScore(recipe),
  }))
);

// Recipes by difficulty
export const selectRecipesByDifficulty = createSelector(
  [selectRecipes],
  (recipes) => {
    const grouped = recipes.reduce((acc, recipe) => {
      if (!acc[recipe.difficulty]) {
        acc[recipe.difficulty] = [];
      }
      acc[recipe.difficulty].push(recipe);
      return acc;
    }, {} as Record<string, Recipe[]>);
    
    return grouped;
  }
);

// Recipe statistics
export const selectRecipeStats = createSelector(
  [selectRecipes],
  (recipes) => ({
    total: recipes.length,
    favorites: recipes.filter(r => r.isFavorite === true).length,
    byDifficulty: {
      Easy: recipes.filter(r => r.difficulty === 'Easy').length,
      Medium: recipes.filter(r => r.difficulty === 'Medium').length,
      Hard: recipes.filter(r => r.difficulty === 'Hard').length,
    },
  })
);