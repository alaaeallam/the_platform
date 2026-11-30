"use client";

import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";
import StockAlert from "@/components/dashboard/admin/StockAlert";

const STATUS_STYLE = {
  pending: { bg: "#F3E3E4", fg: "#8C5A6E" },
  processing: { bg: "#F6EEE4", fg: "#96683A" },
  shipped: { bg: "#EBF0EC", fg: "#4F6B58" },
  delivered: { bg: "#F0EDE8", fg: "#5C4F49" },
  cancelled: { bg: "#F2E7E9", fg: "#7A4C5F" },
};

function StatCard({ label, value, delta, deltaColor }) {
  return (
    <Box
      sx={{
        border: `1px solid ${berwazColors.border}`,
        borderRadius: "18px",
        background: "#FFFDFC",
        padding: "18px 20px",
        display: "flex",
        flexDirection: "column",
        gap: "8px",
      }}
    >
      <Typography sx={{ fontSize: 10.5, letterSpacing: "0.16em", textTransform: "uppercase", color: berwazColors.mutedAlt }}>
        {label}
      </Typography>
      <Typography
        sx={{
          fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
          fontSize: 30,
          fontWeight: 600,
          color: berwazColors.ink,
          lineHeight: 1,
        }}
      >
        {value}
      </Typography>
      {delta && (
        <Typography sx={{ fontSize: 11.5, fontWeight: 300, color: deltaColor || berwazColors.muted }}>
          {delta}
        </Typography>
      )}
    </Box>
  );
}

export default function AdminDashboardPage() {
  const { t } = useLocale();
  const router = useRouter();
  const a = t.admin;
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${process.env.API}/admin/dashboard`);
        const json = await res.json();
        if (!cancelled && json.success) setData(json);
      } catch (err) {
        console.error("Failed to load dashboard", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = data?.stats;
  const queue = data?.queue || [];
  const bestSellers = data?.bestSellers || [];

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={a.nav.dashboard} subtitle={a.subs.dashboard} />

      <StockAlert count={stats?.lowStockCount} />

      <Box
        sx={{
          display: "grid",
          gap: "14px",
          gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0,1fr))", lg: "repeat(4, minmax(0,1fr))" },
          marginBottom: "18px",
        }}
      >
        <StatCard label={a.stats.revenue} value={stats ? formatMoney(stats.revenue) : "—"} />
        <StatCard
          label={a.stats.orders}
          value={stats ? String(stats.ordersThisWeek) : "—"}
          delta={stats ? a.statDelta.orders.replace("{v}", formatMoney(stats.avgBasket)) : ""}
        />
        <StatCard
          label={a.stats.pending}
          value={stats ? String(stats.pendingCount) : "—"}
          delta={a.statDelta.pending}
          deltaColor="#96683A"
        />
        <StatCard
          label={a.stats.low}
          value={stats ? String(stats.lowStockCount) : "—"}
          delta={stats ? a.statDelta.low.replace("{v}", String(stats.lowStockCount)) : ""}
        />
      </Box>

      <Box sx={{ display: "grid", gap: "14px", gridTemplateColumns: { xs: "1fr", lg: "1.35fr 1fr" } }}>
        <Box sx={{ border: `1px solid ${berwazColors.border}`, borderRadius: "18px", background: "#FFFDFC", padding: "20px", minWidth: 0 }}>
          <Box sx={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", gap: "12px", marginBottom: "16px" }}>
            <Typography sx={{ fontFamily: "var(--font-instrument), 'Instrument Serif', serif", fontSize: 20, color: berwazColors.ink }}>
              {a.needsAction}
            </Typography>
            <Box
              component="button"
              onClick={() => router.push("/dashboard/admin/orders")}
              sx={{ border: "none", background: "transparent", color: berwazColors.accent, fontSize: 12, cursor: "pointer", padding: 0, fontFamily: "inherit" }}
            >
              {a.seeAll}
            </Box>
          </Box>

          {queue.length === 0 && data && (
            <Typography sx={{ fontSize: 12.5, color: berwazColors.muted, padding: "12px 0" }}>{a.empty.orders}</Typography>
          )}

          <Box sx={{ display: "flex", flexDirection: "column" }}>
            {queue.map((q) => {
              const st = STATUS_STYLE[q.status] || STATUS_STYLE.pending;
              return (
                <Box
                  key={q.ref}
                  sx={{
                    display: "flex",
                    gap: "12px",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 0",
                    borderTop: "1px solid #F6EEEA",
                    flexWrap: "wrap",
                  }}
                >
                  <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "3px" }}>
                    <Typography sx={{ fontSize: 13.5, color: berwazColors.ink }}>{q.customer}</Typography>
                    <Typography sx={{ fontSize: 11.5, fontWeight: 300, color: berwazColors.mutedAlt }}>
                      {q.ref} {q.place ? `· ${q.place}` : ""}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <Box
                      sx={{
                        height: 26,
                        padding: "0 12px",
                        borderRadius: "13px",
                        background: st.bg,
                        color: st.fg,
                        fontSize: 11.5,
                        display: "flex",
                        alignItems: "center",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {a.status[q.status === "pending" ? "new" : q.status === "processing" ? "preparing" : q.status]}
                    </Box>
                    <Typography sx={{ fontSize: 13, color: berwazColors.accent, fontWeight: 500, whiteSpace: "nowrap" }}>
                      {formatMoney(q.total)}
                    </Typography>
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        <Box sx={{ border: `1px solid ${berwazColors.border}`, borderRadius: "18px", background: "#FFFDFC", padding: "20px", minWidth: 0 }}>
          <Typography sx={{ fontFamily: "var(--font-instrument), 'Instrument Serif', serif", fontSize: 20, color: berwazColors.ink, marginBottom: "16px" }}>
            {a.topSellers}
          </Typography>

          {bestSellers.length === 0 && data && (
            <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>{a.empty.products}</Typography>
          )}

          <Box sx={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {bestSellers.map((p) => (
              <Box key={p.id} sx={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <Box
                  sx={{
                    width: 40,
                    height: 50,
                    flex: "0 0 auto",
                    borderRadius: "9px",
                    background: "repeating-linear-gradient(135deg, #E9DDD7 0 8px, #F4ECE8 8px 16px)",
                  }}
                />
                <Box sx={{ flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: "4px" }}>
                  <Typography sx={{ fontSize: 13, color: berwazColors.ink }}>{p.name}</Typography>
                  <Box sx={{ height: 4, borderRadius: "2px", background: berwazColors.border, overflow: "hidden" }}>
                    <Box sx={{ height: 4, borderRadius: "2px", background: "#C79BA9", width: `${p.barPct}%` }} />
                  </Box>
                </Box>
                <Typography sx={{ fontSize: 12, color: berwazColors.muted, whiteSpace: "nowrap" }}>
                  {p.sold} {a.sold}
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
