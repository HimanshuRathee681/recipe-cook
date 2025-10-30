/**
 * Utility functions for text formatting and common operations
 */

/**
 * Truncate description for timeline display
 * @param description - Full step description
 * @param maxLength - Maximum characters to show (default: 50)
 * @returns Truncated description with ellipsis if needed
 */
export function formatStepDescription(description: string, maxLength: number = 50): string {
  if (!description) return '';
  
  const trimmed = description.trim();
  if (trimmed.length <= maxLength) {
    return trimmed;
  }
  
  // Find the last space within the limit to avoid cutting words
  const truncated = trimmed.substring(0, maxLength);
  const lastSpaceIndex = truncated.lastIndexOf(' ');
  
  // If there's a space within reasonable range, cut there
  if (lastSpaceIndex > maxLength * 0.75) {
    return truncated.substring(0, lastSpaceIndex) + '...';
  }
  
  // Otherwise, cut at exact limit
  return truncated + '...';
}

/**
 * Format recipe title for display with length limit
 * @param title - Recipe title
 * @param maxLength - Maximum characters (default: 30)
 * @returns Formatted title
 */
export function formatRecipeTitle(title: string, maxLength: number = 30): string {
  if (!title) return '';
  
  const trimmed = title.trim();
  if (trimmed.length <= maxLength) {
    return trimmed;
  }
  
  return trimmed.substring(0, maxLength - 3) + '...';
}

/**
 * Capitalize first letter of each word
 * @param text - Input text
 * @returns Title cased text
 */
export function toTitleCase(text: string): string {
  if (!text) return '';
  
  return text
    .toLowerCase()
    .split(' ')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Generate a short ID for recipes/ingredients/steps
 * @param prefix - Optional prefix for the ID
 * @returns Short random ID
 */
export function generateShortId(prefix?: string): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  
  return prefix ? `${prefix}_${result}` : result;
}

/**
 * Format total cooking time in minutes to human-readable format
 * @param minutes - Total minutes
 * @returns Formatted time string (e.g., "1h 30m", "45m")
 */
export function formatCookingTime(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
}

/**
 * Get numeric weight for difficulty sorting
 * @param difficulty - Recipe difficulty level
 * @returns Numeric weight for sorting
 */
export function getDifficultyWeight(difficulty: 'Easy' | 'Medium' | 'Hard'): number {
  switch (difficulty) {
    case 'Easy': return 1;
    case 'Medium': return 2;
    case 'Hard': return 3;
    default: return 0;
  }
}