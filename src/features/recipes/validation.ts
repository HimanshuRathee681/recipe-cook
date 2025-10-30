import type { Recipe, Ingredient, RecipeStep } from './types';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface FieldValidationResult {
  valid: boolean;
  error?: string;
}

export function validateRecipe(recipe: Recipe): ValidationResult {
  const errors: string[] = [];

  // Validate title
  if (!recipe.title || recipe.title.trim().length < 3) {
    errors.push('Title must be at least 3 characters long');
  }

  // Validate difficulty
  if (!recipe.difficulty) {
    errors.push('Difficulty level must be selected');
  }

  // Validate ingredients
  if (!recipe.ingredients || recipe.ingredients.length === 0) {
    errors.push('Recipe must have at least 1 ingredient');
  } else {
    const validIngredients = recipe.ingredients.filter(ing => ing.quantity > 0);
    if (validIngredients.length === 0) {
      errors.push('At least one ingredient must have quantity greater than 0');
    }
  }

  // Validate steps
  if (!recipe.steps || recipe.steps.length === 0) {
    errors.push('Recipe must have at least 1 step');
  } else {
    recipe.steps.forEach((step, index) => {
      // Validate step duration
      if (step.durationMinutes <= 0) {
        errors.push(`Step ${index + 1}: Duration must be greater than 0 minutes`);
      }

      // Validate step type-specific requirements
      if (step.type === 'cooking') {
        if (!step.cookingSettings) {
          errors.push(`Step ${index + 1}: Cooking settings are required for cooking steps`);
        } else {
          const { temperature, speed } = step.cookingSettings;
          if (temperature < 40 || temperature > 200) {
            errors.push(`Step ${index + 1}: Temperature must be between 40°C and 200°C`);
          }
          if (speed < 1 || speed > 5) {
            errors.push(`Step ${index + 1}: Speed level must be between 1 and 5`);
          }
        }
      } else if (step.type === 'instruction') {
        if (!step.ingredientIds || step.ingredientIds.length === 0) {
          errors.push(`Step ${index + 1}: Instruction steps must reference at least 1 ingredient`);
        } else {
          // Check if all referenced ingredient IDs exist in the recipe
          const recipeIngredientIds = new Set(recipe.ingredients.map(ing => ing.id));
          const invalidIds = step.ingredientIds.filter(id => !recipeIngredientIds.has(id));
          if (invalidIds.length > 0) {
            errors.push(`Step ${index + 1}: References non-existent ingredient(s): ${invalidIds.join(', ')}`);
          }
        }
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

// Individual field validators for inline validation
export function validateTitle(title: string): FieldValidationResult {
  if (!title || title.trim().length < 3) {
    return {
      valid: false,
      error: 'Title must be at least 3 characters long',
    };
  }
  return { valid: true };
}

export function validateIngredients(ingredients: Ingredient[]): FieldValidationResult {
  if (!ingredients || ingredients.length === 0) {
    return {
      valid: false,
      error: 'Recipe must have at least 1 ingredient',
    };
  }

  const validIngredients = ingredients.filter(ing => ing.quantity > 0);
  if (validIngredients.length === 0) {
    return {
      valid: false,
      error: 'At least one ingredient must have quantity greater than 0',
    };
  }

  return { valid: true };
}

export function validateSteps(steps: RecipeStep[], ingredients: Ingredient[]): FieldValidationResult {
  if (!steps || steps.length === 0) {
    return {
      valid: false,
      error: 'Recipe must have at least 1 step',
    };
  }

  const recipeIngredientIds = new Set(ingredients.map(ing => ing.id));

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    
    if (step.durationMinutes <= 0) {
      return {
        valid: false,
        error: `Step ${i + 1}: Duration must be greater than 0 minutes`,
      };
    }

    if (step.type === 'cooking') {
      if (!step.cookingSettings) {
        return {
          valid: false,
          error: `Step ${i + 1}: Cooking settings are required for cooking steps`,
        };
      }
      
      const { temperature, speed } = step.cookingSettings;
      if (temperature < 40 || temperature > 200) {
        return {
          valid: false,
          error: `Step ${i + 1}: Temperature must be between 40°C and 200°C`,
        };
      }
      
      if (speed < 1 || speed > 5) {
        return {
          valid: false,
          error: `Step ${i + 1}: Speed level must be between 1 and 5`,
        };
      }
    } else if (step.type === 'instruction') {
      if (!step.ingredientIds || step.ingredientIds.length === 0) {
        return {
          valid: false,
          error: `Step ${i + 1}: Instruction steps must reference at least 1 ingredient`,
        };
      }
      
      const invalidIds = step.ingredientIds.filter(id => !recipeIngredientIds.has(id));
      if (invalidIds.length > 0) {
        return {
          valid: false,
          error: `Step ${i + 1}: References non-existent ingredient(s)`,
        };
      }
    }
  }

  return { valid: true };
}

export function validateIngredientQuantity(quantity: number): FieldValidationResult {
  if (quantity <= 0) {
    return {
      valid: false,
      error: 'Quantity must be greater than 0',
    };
  }
  return { valid: true };
}

export function validateStepDuration(duration: number): FieldValidationResult {
  if (duration <= 0) {
    return {
      valid: false,
      error: 'Duration must be greater than 0 minutes',
    };
  }
  return { valid: true };
}

export function validateCookingSettings(temperature: number, speed: number): FieldValidationResult {
  if (temperature < 40 || temperature > 200) {
    return {
      valid: false,
      error: 'Temperature must be between 40°C and 200°C',
    };
  }
  
  if (speed < 1 || speed > 5) {
    return {
      valid: false,
      error: 'Speed level must be between 1 and 5',
    };
  }
  
  return { valid: true };
}