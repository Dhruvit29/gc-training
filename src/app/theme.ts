import { createTheme } from '@mui/material/styles';

// ---------------------------------------------------------------------------
// Nav palette type — augments MUI's Palette so theme.palette.nav.* is typed
// ---------------------------------------------------------------------------

interface NavPalette {
  background:    string; // drawer bg
  itemHover:     string; // top-level row hover
  subBackground: string; // submenu row default bg
  subHover:      string; // submenu row hover
  activeBg:      string; // active-item overlay
  activeBorder:  string; // left-border accent colour
  activeText:    string; // active item text / icon colour
  text:          string; // all nav text and icons (resting)
  popoverBg:     string; // collapsed-mode flyout popover bg
}

// ---------------------------------------------------------------------------
// Semantic surface palette — page, card, and content area backgrounds
// ---------------------------------------------------------------------------

interface SurfacePalette {
  page:       string; // main content area bg
  card:       string; // card / container bg
  cardHover:  string; // card hover state
  footer:     string; // footer bg
  muted:      string; // subtle bg for table rows, disabled areas
}

declare module '@mui/material/styles' {
  interface Palette {
    nav:     NavPalette;
    surface: SurfacePalette;
    status?: {
      presentMain: string;
      presentBg: string;
      absentMain: string;
      absentBg: string;
    };
    tertiary?: { main: string; light?: string; dark?: string };
  }
  interface PaletteOptions {
    nav?:     NavPalette;
    surface?: SurfacePalette;
    status?: {
      presentMain?: string;
      presentBg?: string;
      absentMain?: string;
      absentBg?: string;
    };
    tertiary?: { main: string; light?: string; dark?: string };
  }
}

// ---------------------------------------------------------------------------
// Design tokens
// ---------------------------------------------------------------------------

const FONT_FAMILY = 'NunitoSans, Arial, Helvetica, sans-serif';
const BORDER_RADIUS = 8;
const BORDER_RADIUS_SM = 4;

// ---------------------------------------------------------------------------
// Create base theme (palette + typography + shape) first so later component
// overrides can reference palette values (tertiary) via the created theme.
// ---------------------------------------------------------------------------

const baseTheme = createTheme({
  shape: {
    borderRadius: BORDER_RADIUS,
  },

  typography: {
    fontFamily: `${FONT_FAMILY} !important`,
    fontWeightLight: 300,
    fontWeightRegular: 400,
    fontWeightBold: 700,
    h1: { fontSize: 28, fontWeight: 400, letterSpacing: -0.15, lineHeight: '34px' },
    h2: { fontSize: 24, fontWeight: 400, letterSpacing: 0,     lineHeight: '32px' },
    h3: { fontSize: 22, fontWeight: 400, letterSpacing: 0.15,  lineHeight: '28px' },
    h4: { fontSize: 20, fontWeight: 400, letterSpacing: 0.15,  lineHeight: '24px' },
    h5: { fontSize: 18, fontWeight: 400, letterSpacing: 0.15,  lineHeight: '20px' },
    h6: { fontSize: 16, fontWeight: 400, letterSpacing: 0.15,  lineHeight: '18px' },
    subtitle1: { fontSize: 14, fontWeight: 300, letterSpacing: 0.15, lineHeight: '16px' },
    subtitle2: { fontSize: 13, fontWeight: 300, letterSpacing: 0.15, lineHeight: '16px' },
    body1:     { fontSize: 12, fontWeight: 300, letterSpacing: 0.15, lineHeight: '14px' },
    button: {
      fontSize: 14,
      fontWeight: 500,
      letterSpacing: 1.25,
      lineHeight: '16px',
      textTransform: 'uppercase',
    },
  },

  palette: {
    primary: {
      main:  '#F0F8FF',
      dark:  '#003262',
      light: '#4FC3F7', // accent — also used as nav active border
    },
    secondary: {
      main: '#043A7E',
    },
    // Tertiary color added to hold the link/chip/icon accent which was
    // previously too light; pick a moderate blue consistent with the app theme.
    tertiary: {
      main: '#0072BB',
      light: '#66AEE6',
      dark: '#003262',
    },
    success: {
      main:  '#4caf50',
      light: '#e8f5e9',
      dark:  '#2e7d32',
    },
    error: {
      main:  '#F5704A',
      light: '#fbe9e7',
      dark:  '#d32f2f',
    },
    warning: {
      main:  '#F8ED62',
      light: '#fff8e1',
      dark:  '#f57f17',
    },
    info: {
      main:  '#2196f3',
      light: '#e3f2fd',
      dark:  '#1565c0',
    },
    text: {
      primary:   '#1a1a2e',
      secondary: '#555770',
      disabled:  '#9e9e9e',
    },
    divider: '#e8eaed',
    background: {
      default: '#f5f6fa',
      paper:   '#ffffff',
    },
    nav: {
      background:    '#053976',              // drawer bg
      itemHover:     '#003262',              // top-level row hover
      subBackground: '#26619C',              // submenu row default bg
      subHover:      '#0072BB',              // submenu row hover
      activeBg:      'rgba(255,255,255,0.12)', // active item subtle overlay
      activeBorder:  '#4FC3F7',              // left-border accent
      activeText:    '#E3F2FD',              // active text / icon
      text:          '#F0F8FF',              // resting text / icons
      popoverBg:     '#053976',              // collapsed flyout bg
    },
    surface: {
      page:      '#f5f6fa',                  // main content area bg
      card:      '#ffffff',                  // card / container bg
      cardHover: '#fafbfc',                  // card hover state
      footer:    '#efefef',                  // footer bg
      muted:     '#e3e3e3',                  // subtle bg for rows, disabled areas
    },
    // Status tokens — light background shades used for attendance & chips
    status: {
      presentMain: '#2e7d32',
      presentBg: 'rgba(76, 175, 80, 0.18)',
      absentMain: '#c62828',
      absentBg: 'rgba(244, 67, 54, 0.15)',
    },
  },
});

