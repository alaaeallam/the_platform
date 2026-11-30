"use client";

import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";

// Low-stock banner shown on the Dashboard and Products views when there
// are products at or below the low-stock threshold. `count` is the number
// of low-stock products; pass 0/undefined to render nothing.
export default function StockAlert({ count }) {
  const { t } = useLocale();
  const router = useRouter();
  const a = t.admin;

  if (!count) return null;

  return (
    <Box
      sx={{
        display: "flex",
        gap: "14px",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        marginBottom: "20px",
        padding: "14px 18px",
        borderRadius: "16px",
        background: "#F6EEE4",
        border: "1px solid #EEDFCD",
      }}
    >
      <Typography sx={{ fontSize: 12.5, color: "#96683A", lineHeight: 1.5 }}>
        {a.alert.replace("{n}", String(count))}
      </Typography>
      <Box
        component="button"
        onClick={() => router.push("/dashboard/admin/products/list?view=low")}
        sx={{
          height: 34,
          padding: "0 16px",
          borderRadius: "17px",
          border: "1px solid #E2CBAE",
          background: "transparent",
          color: "#96683A",
          fontSize: 12,
          whiteSpace: "nowrap",
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        {a.reviewStock}
      </Box>
    </Box>
  );
}
