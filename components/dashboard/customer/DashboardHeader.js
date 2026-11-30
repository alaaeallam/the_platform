"use client";

import { Box } from "@mui/material";
import { berwazColors as c, displayFont } from "@/components/storefront/theme";

// Page title used across the admin and account dashboards. Pages place
// their primary action (e.g. "+ New order") beside it.
export default function DashboardHeader({ title, subtitle }) {
  return (
    <Box sx={{ mb: "24px", minWidth: 0, display: "flex", flexDirection: "column", gap: "8px" }}>
      <Box component="h1" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, color: c.ink, lineHeight: 1, fontSize: { xs: 40, md: 56 } }}>
        {title}
      </Box>
      {subtitle && <Box component="p" sx={{ m: 0, fontSize: 15, color: c.muted, lineHeight: 1.5 }}>{subtitle}</Box>}
    </Box>
  );
}
