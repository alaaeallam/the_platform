"use client";

import { Box, Typography } from "@mui/material";
import { berwazColors } from "@/components/storefront/theme";

export function FieldCard({ label, children, sx }) {
  return (
    <Box
      sx={{
        border: `1px solid ${berwazColors.border}`,
        borderRadius: "18px",
        background: "#FFFDFC",
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        ...sx,
      }}
    >
      {label && (
        <Typography
          sx={{
            fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
            fontSize: 19,
            color: berwazColors.ink,
          }}
        >
          {label}
        </Typography>
      )}
      {children}
    </Box>
  );
}

export function FieldLabel({ children }) {
  return (
    <Typography
      sx={{
        fontSize: 10.5,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        color: berwazColors.mutedAlt,
      }}
    >
      {children}
    </Typography>
  );
}

export function PillInput({ value, onChange, placeholder, suffix, type = "text" }) {
  return (
    <Box
      sx={{
        boxSizing: "border-box",
        height: 44,
        borderRadius: "14px",
        background: berwazColors.neutralSectionAlt,
        display: "flex",
        alignItems: "center",
        gap: "8px",
        padding: "0 16px",
      }}
    >
      <Box
        component="input"
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        sx={{
          flex: "1 1 auto",
          minWidth: 0,
          border: "none",
          background: "transparent",
          outline: "none",
          fontSize: 13.5,
          color: berwazColors.ink,
          fontFamily: "inherit",
          "&::placeholder": { color: berwazColors.mutedAlt },
        }}
      />
      {suffix && (
        <Typography sx={{ fontSize: 12, color: berwazColors.mutedAlt, whiteSpace: "nowrap" }}>{suffix}</Typography>
      )}
    </Box>
  );
}

export function PillSelect({ value, onChange, children, placeholder }) {
  return (
    <Box
      sx={{
        position: "relative",
        boxSizing: "border-box",
        height: 44,
        borderRadius: "14px",
        background: berwazColors.neutralSectionAlt,
      }}
    >
      <Box
        component="select"
        value={value}
        onChange={onChange}
        sx={{
          width: "100%",
          height: "100%",
          border: "none",
          background: "transparent",
          outline: "none",
          appearance: "none",
          WebkitAppearance: "none",
          fontSize: 13.5,
          color: berwazColors.ink,
          fontFamily: "inherit",
          padding: "0 34px 0 16px",
          cursor: "pointer",
        }}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {children}
      </Box>
      <Box
        sx={{
          position: "absolute",
          insetInlineEnd: 16,
          top: "50%",
          transform: "translateY(-50%)",
          pointerEvents: "none",
          width: 8,
          height: 8,
          borderInlineEnd: `1.5px solid ${berwazColors.mutedAlt}`,
          borderBottom: `1.5px solid ${berwazColors.mutedAlt}`,
          transformOrigin: "center",
          rotate: "45deg",
        }}
      />
    </Box>
  );
}

export function Chip({ selected, onClick, children }) {
  return (
    <Box
      component="button"
      type="button"
      onClick={onClick}
      sx={{
        height: 36,
        padding: "0 16px",
        borderRadius: "18px",
        border: `1px solid ${selected ? berwazColors.accent : berwazColors.borderAlt}`,
        background: selected ? berwazColors.blush : "transparent",
        color: selected ? berwazColors.accent : berwazColors.mutedDark,
        fontSize: 12.5,
        cursor: "pointer",
        fontFamily: "inherit",
        whiteSpace: "nowrap",
        "&:hover": { borderColor: berwazColors.accent },
      }}
    >
      {children}
    </Box>
  );
}
