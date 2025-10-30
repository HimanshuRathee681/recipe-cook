import { Chip } from '@mui/material';
import type { Difficulty } from '../features/recipes/types';

interface DifficultyChipProps {
  difficulty: Difficulty;
  size?: 'small' | 'medium';
  variant?: 'filled' | 'outlined';
}

const difficultyColors = {
  Easy: { color: '#4caf50', bg: '#e8f5e8' },
  Medium: { color: '#ff9800', bg: '#fff3e0' },
  Hard: { color: '#f44336', bg: '#ffebee' },
} as const;

export function DifficultyChip({ 
  difficulty, 
  size = 'medium', 
  variant = 'filled' 
}: DifficultyChipProps) {
  const colors = difficultyColors[difficulty];
  
  return (
    <Chip
      label={difficulty}
      size={size}
      variant={variant}
      sx={{
        backgroundColor: variant === 'filled' ? colors.bg : 'transparent',
        color: colors.color,
        borderColor: variant === 'outlined' ? colors.color : undefined,
        fontWeight: 500,
        '& .MuiChip-label': {
          fontSize: size === 'small' ? '0.75rem' : '0.875rem',
        },
      }}
    />
  );
}