// ---------------------------------------------------------------------------
// Final theme: augment baseTheme with component overrides that can reference
// palette values (including the new tertiary color).
// ---------------------------------------------------------------------------

const theme = createTheme(baseTheme, {
  palette: {
    primary: {
      light: baseTheme.palette.tertiary?.light,
      dark: baseTheme.palette.tertiary?.dark,
    },
    nav: {
      // keep other nav keys from baseTheme, only override activeBorder/subHover to tertiary
      activeBorder: baseTheme.palette.tertiary?.light,
      subHover: baseTheme.palette.tertiary?.main,
    } as any,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: baseTheme.palette.background.default,
        },
      },
    },

    MuiTableCell: {
      styleOverrides: {
        root: {
          fontFamily: `${FONT_FAMILY} !important`,
          fontSize: '14px',
          fontWeight: 'bold',
          color: baseTheme.palette.text.primary,
        },
      },
    },

    MuiAppBar: {
      styleOverrides: {
        root: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.12)',
        },
      },
    },

    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: BORDER_RADIUS,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.875rem',
          padding: '6px 16px',
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 2px 4px rgba(0,0,0,0.15)',
          },
        },
        containedPrimary: {
          // Ensure text stays readable when primary-contained buttons change
          // background on hover — use white text on hover for good contrast.
          '&:hover': {
            color: '#ffffff',
          },
        },
        outlined: {
          borderWidth: 1.5,
          '&:hover': {
            borderWidth: 1.5,
          },
        },
        sizeSmall: {
          padding: '4px 10px',
          fontSize: '0.8125rem',
        },
      },
      defaultProps: {
        disableElevation: true,
      },
    },

    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: BORDER_RADIUS,
        },
        elevation1: {
          boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
        },
        elevation2: {
          boxShadow: '0 2px 6px rgba(0,0,0,0.08)',
        },
        elevation3: {
          boxShadow: '0 3px 8px rgba(0,0,0,0.10)',
        },
        elevation6: {
          boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
        },
      },
      defaultProps: {
        elevation: 0,
      },
    },

    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: BORDER_RADIUS,
          border: '1px solid #e8eaed',
          boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
          transition: 'box-shadow 0.2s ease-in-out',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(0,0,0,0.10)',
          },
        },
      },
      defaultProps: {
        elevation: 0,
      },
    },

    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: BORDER_RADIUS * 1.5,
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        },
      },
    },

    MuiDialogTitle: {
      styleOverrides: {
        root: {
          fontSize: '1.125rem',
          fontWeight: 600,
          padding: '16px 24px',
        },
      },
    },

    MuiDialogActions: {
      styleOverrides: {
        root: {
          padding: '12px 24px 16px',
        },
      },
    },

    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: BORDER_RADIUS_SM,
          fontWeight: 500,
          fontSize: '0.8125rem',
        },
        sizeSmall: {
          fontSize: '0.75rem',
          height: 24,
        },
        outlined: {
          borderColor: baseTheme.palette.tertiary?.main,
          color: baseTheme.palette.tertiary?.main,
        },
      },
    },

    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: BORDER_RADIUS,
          },
        },
      },
      defaultProps: {
        variant: 'outlined',
        size: 'small',
      },
    },

    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          borderRadius: BORDER_RADIUS_SM,
          fontSize: '0.75rem',
        },
      },
    },

    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          fontSize: '0.875rem',
        },
      },
    },

    // Links should use tertiary color for better contrast
    MuiLink: {
      styleOverrides: {
        root: {
          color: baseTheme.palette.tertiary?.main,
          '&:hover': {
            color: baseTheme.palette.tertiary?.dark,
            textDecoration: 'underline',
          },
        },
      },
    },

    // Make icons use tertiary by default for the accent color (improves visibility)
    MuiSvgIcon: {
      styleOverrides: {
        root: {
          color: baseTheme.palette.tertiary?.main,
        },
      },
    },

    MuiIconButton: {
      styleOverrides: {
        root: {
          color: baseTheme.palette.tertiary?.main,
        },
      },
    },
  },
});

export default theme;
