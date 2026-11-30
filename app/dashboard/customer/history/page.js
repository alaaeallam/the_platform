"use client";
import { Box, Typography } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";
import { emptyCardSx, emptyTitleSx } from "@/components/dashboard/customer/dashboardFormStyles";

export default function HistoryPage() {
  const { t } = useLocale();
  const d = t.dashboard;

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={d.acct.history} />

      <Box sx={emptyCardSx}>
        <Typography sx={emptyTitleSx}>{d.noBrowsingHistory}</Typography>
      </Box>
    </Box>
  );
}
