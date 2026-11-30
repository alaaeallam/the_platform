"use client";

// Sizes / options (variants) for one product: edit the existing ones and
// add new combinations. URL: /dashboard/admin/products/variants?id=<productId>

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Box } from "@mui/material";
import toast from "react-hot-toast";
import AttributeSelector from "@/components/dashboard/admin/Products/Create/AttributeSelector";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";
import { berwazColors as c, displayFont } from "@/components/storefront/theme";

const API = process.env.API;

const comboKey = (attrs) =>
  attrs
    .map((a) => `${String(a.attribute?._id ?? a.attribute)}:${a.value}`)
    .sort()
    .join("|");
const comboLabel = (attrs) => attrs.map((a) => a.value).join(" / ");

// every combination of the selected attribute values
function combinations(selected) {
  const entries = Object.entries(selected || {}).filter(([, vals]) => vals?.length);
  if (!entries.length) return [];
  return entries.reduce(
    (acc, [attrId, values]) => acc.flatMap((a) => values.map((v) => [...a, { attribute: attrId, value: v }])),
    [[]],
  );
}

const input = {
  height: 42,
  width: "100%",
  boxSizing: "border-box",
  border: `2px solid ${c.ink}`,
  background: c.white,
  px: "10px",
  font: "inherit",
  fontSize: 15,
  color: c.ink,
  borderRadius: 0,
  outline: "none",
  "&:focus-visible": { boxShadow: `3px 3px 0 ${c.yellow}` },
};
const btn = (filled) => ({
  height: 42,
  px: "16px",
  border: `2px solid ${c.ink}`,
  background: filled ? c.ink : "transparent",
  color: filled ? c.bg : c.ink,
  fontWeight: 700,
  fontSize: 14,
  fontFamily: "inherit",
  cursor: "pointer",
  whiteSpace: "nowrap",
  "&:disabled": { opacity: 0.5, cursor: "default" },
});
const th = { textAlign: "start", fontSize: 12, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", p: "10px", background: c.sand, borderBottom: `2px solid ${c.ink}`, whiteSpace: "nowrap" };
const td = { p: "10px", borderBottom: `1px solid ${c.line}`, verticalAlign: "middle" };

function Field({ value, onChange, type = "number", min = 0, ariaLabel }) {
  return (
    <Box
      component="input"
      type={type}
      inputMode={type === "number" ? "decimal" : undefined}
      min={type === "number" ? min : undefined}
      aria-label={ariaLabel}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      sx={{ ...input, minWidth: type === "number" ? 90 : 160 }}
    />
  );
}

function SizeRows({ rows, onChange, actions }) {
  return (
    <Box sx={{ overflowX: "auto", border: `2px solid ${c.ink}`, background: c.white }}>
      <Box component="table" sx={{ width: "100%", borderCollapse: "collapse", minWidth: 760 }}>
        <thead>
          <tr>
            <Box component="th" sx={th}>Size / option</Box>
            <Box component="th" sx={th}>Price (EGP)</Box>
            <Box component="th" sx={th}>Sale price</Box>
            <Box component="th" sx={th}>Stock</Box>
            <Box component="th" sx={th}>Status</Box>
            <Box component="th" sx={th}>SKU</Box>
            <Box component="th" sx={th} />
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const warn = !(Number(r.price) > 0) ? "Set a price" : !(Number(r.stock) > 0) ? "No stock — can't be ordered" : "";
            return (
              <tr key={r._id || r.key}>
                <Box component="td" sx={td}>
                  <Box sx={{ fontFamily: displayFont, fontSize: 20, lineHeight: 1.1 }}>{comboLabel(r.attributes)}</Box>
                  {warn && <Box sx={{ fontSize: 12, fontWeight: 700, color: c.magenta, mt: "4px" }}>{warn}</Box>}
                </Box>
                <Box component="td" sx={td}><Field ariaLabel="Price" value={r.price} onChange={(v) => onChange(i, "price", v)} /></Box>
                <Box component="td" sx={td}><Field ariaLabel="Sale price" value={r.special_price || ""} onChange={(v) => onChange(i, "special_price", v)} /></Box>
                <Box component="td" sx={td}><Field ariaLabel="Stock" value={r.stock} onChange={(v) => onChange(i, "stock", v)} /></Box>
                <Box component="td" sx={td}>
                  <Box component="select" aria-label="Status" value={r.status || "active"} onChange={(e) => onChange(i, "status", e.target.value)} sx={{ ...input, minWidth: 110 }}>
                    <option value="active">Active</option>
                    <option value="inactive">Hidden</option>
                  </Box>
                </Box>
                <Box component="td" sx={td}><Field type="text" ariaLabel="SKU" value={r.sku} onChange={(v) => onChange(i, "sku", v)} /></Box>
                <Box component="td" sx={{ ...td, whiteSpace: "nowrap" }}>{actions?.(r, i)}</Box>
              </tr>
            );
          })}
        </tbody>
      </Box>
    </Box>
  );
}

