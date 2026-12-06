"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Box } from "@mui/material";
import { berwazColors as c, displayFont, ui } from "../theme";
import { formatMoney } from "../money";
import { CheckoutHead } from "../checkout/ui";
import { useWhatsappHref } from "../useWhatsapp";

const STEPS = [
  { key: "pending", label: "Order placed", note: "We'll call you to confirm." },
  { key: "processing", label: "Preparing", note: "Rania's studio is getting it ready." },
  { key: "shipped", label: "On the way", note: "With the courier — pay cash on arrival." },
  { key: "delivered", label: "Delivered", note: "Enjoy your piece!" },
];
const STEP_COLORS = [c.yellow, c.sky, c.lilac, c.sage];

const input = {
  height: 52,
  width: "100%",
  boxSizing: "border-box",
  border: `2px solid ${c.ink}`,
  background: c.white,
  px: "16px",
  font: "inherit",
  fontSize: 16,
  color: c.ink,
  borderRadius: 0,
  outline: "none",
  "&:focus-visible": { boxShadow: `4px 4px 0 ${c.yellow}` },
};

function Timeline({ status }) {
  if (status === "cancelled") {
    return (
      <Box sx={{ border: `2px solid ${c.ink}`, background: c.pink, p: "16px 18px", fontWeight: 700 }}>
        This order was cancelled. Questions? Message the studio on WhatsApp.
      </Box>
    );
  }
  const current = Math.max(0, STEPS.findIndex((s) => s.key === status));
  return (
    <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none", display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(4, 1fr)" }, border: `2px solid ${c.ink}`, gap: "2px", background: c.ink }}>
      {STEPS.map((s, i) => {
        const done = i <= current;
        return (
          <Box component="li" key={s.key} aria-current={i === current ? "step" : undefined} sx={{ background: done ? STEP_COLORS[i] : c.bg, p: "14px 16px", opacity: done ? 1 : 0.6 }}>
            <Box sx={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
              <Box component="span" sx={{ fontFamily: displayFont, fontSize: 24, lineHeight: 1 }}>{i + 1}</Box>
              <Box component="span" sx={{ fontWeight: 700 }}>{s.label}</Box>
              {done && i < current && <Box component="span" aria-label="done">✓</Box>}
            </Box>
            {i === current && <Box sx={{ fontSize: 13, mt: "6px", lineHeight: 1.4 }}>{s.note}</Box>}
          </Box>
        );
      })}
    </Box>
  );
}

