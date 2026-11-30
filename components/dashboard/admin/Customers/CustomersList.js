"use client";

import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";

function waLink(phone) {
  const digits = (phone || "").replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

export default function CustomersList() {
  const { t, lang } = useLocale();
  const a = t.admin;
  const [customers, setCustomers] = useState(null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${process.env.API}/admin/customers`);
        const json = await res.json();
        if (!cancelled && json.success) setCustomers(json.customers);
      } catch (err) {
        console.error("Failed to load customers", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const q = query.trim().toLowerCase();
  const rows = (customers || []).filter(
    (c) => !q || c.name.toLowerCase().includes(q) || c.phone.toLowerCase().includes(q)
  );

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={a.nav.customers} subtitle={a.subs.customers} />

      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          height: 40,
          borderRadius: "20px",
          background: berwazColors.neutralSectionAlt,
          padding: "0 16px",
          gap: "10px",
          maxWidth: 340,
          marginBottom: "18px",
        }}
      >
        <Box
          sx={{
            width: 12,
            height: 12,
            border: `1.5px solid ${berwazColors.mutedAlt}`,
            borderRadius: "50%",
            flex: "0 0 auto",
          }}
        />
        <Box
          component="input"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={a.searchCustomers}
          sx={{
            flex: 1,
            minWidth: 0,
            border: "none",
            background: "transparent",
            outline: "none",
            fontSize: 13,
            color: berwazColors.ink,
            fontFamily: "inherit",
            "&::placeholder": { color: berwazColors.mutedAlt },
          }}
        />
      </Box>

      {customers && customers.length > 0 && (
        <Typography sx={{ fontSize: 11.5, fontWeight: 300, color: berwazColors.mutedAlt, marginBottom: "16px" }}>
          {a.customersNote}
        </Typography>
      )}

      {customers === null && (
        <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>…</Typography>
      )}

      {customers !== null && rows.length === 0 && (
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
          <Box
            sx={{
              width: 56,
              height: 50,
              border: "1.5px solid #E0CFC9",
              borderRadius: "50%",
            }}
          />
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 23,
              color: berwazColors.ink,
              textAlign: "center",
            }}
          >
            {a.empty.customers}
          </Typography>
          <Typography sx={{ fontSize: 12.5, fontWeight: 300, color: berwazColors.muted, lineHeight: 1.6, textAlign: "center", maxWidth: 320 }}>
            {a.emptyBody}
          </Typography>
        </Box>
      )}

      <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {rows.map((c) => {
          const initial = (c.name || c.email || "?").trim().charAt(0).toUpperCase();
          const joined = c.createdAt
            ? new Date(c.createdAt).toLocaleDateString(lang === "ar" ? "ar" : "en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            : "";
          const link = waLink(c.phone);

          return (
            <Box
              key={c._id}
              sx={{
                border: `1px solid ${berwazColors.border}`,
                borderRadius: "18px",
                background: "#FFFDFC",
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
                    width: 40,
                    height: 40,
                    flex: "0 0 auto",
                    borderRadius: "20px",
                    background: "#E4CFD5",
                    color: "#7C5F69",
                    fontSize: 13,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {initial}
                </Box>
                <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "4px" }}>
                  <Typography sx={{ fontSize: 14, color: berwazColors.ink }}>{c.name || c.email}</Typography>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 300, color: berwazColors.mutedAlt }}>
                    {c.phone || "—"} · {a.joined} {joined}
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: "16px",
                  flexWrap: "wrap",
                  justifyContent: { xs: "space-between", sm: "flex-end" },
                }}
              >
                <Typography sx={{ fontSize: 12, fontWeight: 300, color: berwazColors.mutedAlt, whiteSpace: "nowrap" }}>
                  {c.orderCount} {a.ordersShort}
                </Typography>
                <Typography sx={{ fontSize: 13.5, color: berwazColors.accent, fontWeight: 500, whiteSpace: "nowrap" }}>
                  {formatMoney(c.totalSpend)}
                </Typography>
                <Box
                  component={link ? "a" : "button"}
                  href={link || undefined}
                  target={link ? "_blank" : undefined}
                  rel={link ? "noopener noreferrer" : undefined}
                  disabled={!link}
                  sx={{
                    height: 34,
                    padding: "0 16px",
                    borderRadius: "17px",
                    border: `1px solid ${berwazColors.borderAlt}`,
                    background: "transparent",
                    color: berwazColors.ink,
                    fontSize: 12,
                    whiteSpace: "nowrap",
                    cursor: link ? "pointer" : "default",
                    opacity: link ? 1 : 0.5,
                    fontFamily: "inherit",
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    "&:hover": link ? { borderColor: berwazColors.borderStrong } : {},
                  }}
                >
                  {a.message}
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
