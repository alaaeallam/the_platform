"use client";

import Link from "next/link";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont } from "./theme";
import { formatMoney } from "./money";
import { pickName } from "./i18n";

const BADGE_COLORS = [c.yellow, c.sage, c.pink, c.sky, c.apricot, c.lilac];

export function productPricing(p) {
  const price = Number(p?.price) || 0;
  const special = Number(p?.special_price) || 0;
  const onSale = special > 0 && price > 0 && special < price;
  return {
    current: onSale ? special : price || special,
    was: onSale ? price : null,
    discount: onSale ? Math.round((1 - special / price) * 100) : 0,
  };
}

export function productBadge(p) {
  const { discount } = productPricing(p);
  if (discount > 0) return { label: `-${discount}%`, bg: c.orange };
  const tag = p?.tag_id?.[0]?.name;
  if (!tag) return null;
  const i = [...tag].reduce((s, ch) => s + ch.charCodeAt(0), 0) % BADGE_COLORS.length;
  return { label: tag.toUpperCase(), bg: BADGE_COLORS[i] };
}

export function Badge({ badge }) {
  if (!badge) return null;
  return (
    <Box
      component="span"
      sx={{
        position: "absolute",
        top: 12,
        insetInlineStart: 12,
        background: badge.bg,
        color: c.ink,
        border: `2px solid ${c.ink}`,
        fontSize: 12,
        fontWeight: 700,
        padding: "3px 9px",
        letterSpacing: "0.04em",
        zIndex: 1,
      }}
    >
      {badge.label}
    </Box>
  );
}

export default function ProductCard({ product, width }) {
  const { lang } = useLocale();
  if (!product) return null;

  const image = product.media?.find((m) => m.type === "image");
  const name = pickName(product, lang);
  const catName = pickName(product.category?.[0], lang);
  const { current, was } = productPricing(product);

  return (
    <Box
      component={Link}
      href={`/productdetails?slug=${product.slug}`}
      sx={{
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        textDecoration: "none",
        color: c.ink,
        width: width || "100%",
        flex: width ? "0 0 auto" : undefined,
        minWidth: 0,
        "&:hover": { color: c.ink },
        "&:hover img": { transform: "scale(1.03)" },
      }}
    >
      <Box
        sx={{
          position: "relative",
          aspectRatio: "4 / 5",
          border: `2px solid ${c.ink}`,
          overflow: "hidden",
          background: c.white,
        }}
      >
        {image?.url ? (
          <Box
            component="img"
            src={image.url}
            alt={name}
            loading="lazy"
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              display: "block",
              transition: "transform .4s ease",
            }}
          />
        ) : (
          <Box sx={{ width: "100%", height: "100%", background: `repeating-linear-gradient(135deg, ${c.sand} 0 10px, ${c.bg} 10px 20px)` }} />
        )}
        <Badge badge={productBadge(product)} />
      </Box>
      <Box sx={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        {catName && <Box component="span" sx={{ fontSize: 13, color: c.muted }}>{catName}</Box>}
        <Box
          component="span"
          sx={{ fontFamily: displayFont, fontSize: { xs: 21, md: 26 }, lineHeight: 1.1, overflowWrap: "anywhere" }}
        >
          {name}
        </Box>
        <Box component="span" sx={{ display: "flex", gap: "8px", alignItems: "baseline", flexWrap: "wrap" }}>
          <Box component="span" sx={{ fontWeight: 700, fontSize: 16 }}>{formatMoney(current)}</Box>
          {was && (
            <Box component="span" sx={{ fontSize: 13, color: c.muted, textDecoration: "line-through" }}>
              {formatMoney(was)}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
