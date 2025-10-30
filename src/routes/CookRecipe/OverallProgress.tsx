import { Box, Typography, LinearProgress, Stack } from '@mui/material';
import { AccessTime as TimeIcon } from '@mui/icons-material';
import { formatTime } from '../../features/session/timer';

interface OverallProgressProps {
  progressPercent: number;
  remainingSeconds: number;
  totalSeconds: number;
}

export function OverallProgress({
  progressPercent,
  remainingSeconds,
  totalSeconds,
}: OverallProgressProps) {


  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  };

  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" gutterBottom>
        Overall Progress
      </Typography>
      
      <Box sx={{ mb: 2 }}>
        <LinearProgress
          variant="determinate"
          value={Math.min(100, Math.max(0, progressPercent))}
          sx={{
            height: 8,
            borderRadius: 4,
            bgcolor: 'grey.200',
            '& .MuiLinearProgress-bar': {
              borderRadius: 4,
            },
          }}
          aria-valuenow={Math.round(Math.min(100, Math.max(0, progressPercent)))}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Overall recipe progress: ${Math.round(progressPercent)}% complete`}
        />
      </Box>
      
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <TimeIcon sx={{ color: 'text.secondary', fontSize: 20 }} />
          <Typography variant="body1" color="text.primary">
            Remaining: {formatTime(remainingSeconds)}
          </Typography>
        </Box>
        
        <Typography variant="h6" color="primary">
          {Math.round(progressPercent)}%
        </Typography>
      </Stack>
      
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
        Total duration: {formatDuration(totalSeconds)}
      </Typography>
    </Box>
  );
}