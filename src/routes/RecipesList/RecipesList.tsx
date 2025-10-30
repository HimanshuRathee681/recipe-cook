import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Container,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  CardActions,
  Box,
  Stack,
  Chip,
} from '@mui/material';
import { Add as AddIcon, AccessTime as TimeIcon, Delete as DeleteIcon } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../app/hooks';
import { selectRecipesWithMetadata } from '../../features/recipes/selectors';
import { toggleFavorite, safeDeleteRecipe } from '../../features/recipes/recipesSlice';
import { DifficultyChip } from '../../components/DifficultyChip';
import { FavoriteToggle } from '../../components/FavoriteToggle';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { formatCookingTime, getDifficultyWeight } from '../../utils/formatting';
import { Filters } from './Filters';
import { Sorter } from './Sorter';
import type { SortOption } from './Sorter';
import type { Difficulty } from '../../features/recipes/types';

export function RecipesList() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const recipesWithMetadata = useAppSelector(selectRecipesWithMetadata);
  
  const [selectedDifficulties, setSelectedDifficulties] = useState<Difficulty[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>('title-asc');
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; recipeId: string; recipeTitle: string }>({
    open: false,
    recipeId: '',
    recipeTitle: ''
  });

  const filteredAndSortedRecipes = useMemo(() => {
    let filtered = recipesWithMetadata;

    // Filter by difficulty
    if (selectedDifficulties.length > 0) {
      filtered = filtered.filter(recipe => 
        selectedDifficulties.includes(recipe.difficulty)
      );
    }

    // Sort recipes
    const sorted = [...filtered].sort((a, b) => {
      switch (sortBy) {
        case 'title-asc':
          return a.title.localeCompare(b.title);
        case 'title-desc':
          return b.title.localeCompare(a.title);
        case 'time-asc':
          return a.totalTimeMinutes - b.totalTimeMinutes;
        case 'time-desc':
          return b.totalTimeMinutes - a.totalTimeMinutes;
        case 'difficulty-asc':
          return getDifficultyWeight(a.difficulty) - getDifficultyWeight(b.difficulty);
        case 'difficulty-desc':
          return getDifficultyWeight(b.difficulty) - getDifficultyWeight(a.difficulty);
        default:
          return 0;
      }
    });

    return sorted;
  }, [recipesWithMetadata, selectedDifficulties, sortBy]);

  const handleFavoriteToggle = (recipeId: string) => {
    dispatch(toggleFavorite(recipeId));
  };

  const handleRecipeClick = (recipeId: string) => {
    navigate(`/cook/${recipeId}`);
  };

  const handleDeleteClick = (recipeId: string, recipeTitle: string) => {
    setDeleteDialog({
      open: true,
      recipeId,
      recipeTitle
    });
  };

  const handleDeleteConfirm = () => {
    dispatch(safeDeleteRecipe(deleteDialog.recipeId));
    setDeleteDialog({ open: false, recipeId: '', recipeTitle: '' });
  };

  const handleDeleteCancel = () => {
    setDeleteDialog({ open: false, recipeId: '', recipeTitle: '' });
  };

  const handleCreateRecipe = () => {
    navigate('/create');
  };

  return (
    <Container maxWidth="lg" sx={{ py: 3 }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          My Recipes
        </Typography>
        
        <Stack 
          direction={{ xs: 'column', sm: 'row' }} 
          spacing={2} 
          sx={{ mb: 3 }}
          alignItems={{ xs: 'stretch', sm: 'center' }}
        >
          <Filters
            selectedDifficulties={selectedDifficulties}
            onDifficultyChange={setSelectedDifficulties}
          />
          <Sorter
            sortBy={sortBy}
            onSortChange={setSortBy}
          />
          <Box sx={{ ml: 'auto' }}>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={handleCreateRecipe}
              size="large"
            >
              Create Recipe
            </Button>
          </Box>
        </Stack>
      </Box>

      {filteredAndSortedRecipes.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Typography variant="h6" color="text.secondary" gutterBottom>
            {recipesWithMetadata.length === 0 
              ? "No recipes yet. Create your first recipe!" 
              : "No recipes match your filters."}
          </Typography>
          {recipesWithMetadata.length === 0 && (
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={handleCreateRecipe}
              sx={{ mt: 2 }}
            >
              Create Your First Recipe
            </Button>
          )}
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredAndSortedRecipes.map((recipe) => (
            <Grid key={recipe.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  cursor: 'pointer',
                  transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: (theme) => theme.shadows[4],
                  },
                }}
                onClick={() => handleRecipeClick(recipe.id)}
              >
                <CardContent sx={{ flexGrow: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                    <Typography variant="h6" component="h2" sx={{ flexGrow: 1, mr: 1 }}>
                      {recipe.title}
                    </Typography>
                    <Box onClick={(e) => e.stopPropagation()}>
                      <FavoriteToggle
                        isFavorite={recipe.isFavorite}
                        onToggle={() => handleFavoriteToggle(recipe.id)}
                        size="small"
                      />
                    </Box>
                  </Box>
                  
                  {recipe.cuisine && (
                    <Chip 
                      label={recipe.cuisine} 
                      size="small" 
                      variant="outlined" 
                      sx={{ mb: 1 }}
                    />
                  )}
                  
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 2 }}>
                    <DifficultyChip difficulty={recipe.difficulty} size="small" />
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <TimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {formatCookingTime(recipe.totalTimeMinutes)}
                      </Typography>
                    </Box>
                  </Stack>

                  <Typography variant="body2" color="text.secondary">
                    {recipe.totalIngredients} ingredient{recipe.totalIngredients !== 1 ? 's' : ''} • {recipe.steps.length} step{recipe.steps.length !== 1 ? 's' : ''}
                  </Typography>
                </CardContent>
                
                <CardActions sx={{ p: 2, pt: 0 }}>
                  <Button 
                    size="small" 
                    variant="outlined" 
                    sx={{ flexGrow: 1 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/cook/${recipe.id}`);
                    }}
                  >
                    Start Cooking
                  </Button>
                  <Button
                    size="small"
                    color="error"
                    startIcon={<DeleteIcon />}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteClick(recipe.id, recipe.title);
                    }}
                    sx={{ ml: 1 }}
                  >
                    Delete
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        open={deleteDialog.open}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Recipe"
        message={`Are you sure you want to delete "${deleteDialog.recipeTitle}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        severity="error"
      />
    </Container>
  );
}