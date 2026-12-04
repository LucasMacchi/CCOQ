import { createTheme } from '@mui/material/styles';
import { esES } from '@mui/material/locale';

/**
 * Paleta oficial basada en el logo de Soluciones & Servicios:
 * - Celeste marca: #2CB1FF (y acento #198FD9)
 * - Gris corporativo: #646464 (y grafito #3A3F45)
 */
export const brandColors = {
  skyBlue: '#2CB1FF',
  skyBlueDark: '#198FD9',
  skyBlueLight: '#66C7FF',
  skyBlueSoft: '#EBF7FF',
  charcoal: '#646464',
  charcoalDark: '#3A3F45',
  charcoalLight: '#8E949B',
  surfaceBg: '#F4F8FB',
  borderSubtle: '#DFECF5',
};

export const theme = createTheme(
  {
    palette: {
      mode: 'light',
      primary: {
        main: brandColors.skyBlue,
        dark: brandColors.skyBlueDark,
        light: brandColors.skyBlueLight,
        contrastText: '#FFFFFF',
      },
      secondary: {
        main: brandColors.charcoal,
        dark: brandColors.charcoalDark,
        light: brandColors.charcoalLight,
        contrastText: '#FFFFFF',
      },
      background: {
        default: brandColors.surfaceBg,
        paper: '#FFFFFF',
      },
      text: {
        primary: '#2C3137',
        secondary: brandColors.charcoal,
      },
      divider: brandColors.borderSubtle,
    },
    typography: {
      fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
      h5: {
        fontWeight: 700,
        letterSpacing: '-0.01em',
      },
      h6: {
        fontWeight: 600,
      },
      subtitle2: {
        fontWeight: 600,
      },
    },
    shape: {
      borderRadius: 10,
    },
    components: {
      MuiPaper: {
        defaultProps: {
          elevation: 0,
        },
        styleOverrides: {
          root: {
            border: `1px solid ${brandColors.borderSubtle}`,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            textTransform: 'none',
            fontWeight: 600,
            borderRadius: 8,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            fontWeight: 700,
            color: brandColors.charcoalDark,
            backgroundColor: '#F8FBFE',
            borderBottom: `2px solid ${brandColors.borderSubtle}`,
          },
        },
      },
    },
  },
  esES,
);
