import type { Recipe } from './types';

const STORAGE_KEY = 'recipes:v1';

/**
 * Check if localStorage is available
 */
function isLocalStorageAvailable(): boolean {
  try {
    const testKey = '__localStorage_test__';
    localStorage.setItem(testKey, 'test');
    localStorage.removeItem(testKey);
    return true;
  } catch {
    return false;
  }
}

/**
 * Load recipes from localStorage with error handling
 */
export function loadRecipesV1(): Recipe[] {
  try {
    if (!isLocalStorageAvailable()) {
      console.warn('localStorage is not available, using empty recipe list');
      return [];
    }

    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return [];
    }
    
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed)) {
      console.warn('Invalid recipes format in localStorage, returning empty array');
      return [];
    }
    
    // Enhanced validation - ensure each item has required Recipe properties with proper structure
    const validRecipes = parsed.filter((item): item is Recipe => {
      try {
        return (
          typeof item === 'object' &&
          item !== null &&
          typeof item.id === 'string' &&
          item.id.length > 0 &&
          typeof item.title === 'string' &&
          item.title.length > 0 &&
          typeof item.difficulty === 'string' &&
          ['Easy', 'Medium', 'Hard'].includes(item.difficulty) &&
          Array.isArray(item.ingredients) &&
          Array.isArray(item.steps) &&
          typeof item.createdAt === 'string' &&
          typeof item.updatedAt === 'string' &&
          // Validate ingredients have required structure
          item.ingredients.every((ing: unknown) => {
            const ingObj = ing as Record<string, unknown>;
            return typeof ing === 'object' &&
              ing !== null &&
              typeof ingObj.id === 'string' &&
              typeof ingObj.name === 'string' &&
              typeof ingObj.quantity === 'number' &&
              typeof ingObj.quantity === 'number' && ingObj.quantity > 0 &&
              typeof ingObj.unit === 'string';
          }) &&
          // Validate steps have required structure
          item.steps.every((step: unknown) => {
            const stepObj = step as Record<string, unknown>;
            return typeof step === 'object' &&
              step !== null &&
              typeof stepObj.id === 'string' &&
              typeof stepObj.description === 'string' &&
              ['cooking', 'instruction'].includes(stepObj.type as string) &&
              typeof stepObj.durationMinutes === 'number' &&
              typeof stepObj.durationMinutes === 'number' && stepObj.durationMinutes > 0;
          })
        );
      } catch {
        // If any validation throws an error, filter out this item
        return false;
      }
    });
    
    if (validRecipes.length !== parsed.length) {
      console.warn(`Filtered out ${parsed.length - validRecipes.length} invalid recipes`);
    }
    
    return validRecipes;
  } catch (error) {
    console.error('Error loading recipes from localStorage:', error);
    return [];
  }
}

/**
 * Save recipes to localStorage
 */
export function saveRecipesV1(recipes: Recipe[]): void {
  try {
    if (!isLocalStorageAvailable()) {
      console.warn('localStorage is not available, cannot save recipes');
      return;
    }
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(recipes));
  } catch (error) {
    console.error('Error saving recipes to localStorage:', error);
  }
}