export default function TrackOrder() {
  const params = useSearchParams();
  const { status: authStatus } = useSession();
  const [orderNumber, setOrderNumber] = useState(params.get("order") || "");
  const [phone, setPhone] = useState("");
  const [state, setState] = useState({ loading: false, error: "", order: null });
  const help = useWhatsappHref(state.order ? `Hi! About my order #${state.order.order_number}` : "Hi! I have a question about my order");

  useEffect(() => {
    if (params.get("order")) setOrderNumber(params.get("order"));
  }, [params]);

  const submit = async (e) => {
    e.preventDefault();
    setState({ loading: true, error: "", order: null });
    try {
      const res = await fetch("/api/orders/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, phone }),
      });
      const data = await res.json();
      setState({ loading: false, error: res.ok ? "" : data.message, order: res.ok ? data.order : null });
    } catch {
      setState({ loading: false, error: "Something went wrong. Please try again.", order: null });
    }
  };

  const o = state.order;

  return (
    <Box>
      <CheckoutHead title="Track your order" showSteps={false} crumbs={[{ label: "Track your order" }]} />
      <Box sx={{ ...ui.container, py: { xs: "28px", md: "56px" }, display: "grid", gridTemplateColumns: { xs: "1fr", md: "380px minmax(0, 1fr)" }, gap: { xs: "32px", md: "56px" }, alignItems: "start" }}>
        {/* Lookup form */}
        <Box component="form" onSubmit={submit} sx={{ border: `2px solid ${c.ink}`, background: c.white, boxShadow: `8px 8px 0 ${c.ink}`, p: "22px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <Box component="p" sx={{ m: 0, color: c.body, lineHeight: 1.55 }}>
            Enter the order number from your confirmation and the phone number you used at checkout.
          </Box>
          <Box component="label" htmlFor="tr-order" sx={{ fontWeight: 700, fontSize: 14 }}>Order number</Box>
          <Box component="input" id="tr-order" required value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="ORD-1796052767351" autoComplete="off" sx={{ ...input, mt: "-8px" }} />
          <Box component="label" htmlFor="tr-phone" sx={{ fontWeight: 700, fontSize: 14 }}>Phone number</Box>
          <Box component="input" id="tr-phone" required type="tel" inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01X XXXX XXXX" sx={{ ...input, mt: "-8px" }} />
          {state.error && <Box role="alert" sx={{ border: `2px solid ${c.magenta}`, color: c.magenta, fontWeight: 700, fontSize: 14, p: "10px 12px" }}>{state.error}</Box>}
          <Box component="button" type="submit" disabled={state.loading} sx={{ ...ui.btnPrimary, width: "100%", opacity: state.loading ? 0.7 : 1 }}>
            {state.loading ? "Looking it up…" : "Track order"}
          </Box>
          {authStatus === "authenticated" && (
            <Box component={Link} href="/dashboard/customer" sx={{ textAlign: "center", fontWeight: 700, fontSize: 14, color: c.ink }}>
              See all orders in your account →
            </Box>
          )}
        </Box>

        {/* Result */}
        <Box sx={{ minWidth: 0 }}>
          {!o ? (
            <Box sx={{ border: `2px dashed ${c.mutedAlt}`, p: { xs: "28px", md: "48px" }, textAlign: "center", color: c.muted }}>
              <Box sx={{ fontFamily: displayFont, fontSize: 30, color: c.ink, mb: "8px" }}>Where&apos;s my order?</Box>
              Your order status, items and total will appear here.
            </Box>
          ) : (
            <Box sx={{ display: "flex", flexDirection: "column", gap: "24px" }}>
              <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "8px", pb: "12px", borderBottom: `2px solid ${c.ink}` }}>
                <Box component="h2" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: { xs: 32, md: 40 } }}>#{o.order_number}</Box>
                <Box sx={{ color: c.muted }}>
                  Placed {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                  {o.city ? ` · ${o.city}` : ""}
                </Box>
              </Box>

              <Timeline status={o.order_status} />

              <Box sx={{ border: `2px solid ${c.ink}`, background: c.white }}>
                {o.items.map((it, i) => (
                  <Box key={i} sx={{ display: "flex", gap: "14px", alignItems: "center", p: "14px 16px", borderBottom: `1px solid ${c.line}` }}>
                    <Box sx={{ width: 56, aspectRatio: "4 / 5", border: `2px solid ${c.ink}`, overflow: "hidden", flex: "0 0 auto", background: c.sand }}>
                      {it.image && <Box component="img" src={it.image} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />}
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Box sx={{ fontFamily: displayFont, fontSize: 21, lineHeight: 1.1 }}>{it.name}</Box>
                      <Box sx={{ fontSize: 13, color: c.muted }}>Qty {it.quantity}</Box>
                    </Box>
                    <Box sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>{formatMoney(it.total)}</Box>
                  </Box>
                ))}
                <Box sx={{ p: "14px 16px", display: "flex", flexDirection: "column", gap: "6px", fontSize: 15 }}>
                  <Box sx={{ display: "flex", justifyContent: "space-between" }}><span>Subtotal</span><span>{formatMoney(o.subtotal)}</span></Box>
                  <Box sx={{ display: "flex", justifyContent: "space-between" }}><span>Delivery</span><span>{o.shipping_charge ? formatMoney(o.shipping_charge) : "Free"}</span></Box>
                  {o.discount > 0 && <Box sx={{ display: "flex", justifyContent: "space-between" }}><span>Discount</span><span>−{formatMoney(o.discount)}</span></Box>}
                  <Box sx={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 18, borderTop: `2px solid ${c.ink}`, pt: "10px", mt: "4px" }}>
                    <span>Total</span><span>{formatMoney(o.total_amount)}</span>
                  </Box>
                  <Box sx={{ fontSize: 13, color: c.muted }}>
                    {o.payment_method === "cod"
                      ? "Cash on delivery"
                      : o.payment_method === "instapay"
                        ? o.payment_status === "paid"
                          ? "InstaPay · payment received"
                          : o.payment_status === "failed"
                            ? "InstaPay · payment not received"
                            : "InstaPay · payment being checked"
                        : "Paid by card"}
                    {o.payment_status === "paid" && o.payment_method === "cod" ? " · paid" : ""}
                  </Box>
                </Box>
              </Box>

              {help && (
                <Box component="a" href={help} target="_blank" rel="noopener noreferrer" sx={{ ...ui.btnSecondary, alignSelf: "flex-start" }}>
                  Questions? Message the studio
                </Box>
              )}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
