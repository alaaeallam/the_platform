"use client";

import { useEffect, useMemo, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { fetchProducts, deleteProduct } from "@/slice/productSlice";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import { productStock, LOW_STOCK_THRESHOLD } from "@/utils/productStats";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";
import StockAlert from "@/components/dashboard/admin/StockAlert";

function stockStyle(stock) {
  if (stock === 0) return { bg: "#F3EDE3", fg: berwazColors.accent };
  if (stock <= 6) return { bg: "#F3EDE3", fg: "#B4561A" };
  return { bg: "#EBF0EC", fg: "#4F6B58" };
}

export default function ListTable() {
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const lowView = searchParams.get("view") === "low";
  const { t } = useLocale();
  const a = t.admin;

  const { list: products, loading } = useSelector((state) => state.products);
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);
  const [overrides, setOverrides] = useState({}); // productId -> stock override for optimistic UI

  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);

  const withStock = useMemo(
    () =>
      products.map((p) => ({
        ...p,
        _stock: overrides[p._id] != null ? overrides[p._id] : productStock(p),
      })),
    [products, overrides]
  );

  const lowStockCount = withStock.filter((p) => p._stock <= LOW_STOCK_THRESHOLD).length;

  let rows = lowView ? withStock.filter((p) => p._stock <= LOW_STOCK_THRESHOLD) : withStock;
  const q = query.trim().toLowerCase();
  if (q) rows = rows.filter((p) => (p.name || "").toLowerCase().includes(q));

  const adjustStock = async (product, delta) => {
    const current = overrides[product._id] != null ? overrides[product._id] : productStock(product);
    const next = Math.max(0, current + delta);
    setOverrides((prev) => ({ ...prev, [product._id]: next }));
    setBusyId(product._id);
    try {
      if (product.variants?.length === 1) {
        await fetch(`${process.env.API}/admin/variants/${product.variants[0]._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ stock: next }),
        });
      } else if (!product.variants || product.variants.length === 0) {
        await fetch(`${process.env.API}/admin/products/${product._id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ qty: next, in_stock: next > 0 }),
        });
      }
    } catch {
      toast.error(a.emptyBody);
      setOverrides((prev) => ({ ...prev, [product._id]: current }));
    } finally {
      setBusyId(null);
    }
  };

  const canStep = (product) => (product.variants?.length || 0) <= 1;

  const handleDelete = (id) => {
    if (!confirm(a.confirmDeleteProduct)) return;
    dispatch(deleteProduct(id));
  };

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <Box
        sx={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          alignItems: { xs: "flex-start", md: "flex-end" },
          justifyContent: "space-between",
          rowGap: "16px",
          mb: "24px",
          // the title block brings its own bottom margin; the row handles spacing here
          "& > :first-of-type > *": { mb: 0 },
        }}
      >
        <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
          <DashboardHeader title={lowView ? a.nav.inventory : a.nav.products} subtitle={lowView ? a.subs.inventory : a.subs.products} />
        </Box>
        {!lowView && (
          <Box
            component="button"
            onClick={() => router.push("/dashboard/admin/products/create")}
            sx={{
              height: 44,
              padding: "0 22px",
              borderRadius: 0,
              border: "none",
              background: berwazColors.accent,
              color: berwazColors.paper,
              fontWeight: 700,
              fontSize: 13,
              cursor: "pointer",
              whiteSpace: "nowrap",
              fontFamily: "inherit",
              "&:hover": { background: berwazColors.accentHover },
            }}
          >
            + {a.newProduct}
          </Box>
        )}
      </Box>

      {!lowView && <StockAlert count={lowStockCount} />}

      <Box
        sx={{
          display: "flex",
          paddingBottom: "18px",
          borderBottom: `1px solid ${berwazColors.border}`,
          justifyContent: "flex-end",
        }}
      >
        <Box
          sx={{
            boxSizing: "border-box",
            height: 40,
            borderRadius: 0,
            background: berwazColors.neutralSectionAlt,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "0 16px",
            width: { xs: "100%", md: "296px" },
          }}
        >
          <span style={{ width: 12, height: 12, border: `1.5px solid ${berwazColors.mutedAlt}`, borderRadius: "50%", display: "block", flex: "0 0 auto" }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={a.searchProducts}
            style={{ flex: "1 1 auto", minWidth: 0, border: "none", background: "transparent", outline: "none", fontSize: 13, color: berwazColors.ink, fontFamily: "inherit" }}
          />
        </Box>
      </Box>

      {!loading && rows.length === 0 && (
        <Box sx={{ padding: "60px 20px", textAlign: "center" }}>
          <Typography sx={{ fontFamily: "var(--font-instrument), 'Instrument Serif', serif", fontSize: 22, color: berwazColors.ink, marginBottom: "8px" }}>
            {lowView ? a.empty.inventory : a.empty.products}
          </Typography>
          {!lowView && <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>{a.emptyBody}</Typography>}
        </Box>
      )}

      <Box sx={{ paddingTop: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
        {rows.map((p) => {
          const image = p.media?.[0]?.url;
          const category = p.category?.[0]?.name;
          const st = stockStyle(p._stock);
          const stepAllowed = canStep(p);
          return (
            <Box
              key={p._id}
              sx={{
                border: `1px solid ${berwazColors.border}`,
                borderRadius: 0,
                background: "#FFFFFF",
                padding: "14px 18px",
                display: "flex",
                gap: "16px",
                alignItems: { xs: "stretch", sm: "center" },
                flexDirection: { xs: "column", sm: "row" },
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: "14px", flex: "1 1 auto", minWidth: 0 }}>
                <Box
                  sx={{
                    width: 50,
                    height: 62,
                    flex: "0 0 auto",
                    borderRadius: 0,
                    overflow: "hidden",
                    background: image ? undefined : "repeating-linear-gradient(135deg, #F3EDE3 0 8px, #F3EDE3 8px 16px)",
                  }}
                >
                  {image && <img src={image} alt={p.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                </Box>
                <Box sx={{ minWidth: 0, display: "flex", flexDirection: "column", gap: "5px" }}>
                  <Typography sx={{ fontSize: 14, color: berwazColors.ink }}>{p.name}</Typography>
                  <Typography sx={{ fontSize: 11.5, fontWeight: 400, color: berwazColors.muted }}>
                    {category ? `${category} · ` : ""}
                    {p.soldCount || 0} {a.sold}
                  </Typography>
                </Box>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap", justifyContent: { xs: "space-between", sm: "flex-end" } }}>
                <Typography sx={{ fontSize: 13.5, color: berwazColors.accent, fontWeight: 500, whiteSpace: "nowrap" }}>
                  {formatMoney(p.special_price || p.price)}
                </Typography>
                <Box sx={{ height: 26, padding: "0 12px", borderRadius: 0, background: st.bg, color: st.fg, fontSize: 11.5, display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                  {p._stock === 0 ? a.outStock : `${p._stock} ${a.inStock}`}
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {stepAllowed && (
                    <>
                      <Box
                        component="button"
                        disabled={busyId === p._id}
                        onClick={() => adjustStock(p, -1)}
                        sx={{ width: 34, height: 34, borderRadius: 0, border: `2px solid ${berwazColors.borderAlt}`, background: "transparent", color: berwazColors.mutedDark, fontSize: 15, cursor: "pointer", "&:hover": { borderColor: berwazColors.borderStrong } }}
                      >
                        −
                      </Box>
                      <Box
                        component="button"
                        disabled={busyId === p._id}
                        onClick={() => adjustStock(p, 1)}
                        sx={{ width: 34, height: 34, borderRadius: 0, border: `2px solid ${berwazColors.borderAlt}`, background: "transparent", color: berwazColors.mutedDark, fontSize: 15, cursor: "pointer", "&:hover": { borderColor: berwazColors.borderStrong } }}
                      >
                        +
                      </Box>
                    </>
                  )}
                  <Box
                    component="button"
                    onClick={() => router.push(`/dashboard/admin/products/edit?id=${p._id}`)}
                    sx={{ height: 34, padding: "0 16px", borderRadius: 0, border: `2px solid ${berwazColors.borderAlt}`, background: "transparent", color: berwazColors.ink, fontSize: 12, whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit", "&:hover": { borderColor: berwazColors.borderStrong } }}
                  >
                    {a.edit}
                  </Box>
                  <Box
                    component="button"
                    title="Sizes / options (variants)"
                    onClick={() => router.push(`/dashboard/admin/products/variants?id=${p._id}`)}
                    sx={{ height: 34, padding: "0 14px", borderRadius: 0, border: `2px solid ${berwazColors.borderAlt}`, background: "transparent", color: berwazColors.ink, fontSize: 12, whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit", "&:hover": { borderColor: berwazColors.borderStrong } }}
                  >
                    Sizes{p.variants?.length ? ` · ${p.variants.length}` : ""}
                  </Box>
                  <Box
                    component="button"
                    onClick={() => handleDelete(p._id)}
                    sx={{
                      height: 34,
                      padding: "0 14px",
                      borderRadius: 0,
                      border: "none",
                      background: "transparent",
                      color: berwazColors.mutedAlt,
                      fontSize: 12,
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textDecoration: "underline",
                      textUnderlineOffset: "3px",
                    }}
                  >
                    ✕
                  </Box>
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
