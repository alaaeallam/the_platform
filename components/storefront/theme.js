import { createTheme } from "@mui/material/styles";

// Berwaz palette — taken from the "Berwaz — E-commerce Redesign" boards.
// Ink outlines + cream ground + stained-glass jewel tones.
export const glass = {
  orange: "#E9782A",
  violet: "#7B5BA6",
  teal: "#1C93A0",
  yellow: "#F2C230",
  magenta: "#CF3A7C",
  sage: "#9CC5A1",
  pink: "#F08DB4",
  sky: "#7FC6CE",
  apricot: "#F4A867",
  lilac: "#B9A4D9",
};

export const berwazColors = {
  // core
  ink: "#17130F",
  bg: "#FBF8F2",
  paper: "#FBF8F2",
  white: "#FFFFFF",
  rust: "#B4561A",
  sand: "#F3EDE3",
  body: "#3E3731",
  line: "#D9D1C4",
  lineDark: "#4A423B",
  onDark: "#D9D1C4",

  // legacy token names still used across cart / checkout / dashboards
  accent: "#17130F",
  accentHover: "#3E3731",
  muted: "#5B524A",
  mutedAlt: "#8A7F73",
  mutedDark: "#3E3731",
  blush: "#F3EDE3",
  neutralSection: "#F3EDE3",
  neutralSectionAlt: "#F3EDE3",
  border: "#D9D1C4",
  borderAlt: "#17130F",
  borderStrong: "#17130F",
  ...glass,
};

export const displayFont =
  "var(--font-instrument), 'Instrument Serif', Georgia, serif";
export const bodyFont =
  "var(--font-manrope), 'Manrope', system-ui, sans-serif";

// Shared building blocks so every page speaks the same visual language.
export const ui = {
  container: {
    maxWidth: 1280,
    marginInline: "auto",
    paddingInline: { xs: "16px", md: "40px" },
    boxSizing: "border-box",
    width: "100%",
  },
  eyebrow: {
    margin: 0,
    fontSize: 13,
    fontWeight: 700,
    letterSpacing: "0.16em",
    textTransform: "uppercase",
    color: berwazColors.muted,
  },
  h2: {
    margin: 0,
    fontFamily: displayFont,
    fontWeight: 400,
    fontSize: { xs: 36, md: 56 },
    lineHeight: 1,
  },
  btnPrimary: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    background: berwazColors.ink,
    color: berwazColors.bg,
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 16,
    padding: "16px 30px",
    border: `2px solid ${berwazColors.ink}`,
    cursor: "pointer",
    fontFamily: "inherit",
    "&:hover": { background: berwazColors.body, color: berwazColors.bg },
  },
  btnSecondary: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    background: "transparent",
    color: berwazColors.ink,
    textDecoration: "none",
    fontWeight: 700,
    fontSize: 16,
    padding: "16px 30px",
    border: `2px solid ${berwazColors.ink}`,
    cursor: "pointer",
    fontFamily: "inherit",
    "&:hover": { background: berwazColors.ink, color: berwazColors.bg },
  },
  arch: { borderRadius: "999px 999px 0 0" },
};

export function createBerwazTheme(dir = "ltr") {
  return createTheme({
    direction: dir,
    palette: {
      mode: "light",
      primary: {
        main: berwazColors.ink,
        dark: berwazColors.body,
        contrastText: berwazColors.bg,
      },
      secondary: { main: berwazColors.rust },
      background: {
        default: berwazColors.bg,
        paper: berwazColors.bg,
      },
      text: {
        primary: berwazColors.ink,
        secondary: berwazColors.muted,
      },
      divider: berwazColors.line,
    },
    shape: { borderRadius: 0 },
    typography: {
      fontFamily: bodyFont,
      h1: { fontFamily: displayFont, fontWeight: 400 },
      h2: { fontFamily: displayFont, fontWeight: 400 },
      h3: { fontFamily: displayFont, fontWeight: 400 },
      h4: { fontFamily: displayFont, fontWeight: 400 },
      h5: { fontFamily: displayFont, fontWeight: 400 },
      h6: { fontFamily: displayFont, fontWeight: 400 },
      button: { fontWeight: 700 },
    },
    components: {
      MuiCssBaseline: {
        styleOverrides: {
          body: { background: berwazColors.bg, color: berwazColors.ink },
          a: { color: "inherit" },
          "::selection": { background: berwazColors.yellow, color: berwazColors.ink },
        },
      },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 0, textTransform: "none", fontWeight: 700 },
          outlined: { borderWidth: 2, "&:hover": { borderWidth: 2 } },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: { borderRadius: 0, background: berwazColors.white },
          notchedOutline: { borderWidth: 2, borderColor: berwazColors.ink },
        },
      },
      MuiPaper: {
        styleOverrides: { root: { backgroundImage: "none" } },
      },
      MuiDialog: {
        styleOverrides: { paper: { border: `2px solid ${berwazColors.ink}`, boxShadow: `8px 8px 0 ${berwazColors.ink}` } },
      },
      // ---- admin / data UI ----
      MuiCard: {
        defaultProps: { elevation: 0 },
        styleOverrides: { root: { border: `2px solid ${berwazColors.ink}`, background: berwazColors.white } },
      },
      MuiTableContainer: {
        styleOverrides: { root: { border: `2px solid ${berwazColors.ink}`, background: berwazColors.white, boxShadow: "none" } },
      },
      MuiTableCell: {
        styleOverrides: {
          root: { borderBottom: `1px solid ${berwazColors.line}`, fontSize: 14 },
          head: {
            background: berwazColors.sand,
            color: berwazColors.ink,
            fontWeight: 700,
            fontSize: 12,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            borderBottom: `2px solid ${berwazColors.ink}`,
          },
        },
      },
      MuiTableRow: {
        styleOverrides: { root: { "&.MuiTableRow-hover:hover": { background: berwazColors.bg } } },
      },
      MuiChip: {
        styleOverrides: { root: { borderRadius: 0, fontWeight: 700 }, outlined: { borderWidth: 2, borderColor: berwazColors.ink } },
      },
      MuiMenu: {
        styleOverrides: { paper: { border: `2px solid ${berwazColors.ink}`, boxShadow: `4px 4px 0 ${berwazColors.ink} !important` } },
      },
      MuiPopover: {
        styleOverrides: { paper: { borderRadius: 0 } },
      },
      MuiAccordion: {
        defaultProps: { disableGutters: true, elevation: 0 },
        styleOverrides: { root: { border: `2px solid ${berwazColors.ink}`, background: berwazColors.white, "&::before": { display: "none" } } },
      },
      MuiTab: {
        styleOverrides: { root: { textTransform: "none", fontWeight: 700, fontSize: 15 } },
      },
      MuiTabs: {
        styleOverrides: { indicator: { height: 3, background: berwazColors.ink } },
      },
      MuiSwitch: {
        styleOverrides: {
          switchBase: { "&.Mui-checked + .MuiSwitch-track": { background: berwazColors.sage, opacity: 1 } },
        },
      },
    },
  });
}
