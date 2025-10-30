/**
 * Recipe difficulty levels
 */
export type Difficulty = 'Easy' | 'Medium' | 'Hard';

/**
 * Recipe ingredient with quantity and unit
 */
export type Ingredient = {
  id: string;
  name: string;
  quantity: number; // > 0
  unit: string; // 'g', 'ml', 'pcs', etc.
};

/**
 * Cooking settings for temperature and speed
 */
export type CookSettings = {
  temperature: number; // 40–200
  speed: number; // 1–5
};

/**
 * Individual step in a recipe with cooking settings or ingredient instructions
 */
export type RecipeStep = {
  id: string;
  description: string;
  type: 'cooking' | 'instruction';
  durationMinutes: number; // integer > 0 (both types)
  cookingSettings?: CookSettings; // REQUIRED if type='cooking'; disallowed if 'instruction'
  ingredientIds?: string[]; // REQUIRED if type='instruction'; disallowed if 'cooking'
};

/**
 * Complete recipe with ingredients and cooking steps
 */
export type Recipe = {
  id: string;
  title: string;
  cuisine?: string;
  difficulty: Difficulty;
  ingredients: Ingredient[]; // steps reference by ingredientIds
  steps: RecipeStep[]; // linear, ordered sequence for cooking
  isFavorite?: boolean;
  createdAt: string;
  updatedAt: string;
};