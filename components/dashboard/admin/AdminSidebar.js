"use client";

import { useEffect, useState } from "react";
import { Box, Typography, Drawer, useMediaQuery } from "@mui/material";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { signOut } from "next-auth/react";
import toast from "react-hot-toast";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { fetchAdminOrders } from "@/slice/adminOrderSlice";
import { fetchProducts } from "@/slice/productSlice";
import { isLowStock } from "@/utils/productStats";

const BASE = "/dashboard/admin";

const NAV_GROUPS = [
  {
    key: "ops",
    items: [
      { key: "dashboard", path: BASE },
      { key: "orders", path: `${BASE}/orders` },
    ],
  },
  {
    key: "catalog",
    items: [
      { key: "products", path: `${BASE}/products/list` },
      { key: "inventory", path: `${BASE}/products/list?view=low` },
    ],
  },
  {
    key: "store",
    items: [
      { key: "customers", path: `${BASE}/customers` },
      { key: "coupons", path: `${BASE}/coupons/list` },
      { key: "settings", path: `${BASE}/settings` },
      { key: "reviews", path: `${BASE}/reviews` },
      { key: "admins", path: `${BASE}/admins` },
    ],
  },
  {
    key: "catalogSetup",
    items: [
      { key: "categories", path: `${BASE}/categories` },
      { key: "brands", path: `${BASE}/brands/list` },
      { key: "tags", path: `${BASE}/tags/list` },
      { key: "attributes", path: `${BASE}/attributes/list` },
    ],
  },
];

function NavButton({ label, count, countColor, active, onClick }) {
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
        <span style={{ marginInlineStart: "auto", fontSize: 11.5, color: countColor || berwazColors.mutedAlt }}>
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
  const isLowStockView = searchParams.get("view") === "low";
  const dispatch = useDispatch();
  const { orders } = useSelector((state) => state.adminOrders);
  const { list: products } = useSelector((state) => state.products);
  const a = t.admin;

  useEffect(() => {
    dispatch(fetchAdminOrders());
    dispatch(fetchProducts());
  }, [dispatch]);

  const pendingCount = orders.filter(
    (o) => o.order_status === "pending" || o.order_status === "processing"
  ).length;
  const lowStockCount = products.filter((p) => isLowStock(p)).length;

  const todayOrders = orders.filter((o) => {
    const d = new Date(o.createdAt);
    const now = new Date();
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  });
  const todayCollected = todayOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
  const shiftBody = a.shiftBody
    .replace("{o}", String(todayOrders.length))
    .replace("{v}", `${todayCollected.toLocaleString("en-US")} EGP`);

  const go = (path) => {
    router.push(path);
    onNavigate?.();
  };

  const isActive = (path) => {
    const [basePath, query] = path.split("?");
    if (basePath === BASE) return pathname === BASE;
    if (pathname !== basePath) return false;
    const wantsLowStock = query === "view=low";
    return wantsLowStock ? isLowStockView : !isLowStockView;
  };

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
      <Box sx={{ padding: "0 26px 24px", display: "flex", flexDirection: "column", gap: "3px" }}>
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
          {a.adminSub}
        </Typography>
      </Box>

      <Box sx={{ padding: "0 18px 18px" }}>
        <Box
          component="a"
          href="/"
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
            textDecoration: "none",
            "&:hover": { background: berwazColors.neutralSection },
          }}
        >
          {a.viewStore}
        </Box>
      </Box>

      {NAV_GROUPS.map((group) => (
        <Box key={group.key} sx={{ display: "flex", flexDirection: "column", paddingBottom: "6px" }}>
          <Box sx={{ padding: "0 26px 12px" }}>
            <Typography sx={{ fontSize: 10.5, letterSpacing: "0.18em", textTransform: "uppercase", color: berwazColors.mutedAlt }}>
              {a.groups[group.key]}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", flexDirection: "column" }}>
            {group.items.map((item) => {
              let count = null;
              let countColor;
              if (item.key === "orders" && pendingCount) {
                count = pendingCount;
                countColor = berwazColors.accent;
              }
              if (item.key === "inventory" && lowStockCount) {
                count = lowStockCount;
                countColor = "#96683A";
              }
              return (
                <NavButton
                  key={item.key}
                  label={a.nav[item.key]}
                  count={count}
                  countColor={countColor}
                  active={isActive(item.path)}
                  onClick={() => go(item.path)}
                />
              );
            })}
          </Box>
          <Box sx={{ margin: "16px 26px 10px", height: "1px", background: berwazColors.border }} />
        </Box>
      ))}

      <Box sx={{ marginBottom: "8px" }}>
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
          {t.dashboard.logout}
        </Box>
      </Box>

      <Box sx={{ marginTop: "auto", padding: "14px 26px 0" }}>
        <Box sx={{ borderRadius: "16px", background: berwazColors.blush, padding: "16px 18px" }}>
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 17,
              color: "#4A2E38",
              marginBottom: "5px",
            }}
          >
            {a.shiftTitle}
          </Typography>
          <Typography sx={{ fontSize: 11.5, fontWeight: 300, color: "#7C5F69", lineHeight: 1.55, marginBottom: "13px" }}>
            {shiftBody}
          </Typography>
          <Box
            component="button"
            onClick={() => toast(a.exportComingSoon)}
            sx={{
              height: 38,
              padding: "0 16px",
              borderRadius: "19px",
              border: "1px solid #DDBFC5",
              background: "transparent",
              color: "#4A2E38",
              fontSize: 12,
              whiteSpace: "nowrap",
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            {a.exportDay}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export default function AdminSidebar() {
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
