import { createTheme } from '@mui/material/styles';
import '@mui/x-data-grid/themeAugmentation';
export const getBWDataGridTheme = (darkMode: boolean) =>
  createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: darkMode ? '#ffffff' : '#000000',
      },
      background: {
        default: darkMode ? '#0f0f0f' : '#ffffff',
        paper: darkMode ? '#1a1a1a' : '#f9f9f9',
      },
      text: {
        primary: darkMode ? '#ffffff' : '#000000',
        secondary: darkMode ? '#cccccc' : '#444444',
      },
      error: {
        main: '#d32f2f',
      },
    },
    components: {
      MuiDataGrid: {
        styleOverrides: {
          root: {
            border: 'none',
            backgroundColor: darkMode ? '#1a1a1a' : '#ffffff',
          },
          columnHeaders: {
            backgroundColor: darkMode ? '#111111' : '#f0f0f0',
            color: darkMode ? '#ffffff' : '#000000',
            fontWeight: 'bold',
          },
          cell: {
            borderBottom: `1px solid ${darkMode ? '#333333' : '#e5e5e5'}`,
            color: darkMode ? '#f5f5f5' : '#111111',
          },
          row: {
            '&:hover': {
              backgroundColor: darkMode ? '#2a2a2a' : '#f5f5f5',
            },
          },
          footerContainer: {
            backgroundColor: darkMode ? '#111111' : '#f0f0f0',
            color: darkMode ? '#ffffff' : '#000000',
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            color: darkMode ? '#cccccc' : '#444444',
            '&.Mui-checked': {
              color: '#0083da',
            },
          },
        },
      },
    },
  });

export const getMintDataGridTheme = (darkMode: boolean) =>
  createTheme({
    palette: {
      mode: darkMode ? 'dark' : 'light',
      primary: {
        main: '#2dd4bf',
      },
      background: {
        default: darkMode ? '#0d1414' : '#f0fdfa',
        paper: darkMode ? '#1a2a2a' : '#ecfdf5',
      },
      text: {
        primary: darkMode ? '#ccfbf1' : '#065f46',
        secondary: darkMode ? '#99f6e4' : '#047857',
      },
      error: {
        main: '#d32f2f',
      },
    },
    components: {
      MuiDataGrid: {
        styleOverrides: {
          root: {
            border: 'none',
            backgroundColor: darkMode ? '#1a2a2a' : '#ecfdf5',
          },
          columnHeaders: {
            backgroundColor: darkMode ? '#134e4a' : '#d1fae5',
            color: darkMode ? '#a7f3d0' : '#065f46',
            fontWeight: 'bold',
          },
          cell: {
            borderBottom: `1px solid ${darkMode ? '#064e3b' : '#bbf7d0'}`,
            color: darkMode ? '#ccfbf1' : '#064e3b',
          },
          row: {
            '&:hover': {
              backgroundColor: darkMode ? '#0f2926' : '#a7f3d0',
            },
          },
          footerContainer: {
            backgroundColor: darkMode ? '#134e4a' : '#d1fae5',
            color: darkMode ? '#a7f3d0' : '#065f46',
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            color: darkMode ? '#99f6e4' : '#047857',
            '&.Mui-checked': {
              color: darkMode ? '#99f6e4' : '#047857',
            },
          },
        },
      },
    },
  });
