# Recipe Cook - Interactive Cooking Assistant

A comprehensive recipe management and cooking application built with React 18, TypeScript, Redux Toolkit, React Router v6+, and Material-UI v5.

## Features

- **Recipe Management**: Create, edit, delete, and organize recipes with full CRUD operations
- **Interactive Cooking**: Step-by-step guided cooking with timers and progress tracking  
- **Session Management**: Single active cooking session with pause/resume capabilities
- **Smart Validation**: Comprehensive form validation without external dependencies
- **Accessibility**: Full keyboard navigation and screen reader support
- **Persistent Storage**: Recipes saved to localStorage with error handling
- **Global Notifications**: Toast messages for user feedback and error handling
- **Responsive Design**: Mobile-friendly interface with touch-optimized controls

## Tech Stack

- **Frontend**: React 18 with TypeScript (strict mode)
- **State Management**: Redux Toolkit with typed hooks
- **Routing**: React Router v6+ with navigation guards
- **UI Library**: Material-UI v5 with custom theme
- **Build Tool**: Vite with HMR and ESLint
- **Storage**: localStorage with fallback handling

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Architecture

### State Management
- **Recipes Slice**: CRUD operations, favorites, and persistence
- **Session Slice**: Active cooking session with timer management
- **Snackbar Slice**: Global notification system

### Key Components
- **RecipesList**: Browse, filter, and sort recipes
- **CreateRecipe**: Form-based recipe creation with validation
- **CookRecipe**: Interactive cooking interface with timeline
- **MiniPlayer**: Global cooking controls visible across routes

### Utilities
- **Formatting**: Centralized text and time formatting functions
- **Validation**: Comprehensive recipe validation helpers
- **Storage**: localStorage operations with error handling

## Manual QA Checklist

### 🧮 Derived Fields Validation

#### Recipe Metadata Calculations
- [ ] **Total Time**: `prepTimeMinutes + cookTimeMinutes` displays correctly in recipe cards
- [ ] **Ingredients Count**: Recipe cards show accurate ingredient count (e.g., "5 ingredients")
- [ ] **Complexity Score**: Derived from difficulty + ingredient count + step count
  - Easy (1) + 3 ingredients + 4 steps = Low complexity
  - Hard (3) + 8 ingredients + 12 steps = High complexity
- [ ] **Step Duration**: Individual step times sum to total cook time
- [ ] **Progress Calculations**: Current step / total steps percentage matches UI

#### Real-time Updates
- [ ] Editing recipe immediately updates derived fields in UI
- [ ] Adding/removing ingredients updates count instantly
- [ ] Modifying step durations recalculates total time

### 🛡️ Builder Validations & Type Constraints

#### Recipe Creation Form
- [ ] **Title**: 3-100 characters, required, trims whitespace
- [ ] **Description**: 10-500 characters, required
- [ ] **Prep Time**: 1-480 minutes (8 hours max), integer only
- [ ] **Cook Time**: 1-480 minutes, integer only  
- [ ] **Difficulty**: Required selection from Easy/Medium/Hard
- [ ] **Servings**: 1-20 people, integer only

#### Ingredients Validation
- [ ] **Minimum**: At least 1 ingredient required
- [ ] **Maximum**: 50 ingredients limit enforced
- [ ] **Name**: 2-100 characters, required, no duplicates
- [ ] **Amount**: Positive numbers only, supports decimals
- [ ] **Unit**: Optional, 1-20 characters

#### Steps Validation
- [ ] **Minimum**: At least 1 step required
- [ ] **Maximum**: 50 steps limit enforced
- [ ] **Description**: 10-1000 characters, required
- [ ] **Duration**: 1-120 minutes per step, integer only
- [ ] **Step Order**: Automatically numbered, maintains sequence

#### Type Safety Checks
- [ ] Form prevents submission with invalid data
- [ ] TypeScript errors for incorrect prop types
- [ ] Runtime validation matches TypeScript interfaces

### ⏯️ Start, Pause/Resume, STOP Semantics

#### Session Lifecycle
- [ ] **Start**: Creates new session, begins timer, shows mini player
- [ ] **Pause**: Stops timer, preserves current step and elapsed time
- [ ] **Resume**: Continues from exact pause point, restarts timer
- [ ] **Stop**: Ends session, clears all state, hides mini player
- [ ] **Complete**: Auto-stops when last step finishes

#### Last Step End Behavior
- [ ] Timer reaches 0:00 on final step
- [ ] Session automatically completes
- [ ] Success toast: "Recipe completed! Great job!"
- [ ] Mini player disappears
- [ ] Navigate to recipes list or stay on completion screen

