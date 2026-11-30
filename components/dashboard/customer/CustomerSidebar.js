"use client";

import { useEffect, useState } from "react";
import { Box, Typography, Drawer, useMediaQuery } from "@mui/material";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useSession, signOut } from "next-auth/react";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { fetchOrders } from "@/slice/orderSlice";

const BASE = "/dashboard/customer";
const ORDER_KEYS = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];
const ACCT_ITEMS = [
  { key: "reviews", path: `${BASE}/reviews` },
  { key: "profile", path: `${BASE}/profile` },
  { key: "password", path: `${BASE}/change-password` },
  { key: "coupons", path: `${BASE}/coupons` },
  { key: "credit", path: `${BASE}/credit` },
  { key: "history", path: `${BASE}/history` },
  { key: "addresses", path: `${BASE}/addresses/list` },
];

function NavButton({ label, count, active, onClick }) {
  const { dir } = useLocale();
  const barSide = dir === "rtl" ? "insetInlineEnd" : "insetInlineStart";

  return (
    <Box
      component="button"
      onClick={onClick}
      sx={{
        border: "none",
        textAlign: "start",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        height: 46,
        padding: "0 26px",
        background: active ? berwazColors.neutralSection : "transparent",
        color: active ? berwazColors.ink : berwazColors.mutedDark,
        fontSize: 13.5,
        fontWeight: active ? 500 : 400,
        fontFamily: "inherit",
        width: "100%",
        position: "relative",
        "&:hover": { background: berwazColors.neutralSectionAlt },
        "&::before": active
          ? {
              content: '""',
              position: "absolute",
              [barSide]: 0,
              top: "10%",
              bottom: "10%",
              width: "3px",
              borderRadius: "2px",
              background: berwazColors.accent,
            }
          : undefined,
      }}
    >
      <span>{label}</span>
      {count != null && (
        <span style={{ marginInlineStart: "auto", fontSize: 11.5, color: berwazColors.mutedAlt }}>
          {count}
        </span>
      )}
    </Box>
  );
}

