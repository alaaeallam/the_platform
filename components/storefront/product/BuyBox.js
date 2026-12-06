"use client";

import { useMemo, useState } from "react";
import { Box } from "@mui/material";
import { useDispatch } from "react-redux";
import toast from "react-hot-toast";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "../theme";
import { formatMoney } from "../money";
import { addItem } from "@/slice/guestCartSlice";
import { pickName, pickDescription } from "../i18n";
import { productPricing } from "../ProductCard";
import { useWhatsappHref } from "../useWhatsapp";
import SizeGuideSheet from "./SizeGuideSheet";
import ShareButtons from "./ShareButtons";
import { PlusIcon, MinusIcon, WhatsappIcon } from "../ui/Icons";

const PERK_COLORS = [c.yellow, c.sky, c.apricot];

function attrsOf(variant) {
  const out = {};
  (variant?.attributes || []).forEach((a) => {
    const n = a.attribute?.name;
    if (n) out[n] = a.value;
  });
  return out;
}

function Accordion({ title, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Box sx={{ borderBottom: `1px solid ${c.line}` }}>
      <Box
        component="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        sx={{ width: "100%", display: "flex", justifyContent: "space-between", alignItems: "center", py: "18px", border: 0, background: "none", cursor: "pointer", font: "inherit", fontWeight: 700, fontSize: 16, color: c.ink, textAlign: "start" }}
      >
        {title}
        {open ? <MinusIcon size={18} /> : <PlusIcon size={18} />}
      </Box>
      {open && <Box sx={{ pb: "18px", fontSize: 15, lineHeight: 1.65, color: c.body }}>{children}</Box>}
    </Box>
  );
}

