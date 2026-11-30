"use client";

import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import { computeTotals } from "@/utils/cartTotals";
import { useSiteSettings } from "@/components/storefront/useSiteSettings";
import { clearCart } from "@/slice/guestCartSlice";
import CheckoutForm from "@/components/storefront/checkout/CheckoutForm";

function BackButton({ onClick }) {
  return (
    <Box
      component="button"
      onClick={onClick}
      sx={{
        width: 40,
        height: 40,
        marginInlineStart: "-10px",
        borderRadius: "20px",
        border: "none",
        background: berwazColors.neutralSectionAlt,
        color: berwazColors.ink,
        fontSize: 17,
        lineHeight: 1,
        cursor: "pointer",
        flex: "0 0 auto",
      }}
    >
      ‹
    </Box>
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { t, lang } = useLocale();
  const items = useSelector((state) => state.guestCart.items);
  const { deliveryFee, deliveryZones, freeDeliveryThreshold } = useSiteSettings();

  const [values, setValues] = useState({ name: "", phone: "", city: "", address: "" });

  const matchedZone = deliveryZones.find(
    (z) => z.name_en === values.city || z.name_ar === values.city
  );
  const effectiveDeliveryFee = matchedZone ? matchedZone.fee : deliveryFee;
  const { subtotal, delivery, total } = computeTotals(items, effectiveDeliveryFee, freeDeliveryThreshold);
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
    if (Object.keys(nextErrors).length > 0) return;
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
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPlaceError(data?.error || "Something went wrong");
        return;
      }
      dispatch(clearCart());
      setDone({ orderNumber: data.orderNumber });
    } catch (err) {
      setPlaceError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <Box sx={{ padding: "110px 36px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center" }}>
        <Box
          sx={{
            width: 66,
            height: 66,
            borderRadius: "33px",
            background: berwazColors.blush,
            color: berwazColors.accent,
            fontSize: 24,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ✓
        </Box>
        <Typography
          sx={{
            fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
            fontSize: 30,
            color: berwazColors.ink,
            marginTop: "22px",
          }}
        >
          {t.thanks}
        </Typography>
        <Typography sx={{ fontSize: 13, color: berwazColors.muted, fontWeight: 300, lineHeight: 1.65, marginTop: "10px" }}>
          {t.thanksBody}
        </Typography>
        <Typography sx={{ fontSize: 11.5, color: berwazColors.mutedAlt, marginTop: "18px", letterSpacing: "0.1em" }}>
          {done.orderNumber}
        </Typography>
        <Box
          component="button"
          onClick={() => router.push("/")}
          sx={{
            marginTop: "30px",
            height: 46,
            padding: "0 26px",
            borderRadius: "23px",
            border: `1px solid ${berwazColors.borderStrong}`,
            background: "transparent",
            color: berwazColors.ink,
            fontSize: 13,
            cursor: "pointer",
            fontFamily: "inherit",
          }}
        >
          {t.backHome}
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "60vh" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: "12px", padding: "4px 22px 18px" }}>
        <BackButton onClick={() => router.push("/cart")} />
        <Typography
          sx={{
            fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
            fontSize: 25,
            fontWeight: 600,
            color: berwazColors.ink,
          }}
        >
          {t.checkoutTitle}
        </Typography>
      </Box>

      <CheckoutForm
        t={t}
        values={values}
        onChange={onChange}
        errors={errors}
        deliveryZones={deliveryZones}
        lang={lang}
      />

      <Box sx={{ margin: "22px 22px 0", borderRadius: "18px", background: berwazColors.blush, padding: "18px" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "7px" }}>
          <Box
            sx={{
              width: 18,
              height: 18,
              borderRadius: "9px",
              background: berwazColors.accent,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#fff",
              fontSize: 10,
            }}
          >
            ✓
          </Box>
          <Typography sx={{ fontSize: 13, color: "#4A2E38", fontWeight: 500 }}>{t.codTitle}</Typography>
        </Box>
        <Typography sx={{ fontSize: 12, color: "#7C5F69", fontWeight: 300, lineHeight: 1.6 }}>
          {t.codBody}
        </Typography>
      </Box>

      <Box sx={{ margin: "22px 22px 0", borderTop: "1px solid #EFE4DF", paddingTop: "16px", display: "flex", flexDirection: "column", gap: "9px" }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: berwazColors.mutedDark, fontWeight: 300 }}>
          <span>{t.subtotal}</span>
          <span>{formatMoney(subtotal)}</span>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: berwazColors.mutedDark, fontWeight: 300 }}>
          <span>{t.delivery}</span>
          <span>{formatMoney(delivery)}</span>
        </Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 16, color: berwazColors.ink, fontWeight: 500, marginTop: "3px" }}>
          <span>{t.total}</span>
          <span>{formatMoney(total)}</span>
        </Box>
      </Box>

      {placeError && (
        <Typography sx={{ margin: "16px 22px 0", fontSize: 12.5, color: "#C0405A" }}>{placeError}</Typography>
      )}

      <Box sx={{ padding: "22px 22px 10px" }}>
        <Box
          component="button"
          onClick={placeOrder}
          disabled={submitting}
          sx={{
            width: "100%",
            height: 52,
            border: "none",
            borderRadius: "26px",
            background: berwazColors.accent,
            color: berwazColors.paper,
            fontSize: 14,
            fontWeight: 500,
            letterSpacing: "0.04em",
            cursor: submitting ? "default" : "pointer",
            opacity: submitting ? 0.7 : 1,
            fontFamily: "inherit",
          }}
        >
          {t.placeOrder}
        </Box>
      </Box>
    </Box>
  );
}