#### State Persistence
- [ ] Active session survives page refresh (memory only)
- [ ] Paused sessions maintain exact elapsed time
- [ ] Step progress preserved across pause/resume cycles

### ⏱️ Progress & Countdown Verification

#### Per-Step Progress Formula
```
stepProgress = elapsedSeconds / stepDurationSeconds
```
- [ ] **0% at start**: Fresh step shows 0% progress
- [ ] **50% at midpoint**: Half elapsed time = 50% progress  
- [ ] **100% at completion**: Step duration reached = 100% progress
- [ ] **Progress bar visual**: Smooth animation, color changes

#### Overall Session Progress Formula
```
overallProgress = (completedSteps + currentStepProgress) / totalSteps
```
- [ ] **Multi-step accuracy**: 2/5 steps + 50% current = 50% overall
- [ ] **Single step recipe**: Progress matches step progress exactly
- [ ] **Completed steps**: Count correctly toward overall progress

#### Countdown Timer Behavior
- [ ] **Updates every second**: Visual countdown decrements smoothly
- [ ] **Format accuracy**: MM:SS format (e.g., 05:30, 00:15)
- [ ] **Drift compensation**: Uses `Date.now()` for accuracy
- [ ] **Negative time handling**: Never shows negative countdown
- [ ] **Zero behavior**: Shows 0:00 then auto-advances

#### Timeline Visual Updates
- [ ] **Completed steps**: Green checkmark, solid progress
- [ ] **Current step**: Orange/blue progress bar, pulsing indicator
- [ ] **Pending steps**: Gray, no progress indication
- [ ] **Step transitions**: Smooth animation between states

### 🚀 Auto-Advance Behavior

#### Step Completion Triggers
- [ ] **Timer reaches zero**: Automatically moves to next step
- [ ] **Manual advance**: Next button works at any time
- [ ] **Last step**: Auto-completes entire session
- [ ] **No skipping back**: Previous step button disabled during cooking

#### Auto-Advance Visual Feedback
- [ ] **3-second countdown**: "Next step in 3...2...1..."
- [ ] **Step transition animation**: Smooth scroll to next step
- [ ] **Audio/visual cue**: Brief highlight on new active step
- [ ] **Progress update**: Timeline immediately reflects new state

#### Edge Cases
- [ ] **Zero-duration steps**: Immediately advance (should not exist due to validation)
- [ ] **Network issues**: Timer continues locally, no server dependency
- [ ] **Tab switching**: Timer maintains accuracy when returning

### 📱 Mini Player Visibility & Controls

#### Cross-Route Behavior
- [ ] **Always visible**: Shows on all routes during active session
- [ ] **Position consistency**: Fixed position (bottom/top) across pages
- [ ] **Route navigation**: Mini player persists when changing pages
- [ ] **No interference**: Doesn't block main content or navigation

#### Mini Player Controls
- [ ] **Play/Pause toggle**: Single button, correct icon state
- [ ] **Stop button**: Ends session with confirmation dialog
- [ ] **Progress display**: Current step + overall progress
- [ ] **Timer display**: Countdown for current step
- [ ] **Recipe name**: Shows active recipe title

#### State Synchronization
- [ ] **Main page sync**: Changes in mini player reflect on main cooking page
- [ ] **Real-time updates**: Timer and progress update simultaneously
- [ ] **Control state**: Play/pause state consistent across interfaces

#### Responsive Design
- [ ] **Mobile layout**: Compact design, touch-friendly buttons
- [ ] **Desktop layout**: Full information display
- [ ] **Screen rotation**: Adapts to orientation changes

### 🚫 Single Active Session Rule

#### Session Conflict Prevention
- [ ] **Starting new session**: Shows confirmation dialog if session exists
- [ ] **Confirmation options**: "End current & start new" or "Cancel"
- [ ] **Toast notification**: "Only one cooking session allowed at a time"
- [ ] **Auto-cleanup**: Previous session properly terminated

#### Toast Message Verification
- [ ] **Trigger conditions**: 
  - Clicking "Start Cooking" with active session
  - Attempting to cook different recipe
  - Direct URL navigation to cooking page
- [ ] **Message content**: Clear explanation of single session rule
- [ ] **Message styling**: Warning/error severity (orange/red theme)
- [ ] **Action buttons**: Allow user to resolve conflict

#### State Management
- [ ] **Redux state**: Only one session object in store
- [ ] **Memory cleanup**: Previous session data properly cleared
- [ ] **Timer management**: No multiple intervals running

### 💾 Storage Persistence Rules

