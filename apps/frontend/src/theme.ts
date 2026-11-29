import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  cssVariables: true,
  palette: {
    mode: 'light',
    primary: {
      main: '#0B3D91',
      dark: '#072A66',
      light: '#3D6BB8',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#0E7490',
      contrastText: '#FFFFFF',
    },
    background: {
      default: '#EEF1F6',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0F172A',
      secondary: '#475569',
    },
    divider: 'rgba(15, 23, 42, 0.08)',
    error: {
      main: '#E11D48',
    },
  },
  typography: {
    fontFamily: '"Figtree", "Segoe UI", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.02em' },
    h6: { fontWeight: 650, letterSpacing: '-0.01em' },
    subtitle2: { fontWeight: 600, letterSpacing: '0.02em' },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundImage:
            'radial-gradient(ellipse 80% 50% at 50% -20%, rgba(11, 61, 145, 0.08), transparent)',
        },
        '::selection': {
          backgroundColor: 'rgba(11, 61, 145, 0.18)',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          backgroundColor: 'rgba(255, 255, 255, 0.86)',
          color: '#0F172A',
          boxShadow: '0 1px 0 rgba(15, 23, 42, 0.06)',
          backdropFilter: 'blur(12px)',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          border: '1px solid rgba(15, 23, 42, 0.06)',
          boxShadow: '0 4px 12px rgba(15, 23, 42, 0.06)',
        },
      },
    },
  },
});
