"use client";

import Link from "next/link";
import { Box } from "@mui/material";
import { berwazColors as c, displayFont, ui } from "../theme";
import { formatMoney } from "../money";
import { MinusIcon, PlusIcon } from "../ui/Icons";

const STEPS = ["Bag", "Details", "Done"];

/** Page header shared by /cart and /checkout: breadcrumb, title, step bar. */
export function CheckoutHead({ title, step, crumbs = [], showSteps = true }) {
  return (
    <Box sx={{ background: c.sand, borderBottom: `2px solid ${c.ink}` }}>
      <Box sx={{ ...ui.container, py: { xs: "24px", md: "40px" }, display: "flex", justifyContent: "space-between", alignItems: { md: "flex-end" }, gap: "20px", flexDirection: { xs: "column", md: "row" } }}>
        <Box sx={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <Box component="nav" aria-label="Breadcrumb" sx={{ fontSize: 13, color: c.muted }}>
            <Box component={Link} href="/" sx={{ color: c.ink }}>Home</Box>
            {crumbs.map((cr) => (
              <span key={cr.label}>
                {" / "}
                {cr.href ? <Box component={Link} href={cr.href} sx={{ color: c.ink }}>{cr.label}</Box> : cr.label}
              </span>
            ))}
          </Box>
          <Box component="h1" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: { xs: 44, md: 72 }, lineHeight: 1 }}>{title}</Box>
        </Box>
        {showSteps && (
        <Box component="ol" aria-label="Checkout steps" sx={{ m: 0, p: 0, listStyle: "none", display: "flex", border: `2px solid ${c.ink}`, background: c.ink, gap: "2px", alignSelf: { xs: "stretch", md: "auto" } }}>
          {STEPS.map((label, i) => {
            const state = i < step ? "done" : i === step ? "current" : "todo";
            return (
              <Box
                component="li"
                key={label}
                aria-current={state === "current" ? "step" : undefined}
                sx={{
                  flex: 1,
                  px: { xs: "10px", md: "18px" },
                  py: "10px",
                  fontSize: 14,
                  fontWeight: 700,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                  background: state === "current" ? c.yellow : state === "done" ? c.sage : c.bg,
                  color: c.ink,
                  opacity: state === "todo" ? 0.6 : 1,
                }}
              >
                <Box component="span" sx={{ fontFamily: displayFont, fontWeight: 400, fontSize: 18, mr: "6px" }}>{i + 1}</Box>
                {label}
              </Box>
            );
          })}
        </Box>
        )}
      </Box>
    </Box>
  );
}

/** Two-column page body: main content + sticky summary on desktop. */
export function CheckoutLayout({ main, aside }) {
  return (
    <Box sx={{ ...ui.container, py: { xs: "28px", md: "56px" }, display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 400px" }, gap: { xs: "32px", md: "56px" }, alignItems: "start" }}>
      <Box sx={{ minWidth: 0 }}>{main}</Box>
      <Box sx={{ position: { md: "sticky" }, top: { md: 120 } }}>{aside}</Box>
    </Box>
  );
}

export function Thumb({ src, alt, size = 96 }) {
  return (
    <Box sx={{ width: size, aspectRatio: "4 / 5", flex: "0 0 auto", border: `2px solid ${c.ink}`, background: c.white, overflow: "hidden" }}>
      {src ? (
        <Box component="img" src={src} alt={alt || ""} sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      ) : (
        <Box sx={{ width: "100%", height: "100%", background: `repeating-linear-gradient(135deg, ${c.sand} 0 8px, ${c.bg} 8px 16px)` }} />
      )}
    </Box>
  );
}

export function QtyStepper({ qty, onDec, onInc, label = "Quantity" }) {
  const btn = { width: 40, height: "100%", border: 0, background: "none", cursor: "pointer", display: "grid", placeItems: "center", color: c.ink, "&:disabled": { opacity: 0.35, cursor: "default" } };
  return (
    <Box role="group" aria-label={label} sx={{ display: "inline-flex", alignItems: "center", border: `2px solid ${c.ink}`, height: 44, background: c.white }}>
      <Box component="button" aria-label="Decrease quantity" onClick={onDec} disabled={qty <= 1} sx={btn}><MinusIcon size={16} /></Box>
      <Box component="span" aria-live="polite" sx={{ minWidth: 28, textAlign: "center", fontWeight: 700 }}>{qty}</Box>
      <Box component="button" aria-label="Increase quantity" onClick={onInc} sx={btn}><PlusIcon size={16} /></Box>
    </Box>
  );
}

function Row({ label, value, strong, color }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", fontSize: strong ? 18 : 15, fontWeight: strong || color ? 700 : 400, color: color || (strong ? c.ink : c.body) }}>
      <span>{label}</span>
      <Box component="span" sx={{ textAlign: "end" }}>{value}</Box>
    </Box>
  );
}

/**
 * Framed order summary. `lines` (optional) shows a compact item list;
 * `delivery` may be a number or a string such as "Calculated at checkout".
 */
export function SummaryCard({ title = "Order summary", lines, subtotal, delivery, discount = 0, discountLabel, total, note, beforeTotal, children }) {
  return (
    <Box sx={{ border: `2px solid ${c.ink}`, background: c.white, boxShadow: `8px 8px 0 ${c.ink}` }}>
      <Box sx={{ px: "22px", py: "16px", borderBottom: `2px solid ${c.ink}`, background: c.yellow }}>
        <Box component="h2" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: 28, lineHeight: 1 }}>{title}</Box>
      </Box>
      <Box sx={{ p: "22px", display: "flex", flexDirection: "column", gap: "14px" }}>
        {lines?.length > 0 && (
          <Box sx={{ display: "flex", flexDirection: "column", gap: "12px", pb: "16px", borderBottom: `1px solid ${c.line}` }}>
            {lines.map((l) => (
              <Box key={l.key} sx={{ display: "flex", gap: "12px", alignItems: "center" }}>
                <Box sx={{ position: "relative" }}>
                  <Thumb src={l.image} alt={l.name} size={52} />
                  <Box component="span" sx={{ position: "absolute", top: -8, right: -8, minWidth: 22, height: 22, px: "4px", borderRadius: "999px", background: c.ink, color: c.bg, fontSize: 12, fontWeight: 700, display: "grid", placeItems: "center" }}>{l.qty}</Box>
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ fontFamily: displayFont, fontSize: 19, lineHeight: 1.1, overflowWrap: "anywhere" }}>{l.name}</Box>
                  {l.size && <Box sx={{ fontSize: 13, color: c.muted }}>Size {l.size}</Box>}
                </Box>
                <Box sx={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap" }}>{formatMoney(l.price * l.qty)}</Box>
              </Box>
            ))}
          </Box>
        )}
        <Row label="Subtotal" value={formatMoney(subtotal)} />
        <Row label="Delivery" value={typeof delivery === "number" ? (delivery === 0 ? "Free" : formatMoney(delivery)) : delivery} />
        {discount > 0 && (
          <Row label={discountLabel || "Discount"} value={`−${formatMoney(discount)}`} color={c.teal} />
        )}
        {beforeTotal}
        <Box sx={{ borderTop: `2px solid ${c.ink}`, pt: "14px" }}>
          <Row label="Total" value={total == null ? "—" : formatMoney(total)} strong />
        </Box>
        {note && <Box sx={{ fontSize: 13, color: c.muted, lineHeight: 1.5 }}>{note}</Box>}
        {children}
      </Box>
    </Box>
  );
}
