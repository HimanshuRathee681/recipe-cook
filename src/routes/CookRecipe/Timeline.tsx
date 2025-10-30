import { Box, Typography, List, ListItem, Chip } from '@mui/material';
import { CheckCircle, RadioButtonUnchecked, PlayCircle } from '@mui/icons-material';
import { formatTime } from '../../features/session/timer';
import { formatStepDescription } from '../../utils/formatting';
import type { RecipeStep } from '../../features/recipes/types';

interface TimelineProps {
  steps: RecipeStep[];
  currentStepIndex: number;
  completedStepIds: string[];
}

type StepStatus = 'completed' | 'current' | 'upcoming';

export function Timeline({ steps, currentStepIndex }: TimelineProps) {
  const getStepStatus = (stepIndex: number): StepStatus => {
    if (stepIndex < currentStepIndex) return 'completed';
    if (stepIndex === currentStepIndex) return 'current';
    return 'upcoming';
  };

  const getStatusIcon = (status: StepStatus) => {
    switch (status) {
      case 'completed':
        return <CheckCircle sx={{ color: 'success.main', fontSize: 20 }} />;
      case 'current':
        return <PlayCircle sx={{ color: 'primary.main', fontSize: 20 }} />;
      case 'upcoming':
        return <RadioButtonUnchecked sx={{ color: 'text.disabled', fontSize: 20 }} />;
    }
  };

  const formatStepTitle = (description: string): string => {
    return formatStepDescription(description, 50);
  };

  const formatDuration = (durationMinutes: number): string => {
    const durationSeconds = durationMinutes * 60;
    return formatTime(durationSeconds);
  };

  return (
    <Box>
      <Typography variant="h6" gutterBottom sx={{ px: 2, pt: 2 }}>
        Timeline
      </Typography>
      
      <List dense sx={{ px: 1 }}>
        {steps.map((step, index) => {
          const status = getStepStatus(index);
          
          return (
            <ListItem 
              key={step.id} 
              sx={{ 
                py: 0.75,
                px: 1.5,
                borderRadius: 1,
                mb: 0.5,
                backgroundColor: status === 'current' ? 'action.selected' : 'transparent',
                border: status === 'current' ? 1 : 0,
                borderColor: status === 'current' ? 'primary.main' : 'transparent',
                opacity: status === 'completed' ? 0.7 : 1,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', width: '100%', gap: 1.5 }}>
                {/* Status Icon */}
                <Box sx={{ flexShrink: 0 }}>
                  {getStatusIcon(status)}
                </Box>
                
                {/* Step Content */}
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  {/* Step Title - First 50 chars */}
                  <Typography
                    variant="body2"
                    fontWeight={status === 'current' ? 600 : status === 'completed' ? 400 : 500}
                    sx={{ 
                      color: status === 'completed' ? 'text.secondary' :
                             status === 'current' ? 'primary.main' : 
                             'text.primary',
                      mb: 0.25,
                      textDecoration: status === 'completed' ? 'line-through' : 'none',
                    }}
                  >
                    Step {index + 1}: {formatStepTitle(step.description)}
                  </Typography>
                  
                  {/* Step Type and Duration */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={step.type}
                      size="small"
                      variant="outlined"
                      color={step.type === 'cooking' ? 'primary' : 'secondary'}
                      sx={{ 
                        fontSize: '0.7rem',
                        height: 20,
                        opacity: status === 'completed' ? 0.6 : 1,
                      }}
                    />
                    <Typography 
                      variant="caption" 
                      sx={{ 
                        color: status === 'completed' ? 'text.disabled' :
                               status === 'current' ? 'primary.main' : 
                               'text.secondary',
                        fontWeight: status === 'current' ? 600 : 400,
                        fontFamily: 'monospace',
                      }}
                    >
                      {formatDuration(step.durationMinutes)}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </ListItem>
          );
        })}
      </List>
    </Box>
  );
}