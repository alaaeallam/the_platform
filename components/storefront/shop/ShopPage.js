"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Box } from "@mui/material";
import { useSearchParams } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "../theme";
import ProductCard, { productPricing } from "../ProductCard";
import { pickName } from "../i18n";
import { useCategories, useOccasions } from "../useStoreData";
import { useWhatsappHref } from "../useWhatsapp";

const PAGE_SIZE = 12;
// EGP price buckets — keep in sync with t.bz.priceRanges
const PRICE_BUCKETS = [
  (p) => p < 1000,
  (p) => p >= 1000 && p <= 3000,
  (p) => p > 3000,
];

const chip = (active) => ({
  flex: "0 0 auto",
  height: 40,
  px: "14px",
  border: `2px solid ${c.ink}`,
  background: active ? c.ink : "transparent",
  color: active ? c.bg : c.ink,
  fontSize: 14,
  fontWeight: 600,
  textDecoration: "none",
  display: "inline-flex",
  alignItems: "center",
  whiteSpace: "nowrap",
  "&:hover": { color: active ? c.bg : c.ink, background: active ? c.ink : c.sand },
});

const sideTitle = {
  ...ui.eyebrow,
  color: c.ink,
  pb: "8px",
  borderBottom: `1px solid ${c.line}`,
  mb: "12px",
};