function SidebarContent({ onNavigate }) {
  const { t } = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeTab = searchParams.get("tab") || "all";
  const { data: session } = useSession();
  const dispatch = useDispatch();
  const { orders } = useSelector((state) => state.orders);
  const d = t.dashboard;

  useEffect(() => {
    if (session?.user?._id) dispatch(fetchOrders(session.user._id));
  }, [session, dispatch]);

  const counts = { all: orders.length };
  ORDER_KEYS.slice(1).forEach((k) => {
    counts[k] = orders.filter((o) => o.order_status === k).length;
  });

  const go = (path) => {
    router.push(path);
    onNavigate?.();
  };

  const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const whatsappHref = whatsappNumber ? `https://wa.me/${whatsappNumber}` : "#";

  const isOrdersHome = pathname === BASE;

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        background: berwazColors.neutralSectionAlt,
        padding: "28px 0 24px",
      }}
    >
      <Box sx={{ padding: "0 26px 26px", display: "flex", flexDirection: "column", gap: "2px" }}>
        <Typography
          sx={{
            fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
            fontSize: 25,
            fontWeight: 600,
            letterSpacing: "0.16em",
            color: berwazColors.ink,
            lineHeight: 1,
          }}
        >
          BERWAZ
        </Typography>
        <Typography sx={{ fontSize: 8.5, letterSpacing: "0.28em", color: berwazColors.mutedAlt, textTransform: "uppercase" }}>
          {t.tagline}
        </Typography>
      </Box>

      <Box sx={{ padding: "0 18px 20px" }}>
        <Box
          component="button"
          onClick={() => go("/")}
          sx={{
            border: "none",
            background: "transparent",
            width: "100%",
            textAlign: "start",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            height: 44,
            padding: "0 14px",
            borderRadius: "12px",
            color: berwazColors.mutedDark,
            fontSize: 13.5,
            fontFamily: "inherit",
            "&:hover": { background: berwazColors.neutralSection },
          }}
        >
          {d.goHome}
        </Box>
      </Box>

      <Box sx={{ padding: "0 26px 12px" }}>
        <Typography sx={{ fontSize: 10.5, letterSpacing: "0.18em", textTransform: "uppercase", color: berwazColors.mutedAlt }}>
          {d.ordersGroup}
        </Typography>
      </Box>

      <Box sx={{ display: "flex", flexDirection: "column" }}>
        {ORDER_KEYS.map((key) => (
          <NavButton
            key={key}
            label={d.nav[key]}
            count={counts[key] || null}
            active={isOrdersHome && activeTab === key}
            onClick={() => go(`${BASE}?tab=${key}`)}
          />
        ))}
      </Box>

      <Box sx={{ margin: "22px 26px", height: "1px", background: berwazColors.border }} />

      <Box sx={{ display: "flex", flexDirection: "column" }}>
        {ACCT_ITEMS.map((item) => (
          <NavButton
            key={item.key}
            label={d.acct[item.key]}
            active={pathname.startsWith(item.path.split("/").slice(0, 4).join("/"))}
            onClick={() => go(item.path)}
          />
        ))}
      </Box>

      <Box sx={{ marginTop: "8px" }}>
        <Box
          component="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          sx={{
            border: "none",
            background: "transparent",
            width: "100%",
            textAlign: "start",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            height: 46,
            padding: "0 26px",
            color: "#A25B5B",
            fontSize: 13.5,
            fontFamily: "inherit",
            "&:hover": { background: berwazColors.neutralSection },
          }}
        >
          {d.logout}
        </Box>
      </Box>

      <Box sx={{ marginTop: "auto", padding: "28px 26px 0" }}>
        <Box sx={{ borderRadius: "16px", background: berwazColors.blush, padding: "16px 18px" }}>
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 17,
              color: "#4A2E38",
              marginBottom: "5px",
            }}
          >
            {d.helpTitle}
          </Typography>
          <Typography sx={{ fontSize: 11.5, fontWeight: 300, color: "#7C5F69", lineHeight: 1.55, marginBottom: "13px" }}>
            {d.helpBody}
          </Typography>
          <Box
            component="a"
            href={whatsappHref}
            target={whatsappNumber ? "_blank" : undefined}
            rel={whatsappNumber ? "noopener noreferrer" : undefined}
            sx={{
              display: "inline-flex",
              alignItems: "center",
              height: 38,
              padding: "0 16px",
              borderRadius: "19px",
              border: "1px solid #DDBFC5",
              background: "transparent",
              color: "#4A2E38",
              fontSize: 12,
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            {t.whatsapp}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default function CustomerSidebar() {
  const { t, lang, setLang, dir } = useLocale();
  const [open, setOpen] = useState(false);
  const compact = useMediaQuery("(max-width:1179px)");

  if (!compact) {
    return (
      <Box
        sx={{
          width: 272,
          flex: "0 0 auto",
          borderInlineEnd: `1px solid ${berwazColors.border}`,
          minHeight: "100vh",
        }}
      >
        <SidebarContent />
      </Box>
    );
  }

  return (
    <>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "14px",
          padding: "14px 18px",
          borderBottom: `1px solid ${berwazColors.border}`,
          background: berwazColors.paper,
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <Box
            component="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            sx={{
              width: 44,
              height: 44,
              marginInlineStart: "-10px",
              border: "none",
              background: "transparent",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "4px",
            }}
          >
            <span style={{ width: 18, height: 1.6, background: berwazColors.mutedDark, display: "block" }} />
            <span style={{ width: 18, height: 1.6, background: berwazColors.mutedDark, display: "block" }} />
            <span style={{ width: 12, height: 1.6, background: berwazColors.mutedDark, display: "block" }} />
          </Box>
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 21,
              fontWeight: 600,
              letterSpacing: "0.16em",
              color: berwazColors.ink,
            }}
          >
            BERWAZ
          </Typography>
        </Box>
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <Box
            component="button"
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            sx={{
              height: 36,
              padding: "0 13px",
              borderRadius: "18px",
              border: `1px solid ${berwazColors.borderAlt}`,
              background: "transparent",
              color: berwazColors.mutedDark,
              fontSize: 12,
              whiteSpace: "nowrap",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            {t.langLabel}
          </Box>
        </Box>
      </Box>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        anchor={dir === "rtl" ? "right" : "left"}
        PaperProps={{ sx: { width: 278 } }}
        slotProps={{ backdrop: { sx: { backgroundColor: "rgba(42,35,32,.42)" } } }}
      >
        <SidebarContent onNavigate={() => setOpen(false)} />
      </Drawer>
    </>
  );
}
