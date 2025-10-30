import { Provider } from 'react-redux';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import { CssBaseline, AppBar, Toolbar, Typography, Box, Container } from '@mui/material';
import { store } from './app/store';
import { theme } from './theme/theme';
import { RecipesList } from './routes/RecipesList/RecipesList';
import { CreateRecipe } from './routes/CreateRecipe/CreateRecipe';
import { CookRecipe } from './routes/CookRecipe/CookRecipe';
import { MiniPlayer } from './components/MiniPlayer';
import { SnackbarProvider } from './components/SnackbarProvider';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Router>
          <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
            {/* App Bar */}
            <AppBar position="sticky">
              <Toolbar>
                <Typography 
                  variant="h6" 
                  component="h1" 
                  sx={{ flexGrow: 1 }}
                >
                  Upliance
                </Typography>
              </Toolbar>
            </AppBar>

            {/* Main Content */}
            <Box component="main" sx={{ flexGrow: 1, py: 3 }}>
              <Container maxWidth={false} sx={{ px: { xs: 2, sm: 3, md: 4 } }}>
                <Routes>
                  <Route path="/" element={<Navigate to="/recipes" replace />} />
                  <Route path="/recipes" element={<RecipesList />} />
                  <Route path="/create" element={<CreateRecipe />} />
                  <Route path="/cook/:id" element={<CookRecipe />} />
                </Routes>
              </Container>
            </Box>

            {/* Mini Player - appears when cooking session is active */}
            <MiniPlayer />

            {/* Global Snackbar System */}
            <SnackbarProvider />
          </Box>
        </Router>
      </ThemeProvider>
    </Provider>
  );
}

export default App;
