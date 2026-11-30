"use client";

import Link from "next/link";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, ui } from "../theme";
import { pickName } from "../i18n";
import { useTopCategories } from "../useStoreData";
import SectionHead from "../ui/SectionHead";

// Used when a category has no image of its own yet.
const FALLBACKS = [
  { src: "/images/berwaz/hero.jpg", pos: "50% 40%" },
  { src: "/images/berwaz/woman.jpg", pos: "50% 30%" },
  { src: "/images/berwaz/man.jpg", pos: "40% 40%" },
  { src: "/images/berwaz/hero.jpg", pos: "85% 50%" },
  { src: "/images/berwaz/hero.jpg", pos: "15% 50%" },
  { src: "/images/berwaz/man.jpg", pos: "70% 30%" },
];

export default function Collections() {
  const { t, lang } = useLocale();
  const categories = useTopCategories();
  if (categories.length === 0) return null;

  return (
    <Box component="section" sx={{ ...ui.container, pt: { xs: "48px", md: "96px" }, pb: "48px", display: "flex", flexDirection: "column", gap: { xs: "24px", md: "40px" } }}>
      <SectionHead
        eyebrow={t.bz.collectionsEyebrow}
        title={t.bz.collectionsTitle}
        action={
          <Box component={Link} href="/category" sx={{ fontWeight: 700, fontSize: 15, color: c.ink }}>
            {t.bz.browseAll}
          </Box>
        }
      />
      <Box
        sx={{
          display: { xs: "flex", md: "grid" },
          gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
          gap: { xs: "16px", md: "20px" },
          overflowX: { xs: "auto", md: "visible" },
          scrollSnapType: "x mandatory",
          mx: { xs: "-16px", md: 0 },
          px: { xs: "16px", md: 0 },
          pb: { xs: "8px", md: 0 },
        }}
      >
        {categories.map((cat, i) => {
          const fb = FALLBACKS[i % FALLBACKS.length];
          return (
            <Box
              key={cat._id}
              component={Link}
              href={`/category?cat=${cat.slug}`}
              sx={{
                display: "flex",
                flexDirection: "column",
                gap: "14px",
                textDecoration: "none",
                color: c.ink,
                flex: { xs: "0 0 42%", sm: "0 0 30%", md: "initial" },
                scrollSnapAlign: "start",
                "&:hover": { color: c.ink },
                "&:hover img": { transform: "scale(1.03)" },
              }}
            >
              <Box sx={{ aspectRatio: "3 / 4", border: `2px solid ${c.ink}`, ...ui.arch, overflow: "hidden", background: c.white }}>
                <Box
                  component="img"
                  src={cat.image || fb.src}
                  alt=""
                  loading="lazy"
                  sx={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: cat.image ? "50% 50%" : fb.pos, display: "block", transition: "transform .4s ease" }}
                />
              </Box>
              <Box component="span" sx={{ fontWeight: 700, fontSize: 16 }}>{pickName(cat, lang)}</Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
