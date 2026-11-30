"use client";

import Link from "next/link";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "../theme";
import { useSiteSettings } from "../useSiteSettings";
import { useWhatsappHref } from "../useWhatsapp";
import { ArrowIcon, BrushIcon, GiftIcon, ShieldIcon } from "../ui/Icons";

const FALLBACK_HERO = "/images/berwaz/hero.jpg";

export default function Hero() {
  const { t, lang } = useLocale();
  const settings = useSiteSettings();
  const bz = t.bz;

  // Admin-editable overrides (Settings → hero). Fall back to the Berwaz copy.
  const eyebrow = (lang === "ar" ? settings.heroEyebrowAr : settings.heroEyebrowEn) || bz.heroEyebrow;
  const customTitle = lang === "ar" ? settings.heroTitleAr : settings.heroTitleEn;
  const ctaLabel = (lang === "ar" ? settings.heroButtonAr : settings.heroButtonEn) || bz.heroCta;
  const image = settings.heroImage || FALLBACK_HERO;
  const commissionHref = useWhatsappHref(bz.heroCta2) || "/category";

  const trustIcons = [BrushIcon, GiftIcon, ShieldIcon];

  return (
    <Box
      component="section"
      sx={{
        ...ui.container,
        pt: { xs: "24px", md: "72px" },
        pb: { xs: "48px", md: "96px" },
        display: "flex",
        flexDirection: { xs: "column-reverse", md: "row" },
        gap: { xs: "32px", md: "64px" },
        alignItems: "center",
      }}
    >
      {/* Copy */}
      <Box sx={{ flex: { xs: "0 0 auto", md: "1 1 440px" }, minWidth: 0, width: "100%", display: "flex", flexDirection: "column", gap: { xs: "20px", md: "28px" } }}>
        <Box component="p" sx={ui.eyebrow}>{eyebrow}</Box>
        <Box
          component="h1"
          sx={{
            m: 0,
            fontFamily: displayFont,
            fontWeight: 400,
            fontSize: { xs: 48, sm: 60, md: "clamp(56px, 6.4vw, 96px)" },
            lineHeight: 0.98,
            letterSpacing: "-0.01em",
            whiteSpace: customTitle ? "pre-line" : undefined,
          }}
        >
          {customTitle || (
            <>
              {bz.heroTitleA}{" "}
              <Box component="em" sx={{ color: c.rust }}>{bz.heroTitleB}</Box>
            </>
          )}
        </Box>
        <Box component="p" sx={{ m: 0, fontSize: { xs: 16, md: 19 }, lineHeight: 1.6, color: c.body, maxWidth: 500 }}>
          {bz.heroBody}
        </Box>
        <Box sx={{ display: "flex", gap: "16px", flexWrap: "wrap", flexDirection: { xs: "column", sm: "row" } }}>
          <Box component={Link} href="/category" sx={ui.btnPrimary}>
            {ctaLabel}
            <ArrowIcon size={18} style={{ transform: lang === "ar" ? "scaleX(-1)" : undefined }} />
          </Box>
          <Box
            component={commissionHref.startsWith("http") ? "a" : Link}
            href={commissionHref}
            target={commissionHref.startsWith("http") ? "_blank" : undefined}
            rel={commissionHref.startsWith("http") ? "noopener noreferrer" : undefined}
            sx={ui.btnSecondary}
          >
            {bz.heroCta2}
          </Box>
        </Box>
        <Box
          sx={{
            display: { xs: "none", sm: "flex" },
            gap: "28px",
            flexWrap: "wrap",
            pt: "14px",
            borderTop: `1px solid ${c.line}`,
            fontSize: 14,
            color: c.muted,
          }}
        >
          {bz.trust.map((label, i) => {
            const Icon = trustIcons[i] || BrushIcon;
            return (
              <Box key={label} component="span" sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <Icon size={18} style={{ color: c.ink }} />
                {label}
              </Box>
            );
          })}
        </Box>
      </Box>

      {/* Framed artwork */}
      <Box
        sx={{
          flex: { xs: "0 0 auto", md: "1 1 480px" },
          minWidth: 0,
          width: "100%",
          position: "relative",
          height: { xs: 400, sm: 520, md: 620 },
        }}
      >
        <Box aria-hidden sx={{ position: "absolute", insetInlineStart: 0, top: { xs: 40, md: 60 }, width: { xs: 110, md: 180 }, height: { xs: 140, md: 220 }, background: c.teal, border: `3px solid ${c.ink}`, clipPath: "polygon(0 0, 100% 30%, 70% 100%, 0 80%)" }} />
        <Box aria-hidden sx={{ position: "absolute", insetInlineEnd: 0, bottom: 20, width: { xs: 120, md: 200 }, height: { xs: 120, md: 200 }, background: c.yellow, border: `3px solid ${c.ink}`, clipPath: "polygon(30% 0, 100% 0, 100% 100%, 0 70%)" }} />
        <Box aria-hidden sx={{ position: "absolute", insetInlineEnd: { xs: 10, md: 30 }, top: 0, width: { xs: 76, md: 120 }, height: { xs: 76, md: 120 }, background: c.magenta, borderRadius: "999px", border: `3px solid ${c.ink}` }} />
        <Box
          sx={{
            position: "absolute",
            insetInline: { xs: 28, md: 60 },
            top: 20,
            bottom: 0,
            border: `3px solid ${c.ink}`,
            ...ui.arch,
            overflow: "hidden",
            background: c.white,
            boxShadow: `10px 10px 0 ${c.ink}`,
          }}
        >
          <Box
            component="img"
            src={image}
            alt="Cubist painting by Rania Maged"
            sx={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 30%", display: "block" }}
          />
        </Box>
        {!settings.heroImage && (
          <Box
            sx={{
              position: "absolute",
              insetInlineStart: { xs: 8, md: 24 },
              bottom: 36,
              background: c.bg,
              border: `2px solid ${c.ink}`,
              p: "10px 14px",
              fontSize: 13,
              lineHeight: 1.4,
              display: { xs: "none", sm: "block" },
            }}
          >
            <Box component="span" sx={{ display: "block", fontWeight: 700 }}>{bz.heroCaptionTitle}</Box>
            <Box component="span" sx={{ color: c.muted }}>{bz.heroCaptionMeta}</Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
