import { berwazColors } from "@/components/storefront/theme";

const displayFont =
  "var(--font-instrument), 'Instrument Serif', serif";

export const cardSx = {
  border: `1px solid ${berwazColors.border}`,
  borderRadius: 0,
  background: "#FFFFFF",
  padding: "24px",
};

export const cardTitleSx = {
  fontFamily: displayFont,
  fontSize: 20,
  fontWeight: 600,
  color: berwazColors.ink,
  marginBottom: "18px",
};

export const labelSx = {
  fontSize: 10.5,
  letterSpacing: "0.16em",
  textTransform: "uppercase",
  color: berwazColors.muted,
  marginBottom: "7px",
};

export const inputSx = {
  "& .MuiOutlinedInput-root": {
    height: 50,
    borderRadius: 0,
    background: berwazColors.paper,
    fontSize: 14,
    color: berwazColors.ink,
    "& fieldset": { borderColor: berwazColors.border },
    "&:hover fieldset": { borderColor: berwazColors.borderStrong },
    "&.Mui-focused fieldset": { borderColor: berwazColors.accent },
  },
};

export const primaryBtnSx = {
  height: 48,
  borderRadius: 0,
  background: berwazColors.accent,
  color: berwazColors.paper,
  fontWeight: 700,
  fontSize: 13.5,
  fontWeight: 500,
  letterSpacing: "0.04em",
  paddingInline: "26px",
  textTransform: "none",
  "&:hover": { background: berwazColors.accentHover },
  "&.Mui-disabled": { background: berwazColors.borderAlt, color: berwazColors.paper },
};

export const secondaryBtnSx = {
  height: 48,
  borderRadius: 0,
  border: `2px solid ${berwazColors.borderAlt}`,
  background: "transparent",
  color: berwazColors.ink,
  fontSize: 13.5,
  paddingInline: "22px",
  textTransform: "none",
  "&:hover": { borderColor: "#17130F", background: "transparent" },
};

export const emptyCardSx = {
  border: `1px solid ${berwazColors.border}`,
  borderRadius: 0,
  background: "#FFFFFF",
  padding: "60px 24px",
  textAlign: "center",
};

export const emptyTitleSx = {
  fontFamily: displayFont,
  fontSize: 21,
  color: berwazColors.ink,
  marginBottom: "8px",
};

export const emptyBodySx = {
  fontSize: 13,
  fontWeight: 400,
  color: berwazColors.muted,
};
