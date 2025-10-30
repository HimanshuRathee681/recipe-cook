import { FormControl, InputLabel, Select, MenuItem, Chip, Box } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';
import type { Difficulty } from '../../features/recipes/types';

interface FiltersProps {
  selectedDifficulties: Difficulty[];
  onDifficultyChange: (difficulties: Difficulty[]) => void;
}

const difficulties: Difficulty[] = ['Easy', 'Medium', 'Hard'];

export function Filters({ selectedDifficulties, onDifficultyChange }: FiltersProps) {
  const handleChange = (event: SelectChangeEvent<Difficulty[]>) => {
    const value = event.target.value;
    onDifficultyChange(typeof value === 'string' ? value.split(',') as Difficulty[] : value);
  };

  return (
    <Box sx={{ minWidth: 200 }}>
      <FormControl fullWidth size="small">
        <InputLabel id="difficulty-filter-label">Filter by Difficulty</InputLabel>
        <Select
          labelId="difficulty-filter-label"
          multiple
          value={selectedDifficulties}
          onChange={handleChange}
          label="Filter by Difficulty"
          renderValue={(selected) => (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
              {selected.map((value) => (
                <Chip key={value} label={value} size="small" />
              ))}
            </Box>
          )}
        >
          {difficulties.map((difficulty) => (
            <MenuItem key={difficulty} value={difficulty}>
              {difficulty}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    </Box>
  );
}