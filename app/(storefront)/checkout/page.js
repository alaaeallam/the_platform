"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Box } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import { computeTotals } from "@/utils/cartTotals";
import { useSiteSettings } from "@/components/storefront/useSiteSettings";
import { clearCart } from "@/slice/guestCartSlice";
import CheckoutForm from "@/components/storefront/checkout/CheckoutForm";
import CouponBox from "@/components/storefront/checkout/CouponBox";
import InstapayPanel from "@/components/storefront/checkout/InstapayPanel";
import { CheckoutHead, CheckoutLayout, SummaryCard } from "@/components/storefront/checkout/ui";
import { ArrowIcon } from "@/components/storefront/ui/Icons";

export default function CheckoutPage() {
  const dispatch = useDispatch();
  const { t } = useLocale();
  const items = useSelector((state) => state.guestCart.items);
  const { deliveryFee, deliveryZones, freeDeliveryThreshold, instapayHandle, instapayQr, instapayLink } = useSiteSettings();
  const instapayOn = !!(instapayHandle || instapayQr || instapayLink);
  const [pay, setPay] = useState("cod");
  const [proof, setProof] = useState(null); // { data, name }
  const [proofError, setProofError] = useState("");

  const [values, setValues] = useState({ name: "", phone: "", city: "", address: "" });

  const matchedZone = deliveryZones.find(
    (z) => z.name_en === values.city || z.name_ar === values.city
  );
  const effectiveDeliveryFee = matchedZone ? matchedZone.fee : deliveryFee;
  const { subtotal, delivery, total: totalBeforeDiscount } = computeTotals(items, effectiveDeliveryFee, freeDeliveryThreshold);
  const [coupon, setCoupon] = useState(null); // { code, discount }
  const [couponBusy, setCouponBusy] = useState(false);
  const discount = coupon ? Math.min(coupon.discount, subtotal) : 0;
  const total = Math.max(0, totalBeforeDiscount - discount);

  const checkCoupon = async (code) => {
    setCouponBusy(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) return { error: data?.error || "This coupon code isn't valid" };
      return { coupon: { code: data.code, discount: data.discount } };
    } catch {
      return { error: "Couldn't check the coupon. Please try again." };
    } finally {
      setCouponBusy(false);
    }
  };

  const applyCoupon = async (code) => {
    const result = await checkCoupon(code);
    if (result.error) return result.error;
    setCoupon(result.coupon);
    return null;
  };

  // The bag can change (qty edits in another tab, etc.) — re-check the
  // applied coupon whenever the subtotal moves so the preview stays honest.
  useEffect(() => {
    if (!coupon || !subtotal) return;
    let cancelled = false;
    checkCoupon(coupon.code).then((result) => {
      if (cancelled) return;
      if (result.error) {
        setCoupon(null);
        setPlaceError(result.error);
      } else if (result.coupon.discount !== coupon.discount) {
        setCoupon(result.coupon);
      }
    });
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [placeError, setPlaceError] = useState("");
  const [done, setDone] = useState(null); // { orderNumber } once placed

  const onChange = (key, value) => setValues((v) => ({ ...v, [key]: value }));

  const placeOrder = async () => {
    const nextErrors = {};
    for (const key of ["name", "phone", "city", "address"]) {
      if (!values[key]?.trim()) nextErrors[key] = true;
    }
    setErrors(nextErrors);
    const needProof = pay === "instapay" && !proof;
    if (needProof) setProofError("need");
    if (Object.keys(nextErrors).length > 0 || needProof) return;
    if (!items.length) {
      setPlaceError(t.bagEmpty);
      return;
    }

    setSubmitting(true);
    setPlaceError("");
    try {
      const res = await fetch("/api/checkout/cod", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            size: i.size,
            qty: i.qty,
            name: i.name,
          })),
          shipping: values,
          couponCode: coupon?.code || undefined,
          payment_method: pay,
          payment_proof: pay === "instapay" ? proof?.data : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPlaceError(data?.error || "Something went wrong");
        if (coupon && /coupon/i.test(data?.error || "")) setCoupon(null);
        return;
      }
      dispatch(clearCart());
      setDone({ orderNumber: data.orderNumber, pay });
      window.scrollTo({ top: 0 });
    } catch (err) {
      setPlaceError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <Box>
        <CheckoutHead title={t.thanks} step={2} crumbs={[{ label: "Bag", href: "/cart" }, { label: "Order placed" }]} />
        <Box sx={{ ...ui.container, py: { xs: "56px", md: "88px" }, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "20px" }}>
          <Box sx={{ width: 96, height: 96, borderRadius: "999px", border: `2px solid ${c.ink}`, background: c.sage, boxShadow: `6px 6px 0 ${c.ink}`, display: "grid", placeItems: "center", fontSize: 40 }} aria-hidden>
            ✓
          </Box>
          <Box component="h2" sx={{ ...ui.h2, fontSize: { xs: 36, md: 48 } }}>Your order is in.</Box>
          <Box component="p" sx={{ m: 0, fontSize: 17, color: c.body, maxWidth: 460, lineHeight: 1.6 }}>{done.pay === "instapay" ? t.thanksInstapay : t.thanksBody}</Box>
          {done.orderNumber && (
            <Box sx={{ border: `2px solid ${c.ink}`, background: c.white, px: "20px", py: "12px" }}>
              <Box component="span" sx={{ ...ui.eyebrow }}>Order number</Box>
              <Box sx={{ fontWeight: 700, fontSize: 18, letterSpacing: "0.04em", mt: "4px" }}>{done.orderNumber}</Box>
            </Box>
          )}
          <Box sx={{ display: "flex", gap: "12px", flexWrap: "wrap", justifyContent: "center", mt: "8px" }}>
            {done.orderNumber && (
              <Box component={Link} href={`/track?order=${encodeURIComponent(done.orderNumber)}`} sx={ui.btnPrimary}>Track this order</Box>
            )}
            <Box component={Link} href="/category" sx={done.orderNumber ? ui.btnSecondary : ui.btnPrimary}>{t.continueShopping}</Box>
          </Box>
        </Box>
      </Box>
    );
  }

  const lines = items.map((i) => ({ key: `${i.productId}-${i.variantId}-${i.size}`, name: i.name, image: i.image, size: i.size, qty: i.qty, price: i.price }));

  return (
    <Box>
      <CheckoutHead title={t.checkoutTitle} step={1} crumbs={[{ label: "Bag", href: "/cart" }, { label: "Checkout" }]} />
      <CheckoutLayout
        main={
          <Box component="form" noValidate onSubmit={(e) => { e.preventDefault(); placeOrder(); }} id="checkout-form" sx={{ display: "flex", flexDirection: "column", gap: "36px" }}>
            <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <Box sx={{ display: "flex", alignItems: "baseline", gap: "14px", pb: "12px", borderBottom: `2px solid ${c.ink}` }}>
                <Box component="span" sx={{ fontFamily: displayFont, fontSize: 32, color: c.orange, lineHeight: 1 }}>1</Box>
                <Box component="h2" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: { xs: 30, md: 36 }, lineHeight: 1 }}>Delivery details</Box>
              </Box>
              <CheckoutForm t={t} values={values} onChange={onChange} errors={errors} deliveryZones={deliveryZones} />
            </Box>

            <Box component="section" sx={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              <Box sx={{ display: "flex", alignItems: "baseline", gap: "14px", pb: "12px", borderBottom: `2px solid ${c.ink}` }}>
                <Box component="span" sx={{ fontFamily: displayFont, fontSize: 32, color: c.teal, lineHeight: 1 }}>2</Box>
                <Box component="h2" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: { xs: 30, md: 36 }, lineHeight: 1 }}>Payment</Box>
              </Box>
              <Box role="radiogroup" aria-label="Payment method" sx={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {[
                  { k: "cod", title: t.codTitle, body: t.codBody },
                  ...(instapayOn ? [{ k: "instapay", title: t.instapayTitle, body: t.instapayBody }] : []),
                ].map((o) => {
                  const on = pay === o.k;
                  return (
                    <Box
                      key={o.k}
                      role="radio"
                      aria-checked={on}
                      tabIndex={0}
                      onClick={() => setPay(o.k)}
                      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); setPay(o.k); } }}
                      sx={{ display: "flex", gap: "14px", alignItems: "flex-start", border: `2px solid ${c.ink}`, background: c.white, p: "18px", cursor: "pointer", boxShadow: on ? `4px 4px 0 ${c.ink}` : "none", outline: "none", "&:focus-visible": { boxShadow: `4px 4px 0 ${c.yellow}` } }}
                    >
                      <Box sx={{ width: 22, height: 22, borderRadius: "50%", border: `2px solid ${c.ink}`, display: "grid", placeItems: "center", flex: "0 0 auto", mt: "2px" }}>
                        {on && <Box sx={{ width: 10, height: 10, borderRadius: "50%", background: c.ink }} />}
                      </Box>
                      <Box>
                        <Box sx={{ fontWeight: 700, fontSize: 16 }}>{o.title}</Box>
                        <Box sx={{ fontSize: 15, color: c.body, lineHeight: 1.55, mt: "4px" }}>{o.body}</Box>
                      </Box>
                    </Box>
                  );
                })}
              </Box>
              {pay === "instapay" && instapayOn && (
                <InstapayPanel
                  t={t}
                  total={total}
                  handle={instapayHandle}
                  qr={instapayQr}
                  link={instapayLink}
                  proof={proof}
                  error={proofError}
                  onProof={(p, err) => { if (p) setProof(p); setProofError(err || ""); }}
                />
              )}
            </Box>
          </Box>
        }
        aside={
          <SummaryCard
            lines={lines}
            subtotal={subtotal}
            delivery={delivery}
            discount={discount}
            discountLabel={coupon ? `Discount (${coupon.code})` : undefined}
            total={total}
            beforeTotal={
              <CouponBox
                applied={coupon}
                busy={couponBusy}
                onApply={applyCoupon}
                onRemove={() => setCoupon(null)}
              />
            }
            note="By placing your order you agree to be contacted to confirm it by phone or WhatsApp.">
            {placeError && (
              <Box role="alert" sx={{ border: `2px solid ${c.magenta}`, color: c.magenta, fontWeight: 700, fontSize: 14, p: "10px 12px" }}>{placeError}</Box>
            )}
            <Box
              component="button"
              type="submit"
              form="checkout-form"
              disabled={submitting || items.length === 0}
              sx={{ ...ui.btnPrimary, width: "100%", mt: "6px", opacity: submitting ? 0.7 : 1, "&:disabled": { cursor: "default" } }}
            >
              {submitting ? "Placing order…" : `${t.placeOrder} · ${formatMoney(total)}`}
              {!submitting && <ArrowIcon size={18} />}
            </Box>
            <Box component={Link} href="/cart" sx={{ textAlign: "center", fontSize: 14, fontWeight: 700, color: c.ink }}>Edit bag</Box>
          </SummaryCard>
        }
      />
    </Box>
  );
}