export default function BuyBox({ product, variants, selectedVariant, setSelectedVariant }) {
  const dispatch = useDispatch();
  const { t, lang } = useLocale();
  const bz = t.bz;
  const [guideOpen, setGuideOpen] = useState(false);
  const [qty, setQty] = useState(1);

  const name = pickName(product, lang);
  const description = pickDescription(product, lang);
  const catName = pickName(product.category?.[0], lang);
  const { current: price, was } = productPricing(selectedVariant?.price ? selectedVariant : product);

  // { "Size": ["S","M"], "Format": ["Canvas","Framed"], … }
  const groups = useMemo(() => {
    const g = {};
    (variants || []).forEach((v) => {
      Object.entries(attrsOf(v)).forEach(([n, val]) => {
        if (!g[n]) g[n] = [];
        if (!g[n].includes(val)) g[n].push(val);
      });
    });
    return g;
  }, [variants]);

  const chosen = attrsOf(selectedVariant);
  const sizeGroup = Object.keys(groups).find((n) => /size|مقاس/i.test(n));

  // Prefer the variant that keeps the other current choices; fall back to any match.
  const choose = (groupName, value) => {
    const want = { ...chosen, [groupName]: value };
    const exact = variants.find((v) => {
      const a = attrsOf(v);
      return Object.entries(want).every(([k, val]) => a[k] === val);
    });
    setSelectedVariant(exact || variants.find((v) => attrsOf(v)[groupName] === value) || selectedVariant);
  };

  const addToCart = () => {
    dispatch(
      addItem({
        productId: product._id,
        variantId: selectedVariant?._id || null,
        name,
        image: (selectedVariant?.media?.find((m) => m.type === "image") || product.media?.find((m) => m.type === "image"))?.url || null,
        size: sizeGroup ? chosen[sizeGroup] || null : null,
        price,
        qty,
      }),
    );
    toast.success(t.added);
  };

  const whatsappHref = useWhatsappHref(`${name} — ${formatMoney(price)}`);

  const stepper = (
    <Box sx={{ display: "flex", alignItems: "center", border: `2px solid ${c.ink}`, height: 56, flex: "0 0 auto" }} role="group" aria-label={bz.qty}>
      <Box component="button" aria-label="−" onClick={() => setQty((q) => Math.max(1, q - 1))} sx={{ width: 44, height: "100%", border: 0, background: "none", cursor: "pointer", display: "grid", placeItems: "center", color: c.ink }}>
        <MinusIcon size={18} />
      </Box>
      <Box component="span" aria-live="polite" sx={{ minWidth: 28, textAlign: "center", fontWeight: 700 }}>{qty}</Box>
      <Box component="button" aria-label="+" onClick={() => setQty((q) => Math.min(99, q + 1))} sx={{ width: 44, height: "100%", border: 0, background: "none", cursor: "pointer", display: "grid", placeItems: "center", color: c.ink }}>
        <PlusIcon size={18} />
      </Box>
    </Box>
  );

  const addBtn = (
    <Box component="button" onClick={addToCart} sx={{ ...ui.btnPrimary, flex: 1, height: 56, py: 0, px: "16px", fontSize: 16, whiteSpace: "nowrap" }}>
      {bz.addToCart} · {formatMoney(price * qty)}
    </Box>
  );

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "22px" }}>
      <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <Box component="p" sx={ui.eyebrow}>
          {[catName, bz.madeToOrder].filter(Boolean).join(" · ")}
        </Box>
        <Box component="h1" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: { xs: 40, md: 56 }, lineHeight: 1 }}>{name}</Box>
        <Box sx={{ display: "flex", gap: "12px", alignItems: "baseline" }}>
          <Box component="span" sx={{ fontWeight: 700, fontSize: { xs: 22, md: 26 } }}>{formatMoney(price)}</Box>
          {was && <Box component="span" sx={{ fontSize: 17, color: c.muted, textDecoration: "line-through" }}>{formatMoney(was)}</Box>}
        </Box>
      </Box>

      {Object.entries(groups).map(([groupName, values]) => (
        <Box key={groupName}>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", mb: "10px" }}>
            <Box sx={{ fontSize: 15 }}>
              <strong>{groupName}:</strong> {chosen[groupName] || ""}
            </Box>
            {groupName === sizeGroup && (
              <Box component="button" onClick={() => setGuideOpen(true)} sx={{ border: 0, background: "none", p: 0, cursor: "pointer", font: "inherit", fontSize: 14, fontWeight: 700, textDecoration: "underline", textUnderlineOffset: "3px", color: c.ink }}>
                {t.sizeGuide}
              </Box>
            )}
          </Box>
          <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {values.map((v) => {
              const on = chosen[groupName] === v;
              const isHex = /^#([0-9a-f]{3}){1,2}$/i.test(v);
              return (
                <Box
                  key={v}
                  component="button"
                  onClick={() => choose(groupName, v)}
                  aria-pressed={on}
                  title={v}
                  sx={{
                    minWidth: 52,
                    height: 46,
                    px: isHex ? 0 : "16px",
                    width: isHex ? 46 : "auto",
                    border: `2px solid ${c.ink}`,
                    outline: isHex && on ? `3px solid ${c.ink}` : "none",
                    outlineOffset: "2px",
                    background: isHex ? v : on ? c.ink : "transparent",
                    color: on ? c.bg : c.ink,
                    fontWeight: 700,
                    fontSize: 14,
                    cursor: "pointer",
                    font: "inherit",
                  }}
                >
                  {isHex ? "" : v}
                </Box>
              );
            })}
          </Box>
        </Box>
      ))}

      {/* Desktop add-to-cart */}
      <Box sx={{ display: { xs: "none", md: "flex" }, gap: "10px" }}>
        {stepper}
        {addBtn}
      </Box>

      {whatsappHref && (
        <Box component="a" href={whatsappHref} target="_blank" rel="noopener noreferrer" sx={{ ...ui.btnSecondary, gap: "10px", fontSize: 15, py: "13px" }}>
          <WhatsappIcon size={20} />
          {t.orderWhatsapp}
        </Box>
      )}

      <ShareButtons title={name} />

      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", border: `2px solid ${c.ink}`, gap: "2px", background: c.ink }}>
        {bz.perks.map((p, i) => (
          <Box key={p.k} sx={{ background: PERK_COLORS[i], p: { xs: "10px", md: "12px 14px" }, fontSize: 13, lineHeight: 1.35 }}>
            <Box sx={{ fontWeight: 700 }}>{p.k}</Box>
            <Box>{p.v}</Box>
          </Box>
        ))}
      </Box>

      <Box sx={{ borderTop: `2px solid ${c.ink}` }}>
        <Accordion title={bz.details} defaultOpen>
          {description ? (
            <Box
              sx={{ "& p": { m: "0 0 8px" }, "& p:last-child": { mb: 0 }, "& img": { maxWidth: "100%", height: "auto" }, "& a": { color: c.ink } }}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          ) : (
            <Box sx={{ color: c.muted }}>—</Box>
          )}
        </Accordion>
        <Accordion title={bz.shipping}>{bz.shippingBody}</Accordion>
        <Accordion title={bz.returns}>{bz.returnsBody}</Accordion>
      </Box>

      {/* Mobile sticky add-to-cart */}
      <Box
        sx={{
          display: { xs: "flex", md: "none" },
          position: "fixed",
          insetInline: 0,
          bottom: 0,
          zIndex: 30,
          gap: "10px",
          p: "10px 16px calc(10px + env(safe-area-inset-bottom))",
          background: c.bg,
          borderTop: `2px solid ${c.ink}`,
        }}
      >
        {stepper}
        {addBtn}
      </Box>

      <SizeGuideSheet open={guideOpen} onClose={() => setGuideOpen(false)} />
    </Box>
  );
}