export default function ShopPage() {
  const searchParams = useSearchParams();
  const activeCat = searchParams.get("cat") || "";
  const activeTag = searchParams.get("tag") || "";
  const { t, lang } = useLocale();
  const bz = t.bz;

  const categories = useCategories();
  const tags = useOccasions();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [price, setPrice] = useState(-1);
  const [sort, setSort] = useState("featured");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const commissionHref = useWhatsappHref(bz.promoCta);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setVisible(PAGE_SIZE);
    (async () => {
      try {
        const qs = new URLSearchParams({ limit: "200" });
        if (activeCat) qs.set("category", activeCat);
        if (activeTag) qs.set("tag", activeTag);
        const res = await fetch(`${process.env.API}/product?${qs}`);
        const data = await res.json();
        if (!cancelled) setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Failed to load products", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeCat, activeTag]);

  const shown = useMemo(() => {
    let list = products;
    if (price >= 0) list = list.filter((p) => PRICE_BUCKETS[price](productPricing(p).current));
    if (sort === "priceAsc" || sort === "priceDesc") {
      const dirn = sort === "priceAsc" ? 1 : -1;
      list = [...list].sort((a, b) => (productPricing(a).current - productPricing(b).current) * dirn);
    }
    return list;
  }, [products, price, sort]);

  const currentCat = categories.find((x) => x.slug === activeCat);
  const currentTag = tags.find((x) => x.slug === activeTag);
  const title = currentCat ? pickName(currentCat, lang) : currentTag ? currentTag.name : bz.collectionTitle;
  const topCats = categories.filter((x) => !x.parent_id);

  const priceOptions = [bz.anyPrice, ...bz.priceRanges];

  const sortSelect = (
    <Box component="label" sx={{ display: "flex", alignItems: "center", gap: "10px", fontSize: 14, fontWeight: 600 }}>
      <Box component="span" sx={{ display: { xs: "none", sm: "inline" } }}>{bz.sortBy}</Box>
      <Box
        component="select"
        value={sort}
        onChange={(e) => setSort(e.target.value)}
        sx={{ height: 42, border: `2px solid ${c.ink}`, background: c.white, px: "10px", font: "inherit", fontSize: 14, color: c.ink, borderRadius: 0, minWidth: 150 }}
      >
        <option value="featured">{bz.sort.featured}</option>
        <option value="priceAsc">{bz.sort.priceAsc}</option>
        <option value="priceDesc">{bz.sort.priceDesc}</option>
      </Box>
    </Box>
  );

  return (
    <Box>
      {/* Header band */}
      <Box sx={{ background: c.sand, borderBottom: `2px solid ${c.ink}` }}>
        <Box sx={{ ...ui.container, py: { xs: "28px", md: "48px" }, display: "flex", justifyContent: "space-between", alignItems: "center", gap: "32px" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: "14px", minWidth: 0 }}>
            <Box component="nav" aria-label="Breadcrumb" sx={{ fontSize: 13, color: c.muted }}>
              <Box component={Link} href="/" sx={{ color: c.ink }}>{bz.home}</Box>
              {" / "}
              {currentCat || currentTag ? (
                <>
                  <Box component={Link} href="/category" sx={{ color: c.ink }}>{bz.shopAll}</Box>
                  {" / "}
                  <span>{title}</span>
                </>
              ) : (
                <span>{bz.shopAll}</span>
              )}
            </Box>
            <Box component="h1" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: { xs: 44, md: 80 }, lineHeight: 1 }}>{title}</Box>
            <Box component="p" sx={{ m: 0, fontSize: { xs: 15, md: 17 }, color: c.body, lineHeight: 1.6, maxWidth: 520 }}>{bz.collectionBody}</Box>
          </Box>
          <Box aria-hidden sx={{ display: { xs: "none", md: "flex" }, border: `3px solid ${c.ink}`, height: 120, width: 260, flex: "0 0 auto", gap: "3px", background: c.ink }}>
            <Box sx={{ flex: 3, background: `linear-gradient(160deg, ${c.orange} 62%, ${c.ink} 62%)` }} />
            <Box sx={{ flex: 1.4, background: c.teal }} />
            <Box sx={{ flex: 3, background: c.yellow }} />
            <Box sx={{ flex: 1.4, background: c.magenta }} />
          </Box>
        </Box>
      </Box>

      {/* Category chips */}
      <Box sx={{ ...ui.container, pt: { xs: "20px", md: "28px" } }}>
        <Box sx={{ display: "flex", gap: "10px", overflowX: "auto", pb: "4px", mx: { xs: "-16px", md: 0 }, px: { xs: "16px", md: 0 }, flexWrap: { md: "wrap" } }}>
          <Box component={Link} href="/category" sx={chip(!activeCat && !activeTag)}>{t.all}</Box>
          {topCats.map((cat) => (
            <Box key={cat._id} component={Link} href={`/category?cat=${cat.slug}`} sx={chip(activeCat === cat.slug)}>
              {pickName(cat, lang)}
            </Box>
          ))}
        </Box>
      </Box>

      <Box sx={{ ...ui.container, py: { xs: "24px", md: "36px" }, display: "flex", gap: "48px", alignItems: "flex-start" }}>
        {/* Sidebar (desktop) */}
        <Box component="aside" sx={{ display: { xs: "none", md: "flex" }, flexDirection: "column", gap: "32px", width: 220, flex: "0 0 auto" }}>
          {tags.length > 0 && (
            <Box>
              <Box sx={sideTitle}>{bz.occasionsEyebrow}</Box>
              <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {tags.map((tag) => (
                  <Box
                    key={tag._id}
                    component={Link}
                    href={activeTag === tag.slug ? "/category" : `/category?tag=${tag.slug}`}
                    sx={{ display: "flex", alignItems: "center", gap: "10px", fontSize: 15, color: c.ink, textDecoration: "none" }}
                  >
                    <Box component="span" sx={{ width: 18, height: 18, border: `2px solid ${c.ink}`, background: activeTag === tag.slug ? c.ink : c.white, flex: "0 0 auto" }} />
                    {tag.name}
                  </Box>
                ))}
              </Box>
            </Box>
          )}
          <Box role="radiogroup" aria-label={bz.price}>
            <Box sx={sideTitle}>{bz.price}</Box>
            <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {priceOptions.map((label, i) => {
                const value = i - 1;
                const on = price === value;
                return (
                  <Box
                    key={label}
                    component="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setPrice(value);
                      setVisible(PAGE_SIZE);
                    }}
                    sx={{ display: "flex", alignItems: "center", gap: "10px", fontSize: 15, color: c.ink, background: "none", border: 0, p: 0, cursor: "pointer", font: "inherit", textAlign: "start" }}
                  >
                    <Box component="span" sx={{ width: 18, height: 18, borderRadius: "50%", border: `2px solid ${c.ink}`, display: "grid", placeItems: "center", flex: "0 0 auto" }}>
                      {on && <Box component="span" sx={{ width: 8, height: 8, borderRadius: "50%", background: c.ink }} />}
                    </Box>
                    {label}
                  </Box>
                );
              })}
            </Box>
          </Box>
          <Box sx={{ background: c.yellow, border: `2px solid ${c.ink}`, p: "18px", display: "flex", flexDirection: "column", gap: "8px" }}>
            <Box sx={{ fontFamily: displayFont, fontSize: 24, lineHeight: 1.05 }}>{bz.promoTitle}</Box>
            <Box sx={{ fontSize: 14, lineHeight: 1.5 }}>{bz.promoBody}</Box>
            {commissionHref && (
              <Box component="a" href={commissionHref} target="_blank" rel="noopener noreferrer" sx={{ fontWeight: 700, fontSize: 14, color: c.ink }}>
                {bz.promoCta}
              </Box>
            )}
          </Box>
        </Box>

        {/* Results */}
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", pb: "16px", mb: "24px", borderBottom: `1px solid ${c.line}`, flexWrap: "wrap" }}>
            <Box component="span" sx={{ fontSize: 14, color: c.muted }}>
              {loading ? t.loading : `${shown.length} ${t.pieces}`}
            </Box>
            <Box sx={{ display: "flex", gap: "10px", alignItems: "center" }}>
              <Box
                component="select"
                aria-label={bz.price}
                value={price}
                onChange={(e) => {
                  setPrice(Number(e.target.value));
                  setVisible(PAGE_SIZE);
                }}
                sx={{ display: { xs: "block", md: "none" }, height: 42, border: `2px solid ${c.ink}`, background: c.white, px: "8px", font: "inherit", fontSize: 14, color: c.ink, borderRadius: 0, maxWidth: 150 }}
              >
                {priceOptions.map((label, i) => (
                  <option key={label} value={i - 1}>{label}</option>
                ))}
              </Box>
              {sortSelect}
            </Box>
          </Box>

          {!loading && shown.length === 0 ? (
            <Box sx={{ py: "64px", textAlign: "center", color: c.muted, fontSize: 16 }}>{bz.noResults}</Box>
          ) : (
            <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr 1fr", md: "repeat(3, 1fr)" }, gap: { xs: "28px 14px", md: "40px 24px" } }}>
              {shown.slice(0, visible).map((p) => (
                <ProductCard key={p._id || p.slug} product={p} />
              ))}
            </Box>
          )}

          {visible < shown.length && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: "48px" }}>
              <Box component="button" onClick={() => setVisible((v) => v + PAGE_SIZE)} sx={{ ...ui.btnSecondary, fontSize: 15, py: "12px" }}>
                {bz.loadMore}
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
