"use client";

import { Box, Dialog, Typography } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "../theme";

const SIZE_TABLE = [
  { size: "S", bust: "84–88", waist: "64–68" },
  { size: "M", bust: "88–92", waist: "68–72" },
  { size: "L", bust: "92–98", waist: "72–78" },
  { size: "XL", bust: "98–104", waist: "78–84" },
];

export default function SizeGuideSheet({ open, onClose }) {
  const { t } = useLocale();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      sx={{ "& .MuiDialog-paper": { alignSelf: "flex-end", margin: 0, width: "100%" } }}
    >
      <Box
        sx={{
          background: berwazColors.paper,
          borderRadius: "26px 26px 0 0",
          padding: "26px 24px 30px",
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "18px",
          }}
        >
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 23,
              color: berwazColors.ink,
            }}
          >
            {t.sizeGuide}
          </Typography>
          <Box
            component="button"
            onClick={onClose}
            sx={{
              width: 40,
              height: 40,
              border: "none",
              background: "transparent",
              color: berwazColors.muted,
              fontSize: 18,
              cursor: "pointer",
            }}
          >
            ✕
          </Box>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: "1px" }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              padding: "10px 4px",
              fontSize: 10.5,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: berwazColors.muted,
            }}
          >
            <span>{t.sizeCol}</span>
            <span>{t.bustCol}</span>
            <span>{t.waistCol}</span>
          </Box>
          {SIZE_TABLE.map((r) => (
            <Box
              key={r.size}
              sx={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr 1fr",
                padding: "13px 4px",
                borderTop: `1px solid ${berwazColors.border}`,
                fontSize: 13,
                color: berwazColors.ink,
                fontWeight: 300,
              }}
            >
              <span>{r.size}</span>
              <span>{r.bust}</span>
              <span>{r.waist}</span>
            </Box>
          ))}
        </Box>

        <Typography
          sx={{
            fontSize: 11.5,
            color: berwazColors.mutedAlt,
            fontWeight: 300,
            lineHeight: 1.6,
            marginTop: "16px",
          }}
        >
          {t.sizeNote}
        </Typography>
      </Box>
    </Dialog>
  );
}
