import { berwazColors } from "../theme";

const displayFont =
  "var(--font-instrument), var(--font-amiri), 'Instrument Serif', 'Amiri', serif";

export const dialogPaperSx = {
  borderRadius: "24px",
  background: berwazColors.paper,
  padding: "26px 24px 30px",
};

export const backdropSx = {
  backgroundColor: "rgba(42,35,32,.42)",
  backdropFilter: "blur(4px)",
};

export const headerRowSx = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: "18px",
};

export const backLinkSx = {
  display: "flex",
  alignItems: "center",
  gap: "4px",
  cursor: "pointer",
  color: berwazColors.mutedDark,
  fontSize: 13,
};

export const closeBtnSx = {
  color: berwazColors.mutedAlt,
};

export const titleSx = {
  fontFamily: displayFont,
  fontSize: 25,
  fontWeight: 500,
  color: berwazColors.ink,
  marginBottom: "6px",
};

export const subtitleSx = {
  fontSize: 12.5,
  fontWeight: 300,
  color: berwazColors.muted,
  lineHeight: 1.6,
  marginBottom: "20px",
};

export const labelSx = {
  fontSize: 10.5,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: berwazColors.muted,
  marginBottom: "7px",
  marginTop: "16px",
};

export const inputSx = {
  "& .MuiOutlinedInput-root": {
    height: 50,
    borderRadius: "14px",
    background: berwazColors.paper,
    fontSize: 14,
    color: berwazColors.ink,
    "& fieldset": { borderColor: berwazColors.border },
    "&:hover fieldset": { borderColor: berwazColors.borderStrong },
    "&.Mui-focused fieldset": { borderColor: berwazColors.accent },
  },
};

export const primaryBtnSx = {
  height: 52,
  borderRadius: "26px",
  background: berwazColors.accent,
  color: berwazColors.paper,
  fontSize: 14,
  fontWeight: 500,
  letterSpacing: "0.04em",
  marginTop: "22px",
  "&:hover": { background: berwazColors.accentHover },
  "&.Mui-disabled": { background: berwazColors.borderAlt, color: berwazColors.paper },
};

export const textLinkSx = {
  fontSize: 12.5,
  color: berwazColors.accent,
  textAlign: "center",
  cursor: "pointer",
  marginTop: "16px",
  textDecoration: "underline",
  textUnderlineOffset: "3px",
};

export const footerSx = {
  fontSize: 10.5,
  color: berwazColors.mutedAlt,
  fontWeight: 300,
  lineHeight: 1.6,
  textAlign: "center",
  marginTop: "22px",
};

export const trustRowSx = {
  display: "flex",
  gap: "14px",
  background: berwazColors.neutralSection,
  borderRadius: "18px",
  padding: "14px 16px",
  marginBottom: "20px",
};

export const trustItemSx = {
  flex: 1,
  fontSize: 11.5,
  color: berwazColors.mutedDark,
  fontWeight: 300,
  lineHeight: 1.5,
};
