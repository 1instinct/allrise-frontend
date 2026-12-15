import { createTheme } from "@mui/material/styles";
import { theme } from "./theme";

/**
 * MUI 6 theme for the components that use @mui/material (the review UI:
 * Drawer, Dialog, Tabs, Select, Radio, Snackbar, Skeleton), built from the
 * AllRise tokens in styles/theme.tsx. pages/_app.tsx provides it under
 * MUI's THEME_ID, so the Emotion theme that the rest of the app's styled
 * components read stays the AllRise one.
 */
export const muiTheme = createTheme({
  palette: {
    mode: theme.isDarkMode ? "dark" : "light",
    primary: {
      // The brand orange, darkened for ≥ 4.5:1 text contrast on white.
      main: theme.isDarkMode ? theme.colors.brand.primary : "#a8490e",
      contrastText: theme.isDarkMode ? "#000" : "#fff"
    },
    secondary: {
      main: theme.colors.brand.primary,
      contrastText: "#000"
    },
    error: { main: theme.isDarkMode ? "#ef9a9a" : "#c62828" },
    success: { main: theme.isDarkMode ? "#81c784" : "#2e7d32" },
    background: {
      default: theme.isDarkMode ? "#000" : "#fff",
      paper: theme.isDarkMode ? "#1a1a1a" : "#fff"
    }
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: "Roboto, Helvetica, Arial, sans-serif",
    button: {
      fontFamily: theme.typography.titleSM.fontFamily,
      letterSpacing: "0.12em"
    }
  }
});

export default muiTheme;
