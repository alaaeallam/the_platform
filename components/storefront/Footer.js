"use client";

import Link from "next/link";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont } from "./theme";
import { pickName } from "./i18n";
import { useTopCategories } from "./useStoreData";
import { useSiteSettings } from "./useSiteSettings";
import { whatsappHref as waHref } from "@/utils/phone";
import GlassStrip from "./ui/GlassStrip";
import { FacebookIcon, InstagramIcon, XIcon, WhatsappIcon } from "./ui/Icons";

const FACEBOOK_URL = "https://www.facebook.com/berwaz.raniamaged";
const INSTAGRAM_URL = "https://www.instagram.com/berwaz.rania/";
const X_URL = "https://x.com/RaniaMaged18";

const colTitle = {
  fontSize: 13,
  fontWeight: 700,
  letterSpacing: "0.14em",
  textTransform: "uppercase",
  color: c.yellow,
};
const footLink = {
  color: c.bg,
  textDecoration: "none",
  "&:hover": { color: c.bg, textDecoration: "underline", textUnderlineOffset: "4px" },
};
const socialBtn = {
  width: 44,
  height: 44,
  border: `1.5px solid ${c.bg}`,
  display: "grid",
  placeItems: "center",
  color: c.bg,
  "&:hover": { background: c.bg, color: c.ink },
};

export default function Footer() {
  const { t, lang } = useLocale();
  const categories = useTopCategories().slice(0, 6);
  const { whatsappNumber } = useSiteSettings();
  const whatsappHref = waHref(whatsappNumber);
  const L = t.bz.footerLinks;

  return (
    <Box component="footer" sx={{ background: c.ink, color: c.bg }}>
      <GlassStrip variant="thin" />
      <Box
        sx={{
          maxWidth: 1280,
          mx: "auto",
          px: { xs: "16px", md: "40px" },
          pt: { xs: "48px", md: "72px" },
          pb: "40px",
          display: "flex",
          flexDirection: "column",
          gap: { xs: "40px", md: "56px" },
        }}
      >
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" },
            gap: "40px",
          }}
        >
          <Box sx={{ display: "flex", flexDirection: "column", gap: "16px", gridColumn: { xs: "1 / -1", md: "auto" } }}>
            <Box sx={{ fontFamily: displayFont, fontSize: 40, lineHeight: 1 }}>{t.bz.footerBrand}</Box>
            <Box sx={{ fontSize: 15, color: c.onDark, lineHeight: 1.6 }}>{t.bz.footerAbout}</Box>
            <Box sx={{ display: "flex", gap: "8px" }}>
              <Box component="a" href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" aria-label="Berwaz on Facebook" sx={socialBtn}>
                <FacebookIcon size={18} />
              </Box>
              <Box component="a" href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Berwaz on Instagram" sx={socialBtn}>
                <InstagramIcon size={18} />
              </Box>
              <Box component="a" href={X_URL} target="_blank" rel="noopener noreferrer" aria-label="Rania Maged on X" sx={socialBtn}>
                <XIcon size={16} />
              </Box>
              {whatsappHref && (
                <Box component="a" href={whatsappHref} target="_blank" rel="noopener noreferrer" aria-label="Berwaz on WhatsApp" sx={socialBtn}>
                  <WhatsappIcon size={18} />
                </Box>
              )}
            </Box>
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: 15 }}>
            <Box component="span" sx={colTitle}>{t.bz.footerShop}</Box>
            <Box component={Link} href="/category" sx={footLink}>{t.bz.shopAll}</Box>
            {categories.map((cat) => (
              <Box key={cat._id} component={Link} href={`/category?cat=${cat.slug}`} sx={footLink}>
                {pickName(cat, lang)}
              </Box>
            ))}
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: 15 }}>
            <Box component="span" sx={colTitle}>{t.bz.footerHelp}</Box>
            <Box component={Link} href="/track" sx={footLink}>{L.track}</Box>
            <Box component={Link} href="/cart" sx={footLink}>{L.bag}</Box>
            <Box component={Link} href="/dashboard/customer/profile" sx={footLink}>{L.account}</Box>
            {whatsappHref && (
              <Box component="a" href={whatsappHref} target="_blank" rel="noopener noreferrer" sx={footLink}>{L.contact}</Box>
            )}
          </Box>

          <Box sx={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: 15 }}>
            <Box component="span" sx={colTitle}>{t.bz.footerBrand}</Box>
            <Box component={Link} href="/#about" sx={footLink}>{L.about}</Box>
            {whatsappHref && (
              <Box component="a" href={whatsappHref} target="_blank" rel="noopener noreferrer" sx={footLink}>{L.commission}</Box>
            )}
          </Box>
        </Box>

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            gap: "16px",
            flexWrap: "wrap",
            pt: "24px",
            borderTop: `1px solid ${c.lineDark}`,
            fontSize: 13,
            color: "#B8AEA2",
          }}
        >
          <span>© {new Date().getFullYear()} {t.bz.rights}</span>
          <span>EGP</span>
        </Box>
      </Box>
    </Box>
  );
}
