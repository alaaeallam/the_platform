"use client";

import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { ui } from "../theme";
import ProductCard from "../ProductCard";
import SectionHead from "../ui/SectionHead";

export default function CrossSell({ categorySlug, excludeId }) {
  const { t } = useLocale();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const qs = categorySlug ? `limit=5&category=${encodeURIComponent(categorySlug)}` : "limit=5";
        let res = await fetch(`${process.env.API}/product?${qs}`);
        let data = await res.json();
        let list = Array.isArray(data) ? data.filter((p) => p._id !== excludeId) : [];
        // not enough in this category? top up from the whole shop
        if (list.length < 4) {
          res = await fetch(`${process.env.API}/product?limit=8`);
          data = await res.json();
          const extra = Array.isArray(data) ? data.filter((p) => p._id !== excludeId && !list.some((x) => x._id === p._id)) : [];
          list = [...list, ...extra];
        }
        if (!cancelled) setProducts(list.slice(0, 4));
      } catch (err) {
        console.error("Failed to load cross-sell products", err);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [categorySlug, excludeId]);

  if (products.length === 0) return null;

  return (
    <Box component="section" sx={{ ...ui.container, py: { xs: "48px", md: "80px" }, display: "flex", flexDirection: "column", gap: { xs: "24px", md: "36px" } }}>
      <SectionHead title={t.bz.alsoLove} />
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(4, 1fr)" }, gap: { xs: "28px 14px", md: "28px" } }}>
        {products.map((p) => (
          <ProductCard key={p._id || p.slug} product={p} />
        ))}
      </Box>
    </Box>
  );
}
