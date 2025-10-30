import { IconButton, Tooltip } from '@mui/material';
import { Favorite, FavoriteBorder } from '@mui/icons-material';

interface FavoriteToggleProps {
  isFavorite?: boolean;
  onToggle: () => void;
  size?: 'small' | 'medium' | 'large';
  disabled?: boolean;
  tooltip?: {
    add?: string;
    remove?: string;
  };
}

export function FavoriteToggle({ 
  isFavorite = false, 
  onToggle, 
  size = 'medium',
  disabled = false,
  tooltip = {
    add: 'Add to favorites',
    remove: 'Remove from favorites'
  }
}: FavoriteToggleProps) {
  const tooltipText = isFavorite ? tooltip.remove : tooltip.add;
  
  return (
    <Tooltip title={tooltipText} arrow>
      <span>
        <IconButton
          onClick={onToggle}
          disabled={disabled}
          size={size}
          sx={{
            color: isFavorite ? '#e91e63' : 'action.active',
            '&:hover': {
              color: isFavorite ? '#c2185b' : '#e91e63',
              backgroundColor: isFavorite ? 'rgba(233, 30, 99, 0.04)' : 'rgba(233, 30, 99, 0.04)',
            },
            transition: 'color 0.2s ease-in-out',
          }}
          aria-label={tooltipText}
        >
          {isFavorite ? <Favorite /> : <FavoriteBorder />}
        </IconButton>
      </span>
    </Tooltip>
  );
}