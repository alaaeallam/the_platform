"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, ui } from "../theme";
import { pickName } from "../i18n";
import { productBadge } from "../ProductCard";
import Gallery from "./Gallery";
import BuyBox from "./BuyBox";
import CrossSell from "./CrossSell";

export default function ProductDetailContent() {
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug");
  const { t, lang } = useLocale();

  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!slug) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    (async () => {
      try {
        const res = await fetch(`${process.env.API}/products/${slug}`);
        const data = await res.json();
        if (!cancelled && data.success) {
          setProduct(data.product);
          setVariants(data.variants || []);
          setSelectedVariant(data.variants?.[0] || null);
        } else if (!cancelled) {
          setProduct(null);
        }
      } catch (err) {
        console.error("Failed to load product", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (loading) {
    return <Box sx={{ py: "96px", textAlign: "center", color: c.muted }}>{t.loading}</Box>;
  }

  if (!product) {
    return (
      <Box sx={{ ...ui.container, py: "96px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "24px" }}>
        <Box component="h1" sx={ui.h2}>404</Box>
        <Box component={Link} href="/category" sx={ui.btnPrimary}>{t.bz.heroCta}</Box>
      </Box>
    );
  }

  const name = pickName(product, lang);
  const cat = product.category?.[0];
  const media = selectedVariant?.media?.length ? selectedVariant.media : product.media;

  return (
    <Box>
      {/* leave room under the footer for the mobile sticky add-to-cart bar */}
      <style>{`@media (max-width: 899.95px) { footer { padding-bottom: 80px; } }`}</style>
      <Box sx={{ ...ui.container, pt: { xs: 0, md: "24px" } }}>
        <Box component="nav" aria-label="Breadcrumb" sx={{ display: { xs: "none", md: "block" }, fontSize: 13, color: c.muted, mb: "20px" }}>
          <Box component={Link} href="/" sx={{ color: c.ink }}>{t.bz.home}</Box>
          {" / "}
          {cat && (
            <>
              <Box component={Link} href={`/category?cat=${cat.slug}`} sx={{ color: c.ink }}>{pickName(cat, lang)}</Box>
              {" / "}
            </>
          )}
          <span>{name}</span>
        </Box>

        <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1.1fr) minmax(0, 1fr)" }, gap: { xs: "24px", md: "56px" }, alignItems: "start" }}>
          <Box sx={{ position: { md: "sticky" }, top: { md: 120 } }}>
            <Gallery media={media} alt={name} badge={productBadge(product)} />
          </Box>
          <BuyBox
            product={product}
            variants={variants}
            selectedVariant={selectedVariant}
            setSelectedVariant={setSelectedVariant}
          />
        </Box>
      </Box>
      <CrossSell categorySlug={cat?.slug} excludeId={product._id} />
    </Box>
  );
}
