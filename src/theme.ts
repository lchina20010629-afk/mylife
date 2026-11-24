import { createTheme } from "@mui/material/styles";

const fontFamily = `"PingFang SC", "HarmonyOS Sans", "Noto Sans SC", "Microsoft YaHei", sans-serif`;

const theme = createTheme({
  cssVariables: true,
  shape: { borderRadius: 20 },
  typography: {
    fontFamily,
    button: { textTransform: "none", fontWeight: 600 },
  },
  palette: {
    primary: { main: "#9C3B2E", contrastText: "#FFFBF5" },
    secondary: { main: "#1C1915", contrastText: "#FFFBF5" },
    background: { default: "#F6F1E7", paper: "#FFFBF5" },
    text: { primary: "#1C1915", secondary: "#6B645C" },
    divider: "rgba(28, 25, 21, 0.08)",
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          fontFamily,
          backgroundColor: "#F6F1E7",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: { backgroundImage: "none" },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: 999, minHeight: 48, paddingInline: 22 },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: {
          height: 64,
          backgroundColor: "transparent",
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          minWidth: 0,
          color: "#6B645C",
          "&.Mui-selected": { color: "#9C3B2E" },
        },
        label: {
          fontSize: "0.75rem",
          "&.Mui-selected": { fontSize: "0.75rem" },
        },
      },
    },
  },
});

export default theme;
