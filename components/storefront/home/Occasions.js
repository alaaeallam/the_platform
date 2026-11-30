"use client";

import Link from "next/link";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "../theme";
import { useOccasions } from "../useStoreData";
import SectionHead from "../ui/SectionHead";
import { ArrowIcon } from "../ui/Icons";

const TILE_COLORS = [c.yellow, c.sage, c.pink, c.sky, c.apricot, c.lilac];

// Occasions are the store's active Tags (Ramadan, Christmas, …),
// managed from Admin → Tags.
export default function Occasions() {
  const { t, dir } = useLocale();
  const tags = useOccasions();
  if (tags.length === 0) return null;

  return (
    <Box component="section" sx={{ ...ui.container, py: { xs: "56px", md: "96px" }, display: "flex", flexDirection: "column", gap: { xs: "24px", md: "36px" } }}>
      <SectionHead eyebrow={t.bz.occasionsEyebrow} title={t.bz.occasionsTitle} />
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(auto-fill, minmax(180px, 1fr))" },
          // phones: an odd last tile spans the row instead of leaving an empty black cell
          "& > a:last-of-type:nth-of-type(odd)": { gridColumn: { xs: "1 / -1", md: "auto" } },
          gap: "3px",
          background: c.ink,
          border: `3px solid ${c.ink}`,
        }}
      >
        {tags.map((tag, i) => (
          <Box
            key={tag._id}
            component={Link}
            href={`/category?tag=${tag.slug}`}
            sx={{
              background: TILE_COLORS[i % TILE_COLORS.length],
              color: c.ink,
              textDecoration: "none",
              p: { xs: "20px 16px", md: "28px 22px" },
              minHeight: { xs: 130, md: 150 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              gap: "16px",
              transition: "filter .2s ease",
              "&:hover": { color: c.ink, filter: "brightness(1.05)" },
            }}
          >
            <Box component="span" sx={{ fontFamily: displayFont, fontSize: { xs: 26, md: 30 }, lineHeight: 1 }}>{tag.name}</Box>
            <Box component="span" sx={{ fontSize: 14, fontWeight: 700, display: "flex", alignItems: "center", gap: "6px" }}>
              {t.bz.shop}
              <ArrowIcon size={16} style={dir === "rtl" ? { transform: "scaleX(-1)" } : undefined} />
            </Box>
          </Box>
        ))}
      </Box>
    </Box>
  );
}
