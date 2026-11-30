"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Box, Drawer, useMediaQuery } from "@mui/material";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { signOut } from "next-auth/react";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont } from "@/components/storefront/theme";
import GlassStrip from "@/components/storefront/ui/GlassStrip";
import AdminAppControls from "./AdminAppControls";
import { MenuIcon, ArrowIcon } from "@/components/storefront/ui/Icons";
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

function NavButton({ label, count, countBg, active, onClick }) {
  return (
    <Box
      component="button"
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      sx={{
        border: 0,
        textAlign: "start",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: "12px",
        minHeight: 42,
        px: "14px",
        mx: "12px",
        width: "calc(100% - 24px)",
        background: active ? c.yellow : "transparent",
        color: active ? c.ink : c.bg,
        fontSize: 15,
        fontWeight: active ? 700 : 500,
        fontFamily: "inherit",
        outline: active ? `2px solid ${c.ink}` : "none",
        "&:hover": { background: active ? c.yellow : "rgba(251,248,242,.08)" },
        "&:focus-visible": { outline: `2px solid ${c.yellow}`, outlineOffset: "2px" },
      }}
    >
      <span>{label}</span>
      {count != null && (
        <Box
          component="span"
          sx={{
            marginInlineStart: "auto",
            minWidth: 24,
            height: 22,
            px: "6px",
            display: "grid",
            placeItems: "center",
            fontSize: 12,
            fontWeight: 700,
            color: c.ink,
            background: countBg,
            border: `1.5px solid ${c.ink}`,
          }}
        >
          {count}
        </Box>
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
    <Box sx={{ display: "flex", flexDirection: "column", minHeight: "100%", background: c.ink, color: c.bg }}>
      <GlassStrip variant="thin" />

      {/* Brand */}
      <Box sx={{ display: "flex", alignItems: "center", gap: "12px", p: "22px 22px 20px" }}>
        <Box component="img" src="/images/berwaz/logo.png" alt="" sx={{ width: 52, height: 52, objectFit: "contain", background: c.bg, borderRadius: "50%", border: `2px solid ${c.bg}` }} />
        <Box>
          <Box sx={{ fontFamily: displayFont, fontSize: 30, lineHeight: 1 }}>Berwaz</Box>
          <Box sx={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: c.yellow, mt: "4px" }}>Studio admin</Box>
        </Box>
      </Box>

      {/* Today at a glance */}
      <Box sx={{ mx: "22px", mb: "18px", border: `1.5px solid ${c.lineDark}`, display: "grid", gridTemplateColumns: "1fr 1fr" }}>
        <Box sx={{ p: "10px 12px", borderInlineEnd: `1.5px solid ${c.lineDark}` }}>
          <Box sx={{ fontSize: 11, color: c.onDark, letterSpacing: "0.08em", textTransform: "uppercase" }}>Today</Box>
          <Box sx={{ fontFamily: displayFont, fontSize: 26, lineHeight: 1.1 }}>{todayOrders.length} <Box component="span" sx={{ fontFamily: "inherit", fontSize: 15 }}>orders</Box></Box>
        </Box>
        <Box sx={{ p: "10px 12px" }}>
          <Box sx={{ fontSize: 11, color: c.onDark, letterSpacing: "0.08em", textTransform: "uppercase" }}>Value</Box>
          <Box sx={{ fontFamily: displayFont, fontSize: 26, lineHeight: 1.1, whiteSpace: "nowrap" }}>{todayCollected.toLocaleString("en-US")} <Box component="span" sx={{ fontSize: 15 }}>EGP</Box></Box>
        </Box>
      </Box>

      <Box component="nav" aria-label="Admin" sx={{ display: "flex", flexDirection: "column", gap: "18px", pb: "18px" }}>
        {NAV_GROUPS.map((group) => (
          <Box key={group.key} sx={{ display: "flex", flexDirection: "column", gap: "2px" }}>
            <Box sx={{ px: "26px", pb: "6px", fontSize: 11, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: c.yellow }}>
              {a.groups[group.key]}
            </Box>
            {group.items.map((item) => {
              let count = null;
              let countBg;
              if (item.key === "orders" && pendingCount) {
                count = pendingCount;
                countBg = c.orange;
              }
              if (item.key === "inventory" && lowStockCount) {
                count = lowStockCount;
                countBg = c.pink;
              }
              return (
                <NavButton
                  key={item.key}
                  label={a.nav[item.key]}
                  count={count}
                  countBg={countBg}
                  active={isActive(item.path)}
                  onClick={() => go(item.path)}
                />
              );
            })}
          </Box>
        ))}
      </Box>

      <Box sx={{ mt: "auto", p: "16px 22px 22px", borderTop: `1px solid ${c.lineDark}`, display: "flex", flexDirection: "column", gap: "10px" }}>
        <AdminAppControls />
        <Box
          component={Link}
          href="/"
          onClick={onNavigate}
          sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px", height: 44, border: `2px solid ${c.bg}`, color: c.bg, fontWeight: 700, fontSize: 14, textDecoration: "none", "&:hover": { background: c.bg, color: c.ink } }}
        >
          {a.viewStore} <ArrowIcon size={16} />
        </Box>
        <Box
          component="button"
          onClick={() => signOut({ callbackUrl: "/" })}
          sx={{ height: 40, border: 0, background: "none", color: c.onDark, fontSize: 14, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", textDecoration: "underline", textUnderlineOffset: "4px", "&:hover": { color: c.pink } }}
        >
          {t.dashboard.logout}
        </Box>
      </Box>
    </Box>
  );
}

export default function AdminSidebar() {
  const { dir } = useLocale();
  const [open, setOpen] = useState(false);
  const compact = useMediaQuery("(max-width:1179px)");

  if (!compact) {
    return (
      <Box sx={{ width: 272, flex: "0 0 auto", borderInlineEnd: `2px solid ${c.ink}`, minHeight: "100vh", background: c.ink }}>
        <Box sx={{ position: "sticky", top: 0, maxHeight: "100vh", overflowY: "auto", scrollbarWidth: "thin", scrollbarColor: `${c.lineDark} transparent` }}>
          <SidebarContent />
        </Box>
      </Box>
    );
  }

  return (
    <>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          px: "12px",
          height: 64,
          borderBottom: `2px solid ${c.ink}`,
          background: c.ink,
          color: c.bg,
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <Box
          component="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          sx={{ width: 44, height: 44, border: 0, background: "transparent", cursor: "pointer", display: "grid", placeItems: "center", color: c.bg }}
        >
          <MenuIcon />
        </Box>
        <Box component="img" src="/images/berwaz/logo.png" alt="" sx={{ width: 38, height: 38, objectFit: "contain", background: c.bg, borderRadius: "50%" }} />
        <Box sx={{ fontFamily: displayFont, fontSize: 26, lineHeight: 1 }}>Berwaz</Box>
        <Box sx={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.16em", textTransform: "uppercase", color: c.yellow }}>Admin</Box>
      </Box>

      <Drawer
        open={open}
        onClose={() => setOpen(false)}
        anchor={dir === "rtl" ? "right" : "left"}
        PaperProps={{ sx: { width: 288, background: c.ink, border: 0 } }}
        slotProps={{ backdrop: { sx: { backgroundColor: "rgba(23,19,15,.5)" } } }}
      >
        <SidebarContent onNavigate={() => setOpen(false)} />
      </Drawer>
    </>
  );
}
