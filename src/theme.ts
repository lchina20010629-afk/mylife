import { createTheme } from "@mui/material/styles";

const fontFamily = `"PingFang SC", "HarmonyOS Sans", "Noto Sans SC", "Microsoft YaHei", sans-serif`;

const theme = createTheme({
  cssVariables: true,
  shape: { borderRadius: 18 },
  typography: {
    fontFamily,
    button: { textTransform: "none", fontWeight: 600 },
  },
  palette: {
    primary: { main: "#8C342C", contrastText: "#FBF7F0" },
    secondary: { main: "#1C1915", contrastText: "#FBF7F0" },
    background: { default: "#F3EEE4", paper: "#FBF7F0" },
    text: { primary: "#1C1915", secondary: "#6F675E" },
    divider: "rgba(28, 25, 21, 0.08)",
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          fontFamily,
          backgroundColor: "var(--bg)",
          color: "var(--ink)",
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
        contained: {
          backgroundColor: "var(--accent)",
          color: "var(--inverse)",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          backgroundColor: "var(--paper)",
          borderRadius: 16,
        },
        notchedOutline: {
          borderColor: "var(--line-strong)",
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: { color: "var(--muted)" },
      },
    },
  },
});

export default theme;
