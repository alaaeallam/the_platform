"use client";

import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, ui } from "../theme";
import ProductCard from "../ProductCard";
import SectionHead from "../ui/SectionHead";
import { ArrowIcon, ArrowBackIcon } from "../ui/Icons";

export default function BestSellers() {
  const { t, dir } = useLocale();
  const [products, setProducts] = useState([]);
  const rail = useRef(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${process.env.API}/product?page=1&limit=8`);
        const data = await res.json();
        if (!cancelled && Array.isArray(data)) setProducts(data);
      } catch (err) {
        console.error("Failed to load products", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (products.length === 0) return null;

  const scroll = (forward) => {
    const el = rail.current;
    if (!el) return;
    const step = el.clientWidth * 0.8;
    const sign = dir === "rtl" ? -1 : 1;
    el.scrollBy({ left: (forward ? step : -step) * sign, behavior: "smooth" });
  };

  const arrowBtn = (filled) => ({
    width: 48,
    height: 48,
    border: `2px solid ${c.ink}`,
    background: filled ? c.ink : "transparent",
    color: filled ? c.bg : c.ink,
    cursor: "pointer",
    display: { xs: "none", md: "grid" },
    placeItems: "center",
  });
  const flip = dir === "rtl" ? { transform: "scaleX(-1)" } : undefined;

  return (
    <Box component="section" sx={{ ...ui.container, pt: "48px", pb: { xs: "56px", md: "96px" }, display: "flex", flexDirection: "column", gap: { xs: "24px", md: "40px" } }}>
      <SectionHead
        eyebrow={t.bz.bestEyebrow}
        title={t.bz.bestTitle}
        action={
          <Box sx={{ display: "flex", gap: "8px" }}>
            <Box component="button" aria-label={t.bz.a11y.prev} onClick={() => scroll(false)} sx={arrowBtn(false)}>
              <ArrowBackIcon size={18} style={flip} />
            </Box>
            <Box component="button" aria-label={t.bz.a11y.next} onClick={() => scroll(true)} sx={arrowBtn(true)}>
              <ArrowIcon size={18} style={flip} />
            </Box>
          </Box>
        }
      />
      <Box
        ref={rail}
        sx={{
          display: { xs: "grid", md: "flex" },
          gridTemplateColumns: "1fr 1fr",
          gap: { xs: "28px 14px", md: "28px" },
          overflowX: { md: "auto" },
          scrollSnapType: { md: "x mandatory" },
          scrollbarWidth: "none",
          "&::-webkit-scrollbar": { display: "none" },
          "& > *": {
            flex: { md: "0 0 calc((100% - 84px) / 4)" },
            scrollSnapAlign: "start",
          },
          // mobile shows the first four as a 2×2 grid
          "& > :nth-of-type(n+5)": { display: { xs: "none", md: "flex" } },
        }}
      >
        {products.map((p) => (
          <ProductCard key={p._id || p.slug} product={p} />
        ))}
      </Box>
    </Box>
  );
}