export default function VariantPage() {
  const router = useRouter();
  const productId = useSearchParams().get("id");
  const [product, setProduct] = useState(null);
  const [existing, setExisting] = useState([]);
  const [dirty, setDirty] = useState({}); // variantId -> true
  const [draft, setDraft] = useState([]); // new rows to add
  const [busy, setBusy] = useState(false);
  const [selectorKey, setSelectorKey] = useState(0);

  const load = useCallback(async () => {
    if (!productId) return;
    const [p, v] = await Promise.all([
      fetch(`${API}/admin/products/${productId}`).then((r) => r.json()).catch(() => null),
      fetch(`${API}/admin/variants?productId=${productId}`).then((r) => r.json()).catch(() => []),
    ]);
    setProduct(p && p._id ? p : null);
    setExisting(Array.isArray(v) ? [...v].reverse() : []);
    setDirty({});
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  const existingKeys = useMemo(() => new Set(existing.map((v) => comboKey(v.attributes))), [existing]);

  // ---------- existing sizes ----------
  const editExisting = (i, field, value) => {
    setExisting((list) => list.map((v, idx) => (idx === i ? { ...v, [field]: value } : v)));
    setDirty((d) => ({ ...d, [existing[i]._id]: true }));
  };

  const saveExisting = async (v) => {
    if (!(Number(v.price) > 0)) return toast.error("Please set a price for this size");
    setBusy(true);
    try {
      const res = await fetch(`${API}/admin/variants/${v._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          price: Number(v.price),
          special_price: Number(v.special_price) || 0,
          stock: Number(v.stock) || 0,
          status: v.status || "active",
          sku: String(v.sku || "").trim(),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Couldn't save");
      toast.success(`Saved ${comboLabel(v.attributes)}`);
      setDirty((d) => ({ ...d, [v._id]: false }));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  const removeExisting = async (v) => {
    if (!window.confirm(`Delete the size "${comboLabel(v.attributes)}"? This can't be undone.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`${API}/admin/variants/${v._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Couldn't delete");
      toast.success("Size deleted");
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  // ---------- new sizes ----------
  const onSelect = (data) => {
    const code = String(productId || "").slice(-6).toUpperCase();
    // only values of attributes that are currently selected
    const chosen = Object.fromEntries(
      Object.entries(data.selectedAttributes || {}).filter(([id]) => (data.attributeIds || []).map(String).includes(String(id))),
    );
    const fresh = combinations(chosen)
      .filter((attrs) => !existingKeys.has(comboKey(attrs)))
      .map((attrs) => ({
        key: comboKey(attrs),
        attributes: attrs,
        sku: [code, ...attrs.map((a) => String(a.value).toUpperCase().replace(/[^A-Z0-9.]+/g, ""))].join("-"),
        price: product?.price || "",
        special_price: "",
        stock: 1,
        status: "active",
      }));
    // keep anything already typed for rows that are still selected
    setDraft((prev) => fresh.map((f) => prev.find((p) => p.key === f.key) || f));
  };

  const editDraft = (i, field, value) => setDraft((list) => list.map((r, idx) => (idx === i ? { ...r, [field]: value } : r)));

  const addSizes = async () => {
    if (!draft.length) return;
    const missing = draft.find((r) => !(Number(r.price) > 0));
    if (missing) return toast.error(`Set a price for ${comboLabel(missing.attributes)}`);
    setBusy(true);
    try {
      const res = await fetch(`${API}/admin/variants`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          variants: draft.map((r) => ({
            attributes: r.attributes,
            sku: r.sku,
            price: Number(r.price),
            special_price: Number(r.special_price) || 0,
            stock: Number(r.stock) || 0,
            status: r.status,
            media: [],
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || data.error || "Couldn't add sizes");
      toast.success(`${draft.length} size${draft.length > 1 ? "s" : ""} added`);
      setDraft([]);
      setSelectorKey((k) => k + 1); // reset the picker
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!productId) return <Box sx={{ p: 4 }}>No product selected.</Box>;

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" }, display: "flex", flexDirection: "column", gap: "32px" }}>
      <Box sx={{ display: "flex", flexWrap: "wrap", alignItems: { xs: "flex-start", md: "flex-end" }, justifyContent: "space-between", rowGap: "16px", "& > :first-of-type > *": { mb: 0 } }}>
        <Box sx={{ minWidth: 0 }}>
          <DashboardHeader title="Sizes & options" subtitle={product ? product.name : "Loading…"} />
        </Box>
        <Box component="button" onClick={() => router.push("/dashboard/admin/products/list")} sx={btn(false)}>
          ← Back to products
        </Box>
      </Box>

      {/* Existing */}
      <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <Box component="h2" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: 30 }}>
          Current sizes {existing.length ? `(${existing.length})` : ""}
        </Box>
        {existing.length === 0 ? (
          <Box sx={{ color: c.muted }}>This product has no sizes yet — add them below.</Box>
        ) : (
          <SizeRows
            rows={existing}
            onChange={editExisting}
            actions={(v) => (
              <Box sx={{ display: "flex", gap: "8px" }}>
                <Box component="button" disabled={busy || !dirty[v._id]} onClick={() => saveExisting(v)} sx={btn(true)}>
                  Save
                </Box>
                <Box component="button" disabled={busy} onClick={() => removeExisting(v)} sx={{ ...btn(false), color: c.magenta, borderColor: c.magenta }}>
                  Delete
                </Box>
              </Box>
            )}
          />
        )}
        <Box sx={{ fontSize: 13, color: c.muted }}>
          Customers choose a size on the product page; each order reduces that size&apos;s stock. Set a size to “Hidden” to stop selling it.
        </Box>
      </Box>

      {/* Add */}
      <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: "14px", borderTop: `2px solid ${c.ink}`, pt: "24px" }}>
        <Box component="h2" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: 30 }}>Add sizes</Box>
        <Box sx={{ fontSize: 14, color: c.body }}>
          Tick the values to add. Sizes the product already has are skipped. Need a new value? Add it under Catalog setup → Attributes.
        </Box>
        <Box sx={{ border: `2px solid ${c.ink}`, background: c.white, p: "16px" }}>
          <AttributeSelector key={selectorKey} onChange={onSelect} />
        </Box>
        {draft.length > 0 && (
          <>
            <SizeRows
              rows={draft}
              onChange={editDraft}
              actions={(r, i) => (
                <Box component="button" onClick={() => setDraft((list) => list.filter((_, idx) => idx !== i))} sx={btn(false)}>
                  Remove
                </Box>
              )}
            />
            <Box>
              <Box component="button" disabled={busy} onClick={addSizes} sx={btn(true)}>
                Add {draft.length} size{draft.length > 1 ? "s" : ""}
              </Box>
            </Box>
          </>
        )}
      </Box>
    </Box>
  );
}
