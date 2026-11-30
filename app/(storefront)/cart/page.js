"use client";

import Link from "next/link";
import { Box } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import { computeTotals } from "@/utils/cartTotals";
import { useSiteSettings } from "@/components/storefront/useSiteSettings";
import { incQty, decQty, removeItem } from "@/slice/guestCartSlice";
import { CheckoutHead, CheckoutLayout, SummaryCard, Thumb, QtyStepper } from "@/components/storefront/checkout/ui";
import { ArrowIcon, BagIcon } from "@/components/storefront/ui/Icons";

const lineKey = (i) => `${i.productId}-${i.variantId}-${i.size}`;
const lineArgs = (i) => ({ productId: i.productId, variantId: i.variantId, size: i.size });

export default function CartPage() {
  const dispatch = useDispatch();
  const { t } = useLocale();
  const items = useSelector((state) => state.guestCart.items);
  const { deliveryFee, deliveryZones, freeDeliveryThreshold } = useSiteSettings();
  const { subtotal, delivery, total } = computeTotals(items, deliveryFee, freeDeliveryThreshold);
  const deliveryVariesByArea = deliveryZones.length > 0 && delivery > 0;
  const count = items.reduce((n, i) => n + (i.qty || 0), 0);
  const toFree = freeDeliveryThreshold > 0 ? freeDeliveryThreshold - subtotal : 0;

  if (items.length === 0) {
    return (
      <Box>
        <CheckoutHead title={t.bagTitle} step={0} crumbs={[{ label: "Bag" }]} />
        <Box sx={{ ...ui.container, py: { xs: "64px", md: "96px" }, display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", gap: "20px" }}>
          <Box sx={{ width: 96, height: 96, border: `2px solid ${c.ink}`, borderRadius: "999px", background: c.yellow, display: "grid", placeItems: "center", boxShadow: `6px 6px 0 ${c.ink}` }}>
            <BagIcon size={40} />
          </Box>
          <Box component="h2" sx={{ ...ui.h2, fontSize: { xs: 36, md: 48 } }}>{t.bagEmpty}</Box>
          <Box component="p" sx={{ m: 0, color: c.body, fontSize: 17, maxWidth: 420, lineHeight: 1.6 }}>
            Every piece is hand-painted by Rania — find one that tells your story.
          </Box>
          <Box component={Link} href="/category" sx={ui.btnPrimary}>
            {t.bz.heroCta} <ArrowIcon size={18} />
          </Box>
        </Box>
      </Box>
    );
  }

  return (
    <Box>
      <CheckoutHead title={t.bagTitle} step={0} crumbs={[{ label: "Bag" }]} />
      <CheckoutLayout
        main={
          <Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", pb: "14px", borderBottom: `2px solid ${c.ink}` }}>
              <Box component="span" sx={{ ...ui.eyebrow, color: c.ink }}>{count} {count === 1 ? "piece" : "pieces"}</Box>
              <Box component={Link} href="/category" sx={{ fontWeight: 700, fontSize: 14, color: c.ink }}>{t.continueShopping}</Box>
            </Box>

            <Box component="ul" sx={{ m: 0, p: 0, listStyle: "none" }}>
              {items.map((line) => (
                <Box component="li" key={lineKey(line)} sx={{ display: "flex", gap: { xs: "14px", md: "22px" }, py: "22px", borderBottom: `1px solid ${c.line}` }}>
                  <Thumb src={line.image} alt={line.name} size={{ xs: 92, md: 120 }} />
                  <Box sx={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: "6px" }}>
                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "baseline" }}>
                      <Box sx={{ fontFamily: displayFont, fontSize: { xs: 22, md: 28 }, lineHeight: 1.05, overflowWrap: "anywhere" }}>{line.name}</Box>
                      <Box sx={{ fontWeight: 700, fontSize: { xs: 15, md: 17 }, whiteSpace: "nowrap" }}>{formatMoney(line.price * line.qty)}</Box>
                    </Box>
                    <Box sx={{ fontSize: 14, color: c.muted }}>
                      {line.size ? `${t.size} ${line.size} · ` : ""}
                      {formatMoney(line.price)} each
                    </Box>
                    <Box sx={{ mt: "auto", pt: "10px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
                      <QtyStepper
                        qty={line.qty}
                        onDec={() => dispatch(decQty(lineArgs(line)))}
                        onInc={() => dispatch(incQty(lineArgs(line)))}
                      />
                      <Box
                        component="button"
                        onClick={() => dispatch(removeItem(lineArgs(line)))}
                        sx={{ border: 0, background: "none", p: "8px 0", cursor: "pointer", font: "inherit", fontSize: 14, fontWeight: 700, color: c.ink, textDecoration: "underline", textUnderlineOffset: "4px", "&:hover": { color: c.magenta } }}
                      >
                        {t.remove}
                      </Box>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        }
        aside={
          <SummaryCard
            subtotal={subtotal}
            delivery={deliveryVariesByArea ? t.deliveryAtCheckout : delivery}
            total={deliveryVariesByArea ? null : total}
            note={
              toFree > 0
                ? `Add ${formatMoney(toFree)} more for free delivery.`
                : "Cash on delivery — pay the courier when your order arrives."
            }
          >
            <Box component={Link} href="/checkout" sx={{ ...ui.btnPrimary, width: "100%", mt: "6px", boxSizing: "border-box" }}>
              {t.checkout} <ArrowIcon size={18} />
            </Box>
          </SummaryCard>
        }
      />
    </Box>
  );
}
