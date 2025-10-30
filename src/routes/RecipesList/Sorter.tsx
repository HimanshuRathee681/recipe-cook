import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import type { SelectChangeEvent } from '@mui/material';

export type SortOption = 'time-asc' | 'time-desc' | 'title-asc' | 'title-desc' | 'difficulty-asc' | 'difficulty-desc';

interface SorterProps {
  sortBy: SortOption;
  onSortChange: (sortBy: SortOption) => void;
}

const sortOptions = [
  { value: 'title-asc', label: 'Title (A-Z)' },
  { value: 'title-desc', label: 'Title (Z-A)' },
  { value: 'time-asc', label: 'Time (Shortest)' },
  { value: 'time-desc', label: 'Time (Longest)' },
  { value: 'difficulty-asc', label: 'Difficulty (Easy first)' },
  { value: 'difficulty-desc', label: 'Difficulty (Hard first)' },
] as const;

export function Sorter({ sortBy, onSortChange }: SorterProps) {
  const handleChange = (event: SelectChangeEvent) => {
    onSortChange(event.target.value as SortOption);
  };

  return (
    <FormControl size="small" sx={{ minWidth: 180 }}>
      <InputLabel id="sort-select-label">Sort by</InputLabel>
      <Select
        labelId="sort-select-label"
        value={sortBy}
        onChange={handleChange}
        label="Sort by"
      >
        {sortOptions.map((option) => (
          <MenuItem key={option.value} value={option.value}>
            {option.label}
          </MenuItem>
        ))}
      </Select>
    </FormControl>
  );
}