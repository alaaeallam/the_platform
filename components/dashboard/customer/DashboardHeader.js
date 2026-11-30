"use client";

import { Box, Typography } from "@mui/material";
import { useSession } from "next-auth/react";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";

export default function DashboardHeader({ title, subtitle }) {
  const { t, lang, setLang } = useLocale();
  const { data: session } = useSession();

  const userName = session?.user?.name || "";
  const initials = userName ? userName.trim().charAt(0).toUpperCase() : "";

  return (
    <Box
      sx={{
        display: "flex",
        gap: "16px",
        marginBottom: "22px",
        flexDirection: { xs: "column", md: "row" },
        alignItems: { xs: "stretch", md: "flex-start" },
        justifyContent: "space-between",
      }}
    >
      <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "5px" }}>
        <Typography
          sx={{
            fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
            fontWeight: 600,
            color: berwazColors.ink,
            lineHeight: 1.1,
            fontSize: { xs: 24, md: 30 },
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography sx={{ fontSize: 12.5, fontWeight: 300, color: berwazColors.muted }}>
            {subtitle}
          </Typography>
        )}
      </Box>

      <Box sx={{ display: "flex", alignItems: "center", gap: "12px", flex: "0 0 auto" }}>
        <Box
          component="button"
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          sx={{
            height: 38,
            padding: "0 14px",
            borderRadius: "19px",
            border: `1px solid ${berwazColors.borderAlt}`,
            background: "transparent",
            color: berwazColors.mutedDark,
            fontSize: 12,
            letterSpacing: "0.06em",
            whiteSpace: "nowrap",
            cursor: "pointer",
            fontFamily: "inherit",
            "&:hover": { borderColor: berwazColors.borderStrong },
          }}
        >
          {t.langLabel}
        </Box>
        {userName && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              height: 38,
              padding: "0 6px",
              borderRadius: "19px",
              background: berwazColors.neutralSectionAlt,
            }}
          >
            <Box
              sx={{
                width: 28,
                height: 28,
                borderRadius: "14px",
                background: "#E4CFD5",
                color: "#7C5F69",
                fontSize: 11.5,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {initials}
            </Box>
            <Typography
              sx={{
                fontSize: 12.5,
                color: "#5C4F49",
                paddingInlineEnd: "10px",
                whiteSpace: "nowrap",
              }}
            >
              {userName}
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
