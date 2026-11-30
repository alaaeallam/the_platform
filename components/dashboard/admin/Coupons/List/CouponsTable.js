"use client";

import { useEffect } from "react";
import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";
import { fetchCoupons, deleteCoupon, updateCoupon } from "@/slice/couponSlice";

function discountLabel(coupon) {
  return coupon.discount_type === "percentage"
    ? `${coupon.discount_value}% off`
    : formatMoney(coupon.discount_value) + " off";
}

export default function CouponsTable() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { t } = useLocale();
  const a = t.admin;

  const { list: coupons = [], loading } = useSelector((state) => state.coupons);

  useEffect(() => {
    dispatch(fetchCoupons());
  }, [dispatch]);

  const handleToggle = (coupon) => {
    dispatch(updateCoupon({ id: coupon._id, couponData: { is_active: !coupon.is_active } }));
  };

  const handleEdit = (id) => router.push(`/dashboard/admin/coupons/edit?id=${id}`);

  const handleDelete = (id) => {
    if (!confirm("Delete this coupon?")) return;
    dispatch(deleteCoupon(id));
  };

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <Box
        sx={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          alignItems: { xs: "flex-start", md: "flex-end" },
          justifyContent: "space-between",
          rowGap: "16px",
          mb: "24px",
          // the title block brings its own bottom margin; the row handles spacing here
          "& > :first-of-type > *": { mb: 0 },
        }}
      >
        <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
          <DashboardHeader title={a.nav.coupons} subtitle={a.subs.coupons} />
        </Box>
        <Box
          component="button"
          onClick={() => router.push("/dashboard/admin/coupons/create")}
          sx={{
            height: 44,
            padding: "0 22px",
            borderRadius: 0,
            border: "none",
            background: berwazColors.accent,
            color: berwazColors.paper,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            whiteSpace: "nowrap",
            fontFamily: "inherit",
            "&:hover": { background: berwazColors.accentHover },
          }}
        >
          + {a.newCoupon}
        </Box>
      </Box>

      {!loading && coupons.length === 0 && (
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "80px 20px",
          }}
        >
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 23,
              color: berwazColors.ink,
              textAlign: "center",
            }}
          >
            {a.empty.coupons}
          </Typography>
          <Typography sx={{ fontSize: 12.5, fontWeight: 400, color: berwazColors.muted, lineHeight: 1.6, textAlign: "center", maxWidth: 320 }}>
            {a.emptyBody}
          </Typography>
        </Box>
      )}

      <Box sx={{ display: "flex", flexDirection: "column", gap: "12px", marginTop: "18px" }}>
        {coupons.map((coupon) => {
          const active = !!coupon.is_active;
          return (
            <Box
              key={coupon._id}
              sx={{
                border: `1px solid ${berwazColors.border}`,
                borderRadius: 0,
                background: "#FFFFFF",
                padding: "16px 18px",
                display: "flex",
                gap: "16px",
                alignItems: { xs: "stretch", sm: "center" },
                flexDirection: { xs: "column", sm: "row" },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: "14px", flex: "1 1 auto", minWidth: 0 }}>
                <Box
                  sx={{
                    height: 32,
                    padding: "0 14px",
                    borderRadius: 0,
                    background: berwazColors.blush,
                    color: berwazColors.accent,
                    fontSize: 12.5,
                    letterSpacing: "0.12em",
                    display: "flex",
                    alignItems: "center",
                    whiteSpace: "nowrap",
                    flex: "0 0 auto",
                  }}
                >
                  {coupon.code}
                </Box>
                <Box
                  onClick={() => handleEdit(coupon._id)}
                  sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "4px", cursor: "pointer" }}
                >
                  <Typography sx={{ fontSize: 13.5, color: berwazColors.ink }}>
                    {coupon.description || discountLabel(coupon)}
                  </Typography>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 400, color: berwazColors.mutedAlt }}>
                    {coupon.used_count}/{coupon.usage_limit} {a.used}
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
                <Box
                  sx={{
                    height: 26,
                    padding: "0 12px",
                    borderRadius: 0,
                    background: active ? "#EBF0EC" : "#F3EDE3",
                    color: active ? "#4F6B58" : berwazColors.muted,
                    fontSize: 11.5,
                    display: "flex",
                    alignItems: "center",
                    whiteSpace: "nowrap",
                  }}
                >
                  {active ? a.active : a.paused}
                </Box>
                <Box
                  component="button"
                  onClick={() => handleToggle(coupon)}
                  sx={{
                    height: 34,
                    padding: "0 16px",
                    borderRadius: 0,
                    border: `2px solid ${berwazColors.borderAlt}`,
                    background: "transparent",
                    color: berwazColors.ink,
                    fontSize: 12,
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    "&:hover": { borderColor: berwazColors.borderStrong },
                  }}
                >
                  {active ? a.pause : a.activate}
                </Box>
                <Box
                  component="button"
                  onClick={() => handleEdit(coupon._id)}
                  sx={{
                    height: 34,
                    padding: "0 16px",
                    borderRadius: 0,
                    border: `2px solid ${berwazColors.borderAlt}`,
                    background: "transparent",
                    color: berwazColors.ink,
                    fontSize: 12,
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    "&:hover": { borderColor: berwazColors.borderStrong },
                  }}
                >
                  {a.edit}
                </Box>
                <Box
                  component="button"
                  onClick={() => handleDelete(coupon._id)}
                  sx={{
                    height: 34,
                    padding: "0 14px",
                    borderRadius: 0,
                    border: "none",
                    background: "transparent",
                    color: berwazColors.mutedAlt,
                    fontSize: 12,
                    whiteSpace: "nowrap",
                    cursor: "pointer",
                    fontFamily: "inherit",
                    textDecoration: "underline",
                    textUnderlineOffset: "3px",
                  }}
                >
                  ✕
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
