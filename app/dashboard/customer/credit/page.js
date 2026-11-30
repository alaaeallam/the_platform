"use client";
import { Box, Typography } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";
import { cardSx } from "@/components/dashboard/customer/dashboardFormStyles";

export default function CreditPage() {
  const { t } = useLocale();
  const d = t.dashboard;

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={d.acct.credit} />

      <Box sx={{ ...cardSx, maxWidth: 360, textAlign: "center", padding: "32px" }}>
        <Typography sx={{ fontSize: 32, color: berwazColors.accent, fontWeight: 500, marginBottom: "6px" }}>
          {formatMoney(0)}
        </Typography>
        <Typography sx={{ fontSize: 12.5, fontWeight: 400, color: berwazColors.muted }}>
          {d.noCreditBalance}
        </Typography>
      </Box>
    </Box>
  );
}
