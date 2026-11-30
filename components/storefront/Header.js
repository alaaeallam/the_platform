"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { useSession, signOut } from "next-auth/react";
import { Box, Drawer, Menu, MenuItem, Divider } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont } from "./theme";
import { pickName } from "./i18n";
import { useTopCategories } from "./useStoreData";
import AuthFlow from "./auth/AuthFlow";
import { SearchIcon, UserIcon, BagIcon, MenuIcon, CloseIcon } from "./ui/Icons";

const NAV_CATEGORY_LIMIT = 4;

const iconBtn = {
  width: 44,
  height: 44,
  border: 0,
  background: "transparent",
  cursor: "pointer",
  display: "grid",
  placeItems: "center",
  color: c.ink,
  position: "relative",
  padding: 0,
  textDecoration: "none",
};

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { t, lang } = useLocale();
  const { status, data: session } = useSession();
  const isAdmin = session?.user?.user_type === "admin";
  const firstName = (session?.user?.name || "").trim().split(/\s+/)[0];
  const [menuAnchor, setMenuAnchor] = useState(null);
  const categories = useTopCategories();
  const items = useSelector((state) => state.guestCart.items);
  // The header hydrates inside a Suspense boundary, after the cart has been
  // loaded from localStorage — only show the count once mounted so the
  // first client render matches the server HTML.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const count = mounted ? items.reduce((sum, i) => sum + (i.qty || 0), 0) : 0;

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  // close the mobile drawer whenever the route changes
  useEffect(() => setDrawerOpen(false), [pathname, searchParams]);

  const activeCat = pathname === "/category" ? searchParams.get("cat") || "all" : null;
  const navCats = categories.slice(0, NAV_CATEGORY_LIMIT);

  const accountLinks = [
    { href: "/dashboard/customer", label: "My orders" },
    { href: "/dashboard/customer/profile", label: "Profile" },
    { href: "/dashboard/customer/addresses/list", label: "Addresses" },
    ...(isAdmin ? [{ href: "/dashboard/admin", label: "Admin dashboard" }] : []),
  ];

  const openAccount = (e) => {
    if (status === "authenticated") setMenuAnchor(e?.currentTarget || null);
    else setAuthOpen(true);
  };

  const links = [
    { key: "all", href: "/category", label: t.bz.nav.shopAll, active: activeCat === "all" },
    ...navCats.map((cat) => ({
      key: cat._id,
      href: `/category?cat=${cat.slug}`,
      label: pickName(cat, lang),
      active: activeCat === cat.slug,
    })),
    { key: "about", href: "/#about", label: t.bz.nav.about, active: false },
  ];


  return (
    <>
      {/* Announcement bar */}
      <Box
        sx={{
          background: c.ink,
          color: c.bg,
          fontSize: 13,
          letterSpacing: "0.04em",
          padding: "10px 16px",
          textAlign: "center",
        }}
      >
        {t.bz.announcement}
      </Box>

      <Box
        component="header"
        sx={{
          borderBottom: `2px solid ${c.ink}`,
          background: c.bg,
          position: "sticky",
          top: 0,
          zIndex: 20,
        }}
      >
        <Box
          sx={{
            maxWidth: 1280,
            mx: "auto",
            px: { xs: "8px", md: "40px" },
            py: { xs: "6px", md: "12px" },
            display: "grid",
            gridTemplateColumns: { xs: "1fr auto 1fr", md: "auto 1fr auto" },
            alignItems: "center",
            gap: { xs: "8px", md: "24px" },
          }}
        >
          {/* Mobile: menu button */}
          <Box sx={{ display: { xs: "flex", md: "none" } }}>
            <Box
              component="button"
              aria-label={t.bz.nav.menu}
              onClick={() => setDrawerOpen(true)}
              sx={iconBtn}
            >
              <MenuIcon />
            </Box>
          </Box>

          {/* Logo */}
          <Box
            component={Link}
            href="/"
            aria-label={t.bz.a11y.home}
            sx={{ display: "flex", alignItems: "center", justifySelf: { xs: "center", md: "start" } }}
          >
            <Box
              component="img"
              src="/images/berwaz/logo.png"
              alt="Berwaz by Rania Maged"
              sx={{ height: { xs: 52, md: 76 }, width: "auto", display: "block" }}
            />
          </Box>

          {/* Desktop nav */}
          <Box
            component="nav"
            aria-label="Main"
            sx={{
              display: { xs: "none", md: "flex" },
              justifyContent: "center",
              gap: { md: "22px", lg: "32px" },
              fontSize: 15,
              fontWeight: 600,
              flexWrap: "wrap",
            }}
          >
            {links.map((l) => (
              <Box
                key={l.key}
                component={Link}
                href={l.href}
                aria-current={l.active ? "page" : undefined}
                sx={{
                  color: c.ink,
                  textDecoration: l.active ? "underline" : "none",
                  textUnderlineOffset: "6px",
                  textDecorationThickness: "2px",
                  "&:hover": { textDecoration: "underline", color: c.ink },
                  whiteSpace: "nowrap",
                }}
              >
                {l.label}
              </Box>
            ))}
          </Box>

          {/* Actions */}
          <Box sx={{ display: "flex", gap: "2px", alignItems: "center", justifySelf: "end" }}>
            <Box component={Link} href="/category" aria-label={t.bz.a11y.search} sx={iconBtn}>
              <SearchIcon />
            </Box>
            <Box
              component="button"
              onClick={openAccount}
              aria-label={t.bz.a11y.account}
              aria-haspopup={status === "authenticated" ? "menu" : "dialog"}
              sx={{ ...iconBtn, display: { xs: "none", md: "grid" } }}
            >
              <UserIcon />
            </Box>
            <Box
              component={Link}
              href="/cart"
              aria-label={`${t.bz.a11y.cart}, ${count}`}
              sx={iconBtn}
            >
              <BagIcon />
              {count > 0 && (
                <Box
                  component="span"
                  sx={{
                    position: "absolute",
                    top: 4,
                    right: 2,
                    background: c.orange,
                    color: c.ink,
                    fontSize: 11,
                    fontWeight: 700,
                    borderRadius: "999px",
                    minWidth: 18,
                    height: 18,
                    px: "3px",
                    display: "grid",
                    placeItems: "center",
                    border: `1.5px solid ${c.ink}`,
                    boxSizing: "border-box",
                  }}
                >
                  {count}
                </Box>
              )}
            </Box>
          </Box>
        </Box>
      </Box>

      {/* Mobile drawer */}
      <Drawer
        anchor={lang === "ar" ? "right" : "left"}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        PaperProps={{
          sx: { width: "min(86vw, 360px)", background: c.bg, borderInlineEnd: `2px solid ${c.ink}` },
        }}
      >
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", p: "12px 16px", borderBottom: `2px solid ${c.ink}` }}>
          <Box component="img" src="/images/berwaz/logo.png" alt="" sx={{ height: 48 }} />
          <Box component="button" aria-label={t.bz.a11y.close} onClick={() => setDrawerOpen(false)} sx={iconBtn}>
            <CloseIcon />
          </Box>
        </Box>
        <Box component="nav" sx={{ display: "flex", flexDirection: "column", p: "8px 16px" }}>
          {links.map((l) => (
            <Box
              key={l.key}
              component={Link}
              href={l.href}
              sx={{
                fontFamily: displayFont,
                fontSize: 30,
                lineHeight: 1.1,
                color: c.ink,
                textDecoration: "none",
                py: "12px",
                borderBottom: `1px solid ${c.line}`,
              }}
            >
              {l.label}
            </Box>
          ))}
        </Box>
        <Box sx={{ display: "flex", flexDirection: "column", gap: "10px", p: "16px" }}>
          {status === "authenticated" ? (
            <>
              <Box sx={{ fontSize: 13, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: c.muted }}>
                {firstName ? `Hi, ${firstName}` : "Your account"}
              </Box>
              {accountLinks.map((l) => (
                <Box key={l.href} component={Link} href={l.href} sx={{ fontWeight: 700, fontSize: 17, color: c.ink, textDecoration: "none", py: "6px" }}>
                  {l.label}
                </Box>
              ))}
              <Box component="button" onClick={() => signOut({ callbackUrl: "/" })} sx={{ alignSelf: "flex-start", border: 0, background: "none", p: "6px 0", font: "inherit", fontSize: 15, color: c.muted, textDecoration: "underline", cursor: "pointer" }}>
                Sign out
              </Box>
            </>
          ) : (
            <Box
              component="button"
              onClick={() => {
                setDrawerOpen(false);
                setAuthOpen(true);
              }}
              sx={{ height: 46, border: `2px solid ${c.ink}`, background: c.ink, color: c.bg, fontWeight: 700, fontSize: 15, cursor: "pointer", fontFamily: "inherit" }}
            >
              Sign in / Register
            </Box>
          )}
          <Box component={Link} href="/track" sx={{ fontWeight: 700, fontSize: 15, color: c.ink, py: "6px" }}>
            Track an order
          </Box>
        </Box>
      </Drawer>

      <Menu
        anchorEl={menuAnchor}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        transformOrigin={{ vertical: "top", horizontal: "right" }}
        slotProps={{ paper: { sx: { minWidth: 220, mt: "6px" } } }}
      >
        <Box sx={{ px: "16px", py: "8px", fontSize: 12, fontWeight: 700, letterSpacing: "0.12em", textTransform: "uppercase", color: c.muted }}>
          {firstName ? `Hi, ${firstName}` : "Your account"}
        </Box>
        {accountLinks.map((l) => (
          <MenuItem key={l.href} component={Link} href={l.href} onClick={() => setMenuAnchor(null)} sx={{ fontWeight: 600 }}>
            {l.label}
          </MenuItem>
        ))}
        <MenuItem component={Link} href="/track" onClick={() => setMenuAnchor(null)} sx={{ fontWeight: 600 }}>
          Track an order
        </MenuItem>
        <Divider />
        <MenuItem onClick={() => signOut({ callbackUrl: "/" })} sx={{ color: c.muted }}>
          Sign out
        </MenuItem>
      </Menu>

      <AuthFlow open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