#### Recipe Persistence (`recipes:v1`)
- [ ] **localStorage key**: Exact key "recipes:v1" used
- [ ] **Automatic saving**: Recipes saved on create/edit/delete
- [ ] **Data integrity**: Valid JSON structure maintained
- [ ] **Error handling**: Graceful fallback if localStorage unavailable
- [ ] **Version compatibility**: Schema version tracked for future migrations

#### Persistence Verification
- [ ] **Page refresh**: Recipes persist across browser refresh
- [ ] **Browser restart**: Recipes available after closing/reopening
- [ ] **Private mode**: Handles incognito/private browsing gracefully
- [ ] **Storage full**: Handles quota exceeded errors
- [ ] **Corrupted data**: Recovers from malformed localStorage data

#### Session Memory-Only Rule
- [ ] **No localStorage**: Active sessions never saved to localStorage
- [ ] **Page refresh**: Session lost on refresh (expected behavior)
- [ ] **Browser close**: Session lost when closing tab (expected behavior)
- [ ] **Memory cleanup**: Session cleared on stop/complete
- [ ] **Fresh start**: Each page load starts with no active session

### ♿ Accessibility & Keyboard Controls

#### Keyboard Navigation
- [ ] **Tab order**: Logical sequence through all interactive elements
- [ ] **Focus indicators**: Visible outline/highlight on focused elements
- [ ] **Skip links**: Option to skip to main content
- [ ] **No keyboard traps**: Can always tab out of components

#### Space Key Behavior
- [ ] **Play/Pause toggle**: Space bar plays/pauses cooking timer
- [ ] **Button activation**: Space activates focused buttons
- [ ] **Form controls**: Space works with checkboxes, radio buttons
- [ ] **Modal dialogs**: Space activates default action
- [ ] **No conflicts**: Space doesn't interfere with text input

#### Screen Reader Support
- [ ] **ARIA labels**: All interactive elements properly labeled
- [ ] **Role attributes**: Semantic roles for custom components
- [ ] **Live regions**: Timer updates announced to screen readers
- [ ] **Status messages**: Success/error toasts readable by screen readers

#### Visual Accessibility
- [ ] **Color contrast**: WCAG AA compliance (4.5:1 ratio minimum)
- [ ] **Focus indicators**: High contrast focus outlines
- [ ] **Icon labels**: Icons have text alternatives
- [ ] **Motion respect**: Honors prefers-reduced-motion settings

#### Touch Accessibility  
- [ ] **Touch targets**: Minimum 44px touch target size
- [ ] **Gesture alternatives**: All gestures have button alternatives
- [ ] **Responsive controls**: Touch-friendly sizing on mobile

### 🔧 Error Handling & Edge Cases

#### Data Validation Errors
- [ ] **Form errors**: Clear validation messages for each field
- [ ] **Network errors**: Graceful handling of connection issues
- [ ] **Storage errors**: Fallback when localStorage fails
- [ ] **Import errors**: Handle malformed recipe data

#### Session Edge Cases
- [ ] **Zero-step recipes**: Prevented during creation
- [ ] **Negative times**: Validation prevents negative durations
- [ ] **Very long recipes**: Performance with 50 steps
- [ ] **Browser memory**: Handles low memory conditions

#### UI Responsiveness
- [ ] **Large datasets**: Performance with 100+ recipes
- [ ] **Long recipe names**: Text truncation and tooltips
- [ ] **Small screens**: Mobile layout doesn't break
- [ ] **Slow networks**: Loading states and timeouts

### 📊 Performance Verification

#### Rendering Performance
- [ ] **Recipe list**: Smooth scrolling with many recipes
- [ ] **Timer updates**: 60fps countdown animation
- [ ] **State changes**: Immediate UI response to actions
- [ ] **Memory leaks**: No growing memory usage over time

#### Bundle Size
- [ ] **Initial load**: Reasonable bundle size for first visit
- [ ] **Code splitting**: Lazy loading of cooking interface
- [ ] **Asset optimization**: Images and icons properly compressed

---

## Testing Guidelines

Run through each checklist item methodically:

1. **Create test recipes** with various complexities
2. **Test each user flow** from creation to completion
3. **Verify edge cases** like browser refresh, storage errors
4. **Check accessibility** with keyboard-only navigation
5. **Test responsiveness** on different screen sizes
6. **Validate persistence** across browser sessions

## Development

### Project Structure
```
src/
├── app/           # Redux store configuration
├── components/    # Reusable UI components
├── features/      # Feature-specific logic (recipes, session, snackbar)
├── routes/        # Page components and routing
├── utils/         # Utility functions and helpers
└── main.tsx       # Application entry point
```

### Available Scripts
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint
