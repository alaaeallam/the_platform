"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useSelector } from "react-redux";
import { useSession } from "next-auth/react";
import { Box, Drawer } from "@mui/material";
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
  const { t, lang, setLang } = useLocale();
  const { status } = useSession();
  const categories = useTopCategories();
  const items = useSelector((state) => state.guestCart.items);
  const count = items.reduce((sum, i) => sum + (i.qty || 0), 0);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  // close the mobile drawer whenever the route changes
  useEffect(() => setDrawerOpen(false), [pathname, searchParams]);

  const activeCat = pathname === "/category" ? searchParams.get("cat") || "all" : null;
  const navCats = categories.slice(0, NAV_CATEGORY_LIMIT);

  const openAccount = () => {
    if (status === "authenticated") router.push("/dashboard/customer");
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

  const langToggle = (
    <Box
      component="button"
      onClick={() => setLang(lang === "ar" ? "en" : "ar")}
      sx={{
        height: 32,
        px: "10px",
        border: `1.5px solid ${c.ink}`,
        background: "transparent",
        color: c.ink,
        fontSize: 13,
        fontWeight: 700,
        cursor: "pointer",
        fontFamily: "inherit",
      }}
    >
      {t.langLabel}
    </Box>
  );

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
            <Box sx={{ display: { xs: "none", md: "block" }, mr: "8px" }}>{langToggle}</Box>
            <Box component={Link} href="/category" aria-label={t.bz.a11y.search} sx={iconBtn}>
              <SearchIcon />
            </Box>
            <Box
              component="button"
              onClick={openAccount}
              aria-label={t.bz.a11y.account}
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
        <Box sx={{ display: "flex", gap: "12px", alignItems: "center", p: "16px" }}>
          <Box
            component="button"
            onClick={() => {
              setDrawerOpen(false);
              openAccount();
            }}
            sx={{
              flex: 1,
              height: 44,
              border: `2px solid ${c.ink}`,
              background: "transparent",
              fontWeight: 700,
              fontSize: 15,
              cursor: "pointer",
              fontFamily: "inherit",
              color: c.ink,
            }}
          >
            {t.bz.a11y.account}
          </Box>
          {langToggle}
        </Box>
      </Drawer>

      <AuthFlow open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}
