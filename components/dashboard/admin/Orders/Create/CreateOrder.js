"use client";

import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";
import { fetchProducts } from "@/slice/productSlice";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import { computeTotals } from "@/utils/cartTotals";
import { productStock } from "@/utils/productStats";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";

const OTHER_AREA = "__other__";

function FieldCard({ label, children, sx }) {
  return (
    <Box
      sx={{
        border: `1px solid ${berwazColors.border}`,
        borderRadius: 0,
        background: "#FFFFFF",
        padding: "20px 22px",
        display: "flex",
        flexDirection: "column",
        gap: "14px",
        ...sx,
      }}
    >
      {label && (
        <Typography
          sx={{
            fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
            fontSize: 19,
            color: berwazColors.ink,
          }}
        >
          {label}
        </Typography>
      )}
      {children}
    </Box>
  );
}

function FieldLabel({ children }) {
  return (
    <Typography sx={{ fontSize: 10.5, letterSpacing: "0.14em", textTransform: "uppercase", color: berwazColors.mutedAlt }}>
      {children}
    </Typography>
  );
}

function PillInput({ value, onChange, placeholder }) {
  return (
    <Box
      sx={{
        boxSizing: "border-box",
        height: 44,
        borderRadius: 0,
        background: berwazColors.neutralSectionAlt,
        display: "flex",
        alignItems: "center",
        padding: "0 16px",
      }}
    >
      <Box
        component="input"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        sx={{
          flex: "1 1 auto",
          minWidth: 0,
          border: "none",
          background: "transparent",
          outline: "none",
          fontSize: 13.5,
          color: berwazColors.ink,
          fontFamily: "inherit",
          "&::placeholder": { color: berwazColors.mutedAlt },
        }}
      />
    </Box>
  );
}

function PillSelect({ value, onChange, children, placeholder }) {
  return (
    <Box sx={{ position: "relative", boxSizing: "border-box", height: 44, borderRadius: 0, background: berwazColors.neutralSectionAlt }}>
      <Box
        component="select"
        value={value}
        onChange={onChange}
        sx={{
          width: "100%",
          height: "100%",
          border: "none",
          background: "transparent",
          outline: "none",
          appearance: "none",
          WebkitAppearance: "none",
          fontSize: 13.5,
          color: berwazColors.ink,
          fontFamily: "inherit",
          padding: "0 34px 0 16px",
          cursor: "pointer",
        }}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {children}
      </Box>
      <Box
        sx={{
          position: "absolute",
          insetInlineEnd: 16,
          top: "50%",
          transform: "translateY(-50%)",
          pointerEvents: "none",
          width: 8,
          height: 8,
          borderInlineEnd: `1.5px solid ${berwazColors.mutedAlt}`,
          borderBottom: `1.5px solid ${berwazColors.mutedAlt}`,
          rotate: "45deg",
        }}
      />
    </Box>
  );
}

function variantLabel(variant) {
  return (variant.attributes || []).map((a) => a.value).join(" · ");
}

