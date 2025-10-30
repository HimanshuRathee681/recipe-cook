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
} from '@mui/material';
import { Add as AddIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { validateIngredientQuantity } from '../../features/recipes/validation';
import type { Ingredient } from '../../features/recipes/types';

interface IngredientEditorProps {
  ingredients: Ingredient[];
  onChange: (ingredients: Ingredient[]) => void;
}

interface IngredientForm {
  name: string;
  quantity: string;
  unit: string;
}

const initialForm: IngredientForm = {
  name: '',
  quantity: '',
  unit: '',
};

export function IngredientEditor({ ingredients, onChange }: IngredientEditorProps) {
  const [form, setForm] = useState<IngredientForm>(initialForm);
  const [errors, setErrors] = useState<Partial<IngredientForm>>({});

  const validateForm = (): boolean => {
    const newErrors: Partial<IngredientForm> = {};

    if (!form.name.trim()) {
      newErrors.name = 'Name is required';
    }

    const quantity = parseFloat(form.quantity);
    if (!form.quantity || isNaN(quantity)) {
      newErrors.quantity = 'Quantity must be a valid number';
    } else {
      const quantityValidation = validateIngredientQuantity(quantity);
      if (!quantityValidation.valid) {
        newErrors.quantity = quantityValidation.error;
      }
    }

    if (!form.unit.trim()) {
      newErrors.unit = 'Unit is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleAddIngredient = () => {
    if (!validateForm()) return;

    const newIngredient: Ingredient = {
      id: crypto.randomUUID(),
      name: form.name.trim(),
      quantity: parseFloat(form.quantity),
      unit: form.unit.trim(),
    };

    onChange([...ingredients, newIngredient]);
    setForm(initialForm);
    setErrors({});
  };

  const handleRemoveIngredient = (id: string) => {
    onChange(ingredients.filter(ingredient => ingredient.id !== id));
  };

  const handleFormChange = (field: keyof IngredientForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Paper sx={{ p: 3 }}>
      <Typography variant="h6" gutterBottom>
        Ingredients ({ingredients.length})
      </Typography>

      {/* Existing Ingredients */}
      {ingredients.length > 0 && (
        <>
          <Stack spacing={1} sx={{ mb: 3 }}>
            {ingredients.map((ingredient) => (
              <Box
                key={ingredient.id}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 2,
                  bgcolor: 'grey.50',
                  borderRadius: 1,
                }}
              >
                <Box sx={{ flexGrow: 1 }}>
                  <Typography variant="body1">
                    {ingredient.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {ingredient.quantity} {ingredient.unit}
                  </Typography>
                </Box>
                <IconButton
                  onClick={() => handleRemoveIngredient(ingredient.id)}
                  color="error"
                  size="small"
                >
                  <DeleteIcon />
                </IconButton>
              </Box>
            ))}
          </Stack>
          <Divider sx={{ mb: 3 }} />
        </>
      )}

      {/* Add New Ingredient Form */}
      <Typography variant="subtitle1" gutterBottom>
        Add Ingredient
      </Typography>
      <Stack spacing={2}>
        <TextField
          label="Ingredient Name"
          value={form.name}
          onChange={(e) => handleFormChange('name', e.target.value)}
          error={!!errors.name}
          helperText={errors.name}
          fullWidth
          size="small"
        />
        <Box sx={{ display: 'flex', gap: 2 }}>
          <TextField
            label="Quantity"
            type="number"
            value={form.quantity}
            onChange={(e) => handleFormChange('quantity', e.target.value)}
            error={!!errors.quantity}
            helperText={errors.quantity}
            inputProps={{ min: 0, step: 0.1 }}
            sx={{ flex: 1 }}
            size="small"
          />
          <TextField
            label="Unit"
            value={form.unit}
            onChange={(e) => handleFormChange('unit', e.target.value)}
            error={!!errors.unit}
            helperText={errors.unit}
            placeholder="g, ml, pcs, cups..."
            sx={{ flex: 1 }}
            size="small"
          />
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAddIngredient}
          sx={{ alignSelf: 'flex-start' }}
        >
          Add Ingredient
        </Button>
      </Stack>
    </Paper>
  );
}