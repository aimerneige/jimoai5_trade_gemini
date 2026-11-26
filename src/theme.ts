import { createTheme } from '@mui/material/styles';

export const TRADE_COLORS = {
  offer: {
    main: '#0277BD',
    dark: '#01579B',
    light: '#E1F5FE',
    border: '#B3E5FC',
    surface: '#F4FAFE',
  },
  want: {
    main: '#C2185B',
    dark: '#880E4F',
    light: '#FCE4EC',
    border: '#F8BBD0',
    surface: '#FFF6F9',
  },
};

export const appTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#1976D2',
    },
    secondary: {
      main: '#C2185B',
    },
    background: {
      default: '#F5F7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1A2027',
      secondary: '#5A6878',
    },
  },
  typography: {
    fontFamily:
      '"Hiragino Kaku Gothic ProN", "Hiragino Sans", "Noto Sans JP", "Noto Sans CJK JP", "Yu Gothic", "Meiryo", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 700,
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 16,
        },
      },
    },
  },
});