export default function CreateOrder() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { t } = useLocale();
  const a = t.admin;
  const f = a.orderForm;

  const { list: products } = useSelector((state) => state.products);

  const [shipping, setShipping] = useState({ name: "", phone: "", city: "", address: "" });
  const [otherMode, setOtherMode] = useState(false);
  const [zones, setZones] = useState([]);
  const [query, setQuery] = useState("");
  const [expandedProductId, setExpandedProductId] = useState(null);
  const [lines, setLines] = useState([]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchProducts());
    (async () => {
      try {
        const res = await fetch(`${process.env.API}/settings`);
        const data = await res.json();
        if (data?.success) setZones(Array.isArray(data.delivery_zones) ? data.delivery_zones : []);
      } catch (err) {
        console.error("Failed to load delivery areas", err);
      }
    })();
  }, [dispatch]);

  const setField = (key, value) => setShipping((v) => ({ ...v, [key]: value }));

  const handleZoneSelect = (e) => {
    const val = e.target.value;
    if (val === OTHER_AREA) {
      setOtherMode(true);
      setField("city", "");
    } else {
      setOtherMode(false);
      setField("city", val);
    }
  };

  const q = query.trim().toLowerCase();
  const matches = q ? products.filter((p) => (p.name || "").toLowerCase().includes(q)) : [];

  const addLine = (product, variant) => {
    const key = variant?._id || product._id;
    const price = variant ? variant.special_price || variant.price : product.special_price || product.price;
    const stock = variant ? variant.stock ?? 0 : productStock(product);

    setLines((prev) => {
      const existing = prev.find((l) => l.key === key);
      if (existing) {
        return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l));
      }
      return [
        ...prev,
        {
          key,
          productId: product._id,
          variantId: variant?._id || null,
          name: variant ? `${product.name} — ${variantLabel(variant)}` : product.name,
          image: product.media?.[0]?.url,
          price: price || 0,
          stock,
          qty: 1,
        },
      ];
    });
    setExpandedProductId(null);
    setQuery("");
  };

  const handleAddClick = (product) => {
    const variants = product.variants || [];
    if (variants.length > 1) {
      setExpandedProductId((id) => (id === product._id ? null : product._id));
    } else {
      addLine(product, variants[0] || null);
    }
  };

  const updateQty = (key, delta) => {
    setLines((prev) =>
      prev
        .map((l) => (l.key === key ? { ...l, qty: Math.max(0, l.qty + delta) } : l))
        .filter((l) => l.qty > 0)
    );
  };

  const removeLine = (key) => setLines((prev) => prev.filter((l) => l.key !== key));

  const matchedZone = zones.find((z) => z.name_en === shipping.city || z.name_ar === shipping.city);
  const deliveryFee = matchedZone ? matchedZone.fee : undefined;
  const { subtotal, delivery, total } = computeTotals(lines, deliveryFee ?? 0);

  const submit = async () => {
    const nextErrors = {};
    for (const key of ["name", "phone", "city", "address"]) {
      if (!shipping[key]?.trim()) nextErrors[key] = true;
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    if (!lines.length) {
      toast.error(f.noItems);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`${process.env.API}/admin/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((l) => ({ productId: l.productId, variantId: l.variantId, qty: l.qty, name: l.name })),
          shipping,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data?.error || "Failed");
      toast.success(`${f.created} · #${data.orderNumber}`);
      router.push("/dashboard/admin/orders");
    } catch (err) {
      toast.error(err.message || "Failed to create order");
    } finally {
      setSubmitting(false);
    }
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
          <DashboardHeader title={f.title} subtitle={f.subtitle} />
        </Box>
        <Box
          component="button"
          onClick={() => router.back()}
          sx={{
            height: 44,
            padding: "0 22px",
            borderRadius: 0,
            border: `2px solid ${berwazColors.borderAlt}`,
            background: "transparent",
            color: berwazColors.ink,
            fontSize: 13,
            cursor: "pointer",
            whiteSpace: "nowrap",
            fontFamily: "inherit",
            "&:hover": { borderColor: berwazColors.borderStrong },
          }}
        >
          ← {f.back}
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: "18px",
          marginTop: "22px",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0,1fr) 340px" },
          alignItems: "start",
        }}
      >
        <Box sx={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          {/* CUSTOMER */}
          <FieldCard label={f.customer}>
            <Box sx={{ display: "grid", gap: "14px", gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0,1fr))" } }}>
              <Box>
                <FieldLabel>{f.name}</FieldLabel>
                <Box sx={{ marginTop: "6px" }}>
                  <PillInput value={shipping.name} onChange={(e) => setField("name", e.target.value)} />
                </Box>
              </Box>
              <Box>
                <FieldLabel>{f.phone}</FieldLabel>
                <Box sx={{ marginTop: "6px" }}>
                  <PillInput value={shipping.phone} onChange={(e) => setField("phone", e.target.value)} />
                </Box>
              </Box>

              {zones.length > 0 && (
                <Box>
                  <FieldLabel>{f.area}</FieldLabel>
                  <Box sx={{ marginTop: "6px" }}>
                    <PillSelect
                      value={otherMode ? OTHER_AREA : matchedZone ? shipping.city : ""}
                      onChange={handleZoneSelect}
                      placeholder={f.selectArea}
                    >
                      {zones.map((z) => (
                        <option key={z.name_en} value={z.name_en}>
                          {z.name_en} — {z.fee} EGP
                        </option>
                      ))}
                      <option value={OTHER_AREA}>{f.otherArea}</option>
                    </PillSelect>
                  </Box>
                </Box>
              )}

              {(otherMode || zones.length === 0) && (
                <Box>
                  <FieldLabel>{f.area}</FieldLabel>
                  <Box sx={{ marginTop: "6px" }}>
                    <PillInput value={shipping.city} onChange={(e) => setField("city", e.target.value)} />
                  </Box>
                </Box>
              )}

              <Box sx={{ gridColumn: { sm: "1 / -1" } }}>
                <FieldLabel>{f.address}</FieldLabel>
                <Box sx={{ marginTop: "6px" }}>
                  <PillInput value={shipping.address} onChange={(e) => setField("address", e.target.value)} />
                </Box>
              </Box>
            </Box>
          </FieldCard>

          {/* PRODUCT PICKER */}
          <FieldCard label={f.items}>
            <PillInput value={query} onChange={(e) => setQuery(e.target.value)} placeholder={f.searchProducts} />

            {matches.length > 0 && (
              <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                {matches.map((p) => {
                  const stock = productStock(p);
                  const variants = p.variants || [];
                  return (
                    <Box key={p._id}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: "12px",
                          border: `1px solid ${berwazColors.border}`,
                          borderRadius: 0,
                          padding: "10px 12px",
                        }}
                      >
                        <Box
                          sx={{
                            width: 40,
                            height: 50,
                            flex: "0 0 auto",
                            borderRadius: 0,
                            overflow: "hidden",
                            background: p.media?.[0]?.url ? undefined : "repeating-linear-gradient(135deg, #F3EDE3 0 8px, #F3EDE3 8px 16px)",
                          }}
                        >
                          {p.media?.[0]?.url && (
                            <img src={p.media[0].url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          )}
                        </Box>
                        <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
                          <Typography sx={{ fontSize: 13, color: berwazColors.ink }}>{p.name}</Typography>
                          <Typography sx={{ fontSize: 11.5, color: berwazColors.mutedAlt }}>
                            {formatMoney(p.special_price || p.price)} · {stock > 0 ? `${stock}` : f.outOfStock}
                          </Typography>
                        </Box>
                        <Box
                          component="button"
                          disabled={stock <= 0}
                          onClick={() => handleAddClick(p)}
                          sx={{
                            height: 34,
                            padding: "0 16px",
                            borderRadius: 0,
                            border: `2px solid ${berwazColors.borderAlt}`,
                            background: "transparent",
                            color: berwazColors.ink,
                            fontSize: 12,
                            cursor: stock <= 0 ? "default" : "pointer",
                            opacity: stock <= 0 ? 0.5 : 1,
                            fontFamily: "inherit",
                            whiteSpace: "nowrap",
                            "&:hover": stock > 0 ? { borderColor: berwazColors.borderStrong } : {},
                          }}
                        >
                          {f.add}
                        </Box>
                      </Box>

                      {expandedProductId === p._id && (
                        <Box sx={{ display: "flex", gap: "8px", flexWrap: "wrap", padding: "10px 4px 0" }}>
                          {variants.map((v) => (
                            <Box
                              key={v._id}
                              component="button"
                              disabled={(v.stock ?? 0) <= 0}
                              onClick={() => addLine(p, v)}
                              sx={{
                                height: 34,
                                padding: "0 14px",
                                borderRadius: 0,
                                border: `2px solid ${berwazColors.borderAlt}`,
                                background: "transparent",
                                color: berwazColors.mutedDark,
                                fontSize: 12,
                                cursor: (v.stock ?? 0) <= 0 ? "default" : "pointer",
                                opacity: (v.stock ?? 0) <= 0 ? 0.4 : 1,
                                fontFamily: "inherit",
                                "&:hover": (v.stock ?? 0) > 0 ? { borderColor: berwazColors.accent } : {},
                              }}
                            >
                              {variantLabel(v)}
                            </Box>
                          ))}
                        </Box>
                      )}
                    </Box>
                  );
                })}
              </Box>
            )}

            <Box sx={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {lines.length === 0 && (
                <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>{f.noItems}</Typography>
              )}
              {lines.map((l) => (
                <Box
                  key={l.key}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    border: `1px solid ${berwazColors.border}`,
                    borderRadius: 0,
                    padding: "10px 12px",
                  }}
                >
                  <Box
                    sx={{
                      width: 40,
                      height: 50,
                      flex: "0 0 auto",
                      borderRadius: 0,
                      overflow: "hidden",
                      background: l.image ? undefined : "repeating-linear-gradient(135deg, #F3EDE3 0 8px, #F3EDE3 8px 16px)",
                    }}
                  >
                    {l.image && <img src={l.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                  </Box>
                  <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13, color: berwazColors.ink }}>{l.name}</Typography>
                    <Typography sx={{ fontSize: 12, color: berwazColors.accent }}>{formatMoney(l.price)}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: "6px" }}>
                    <Box
                      component="button"
                      onClick={() => updateQty(l.key, -1)}
                      sx={{ width: 30, height: 30, borderRadius: 0, border: `2px solid ${berwazColors.borderAlt}`, background: "transparent", color: berwazColors.mutedDark, fontSize: 14, cursor: "pointer" }}
                    >
                      −
                    </Box>
                    <Typography sx={{ minWidth: 18, textAlign: "center", fontSize: 12.5 }}>{l.qty}</Typography>
                    <Box
                      component="button"
                      onClick={() => updateQty(l.key, 1)}
                      sx={{ width: 30, height: 30, borderRadius: 0, border: `2px solid ${berwazColors.borderAlt}`, background: "transparent", color: berwazColors.mutedDark, fontSize: 14, cursor: "pointer" }}
                    >
                      +
                    </Box>
                  </Box>
                  <Box
                    component="button"
                    onClick={() => removeLine(l.key)}
                    sx={{ border: "none", background: "transparent", color: berwazColors.mutedAlt, fontSize: 12, cursor: "pointer", textDecoration: "underline" }}
                  >
                    ✕
                  </Box>
                </Box>
              ))}
            </Box>
          </FieldCard>
        </Box>

        {/* SUMMARY */}
        <FieldCard sx={{ position: { md: "sticky" }, top: { md: "22px" } }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: berwazColors.mutedDark }}>
            <span>{f.subtotal}</span>
            <span>{formatMoney(subtotal)}</span>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: berwazColors.mutedDark }}>
            <span>{f.delivery}</span>
            <span>{formatMoney(delivery)}</span>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 16, color: berwazColors.ink, fontWeight: 500, paddingTop: "6px", borderTop: `1px solid ${berwazColors.border}` }}>
            <span>{f.total}</span>
            <span>{formatMoney(total)}</span>
          </Box>

          <Box
            component="button"
            onClick={submit}
            disabled={submitting}
            sx={{
              height: 48,
              borderRadius: 0,
              border: "none",
              background: berwazColors.accent,
              color: berwazColors.paper,
              fontWeight: 700,
              fontSize: 13.5,
              cursor: submitting ? "default" : "pointer",
              opacity: submitting ? 0.7 : 1,
              fontFamily: "inherit",
              "&:hover": { background: berwazColors.accentHover },
            }}
          >
            {submitting ? f.creating : f.create}
          </Box>
        </FieldCard>
      </Box>
    </Box>
  );
}
