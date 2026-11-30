"use client";

import { Box, Typography } from "@mui/material";
import { useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import { computeTotals } from "@/utils/cartTotals";
import { useSiteSettings } from "@/components/storefront/useSiteSettings";
import { incQty, decQty, removeItem } from "@/slice/guestCartSlice";

const placeholderBg =
  "repeating-linear-gradient(135deg, #E9DDD7 0 8px, #F4ECE8 8px 16px)";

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

function QtyStepper({ qty, onDec, onInc }) {
  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: "2px",
        border: `1px solid ${berwazColors.border}`,
        borderRadius: "16px",
        padding: "2px",
      }}
    >
      <Box
        component="button"
        onClick={onDec}
        sx={{
          width: 30,
          height: 28,
          border: "none",
          background: "transparent",
          color: berwazColors.mutedDark,
          fontSize: 15,
          lineHeight: 1,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        −
      </Box>
      <Typography sx={{ minWidth: 20, textAlign: "center", fontSize: 12.5, color: berwazColors.ink }}>
        {qty}
      </Typography>
      <Box
        component="button"
        onClick={onInc}
        sx={{
          width: 30,
          height: 28,
          border: "none",
          background: "transparent",
          color: berwazColors.mutedDark,
          fontSize: 15,
          lineHeight: 1,
          cursor: "pointer",
          fontFamily: "inherit",
        }}
      >
        +
      </Box>
    </Box>
  );
}

export default function CartPage() {
  const router = useRouter();
  const dispatch = useDispatch();
  const { t } = useLocale();
  const items = useSelector((state) => state.guestCart.items);
  const { deliveryFee, deliveryZones, freeDeliveryThreshold } = useSiteSettings();
  const { subtotal, delivery, total } = computeTotals(items, deliveryFee, freeDeliveryThreshold);
  const deliveryVariesByArea = deliveryZones.length > 0 && delivery > 0;

  const lineKey = (i) => `${i.productId}-${i.variantId}-${i.size}`;
  const lineArgs = (i) => ({ productId: i.productId, variantId: i.variantId, size: i.size });

  return (
    <Box sx={{ minHeight: "60vh" }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: "12px", padding: "4px 22px 18px" }}>
        <BackButton onClick={() => router.back()} />
        <Typography
          sx={{
            fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
            fontSize: 25,
            fontWeight: 600,
            color: berwazColors.ink,
          }}
        >
          {t.bagTitle}
        </Typography>
      </Box>

      {items.length > 0 ? (
        <>
          <Box sx={{ padding: "0 22px", display: "flex", flexDirection: "column", gap: "18px" }}>
            {items.map((line) => (
              <Box key={lineKey(line)} sx={{ display: "flex", gap: "14px" }}>
                <Box
                  sx={{
                    width: 92,
                    height: 118,
                    flex: "0 0 auto",
                    borderRadius: "13px",
                    overflow: "hidden",
                    background: line.image ? undefined : placeholderBg,
                  }}
                >
                  {line.image && (
                    <img
                      src={line.image}
                      alt={line.name}
                      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }}
                    />
                  )}
                </Box>
                <Box sx={{ flex: "1 1 auto", display: "flex", flexDirection: "column" }}>
                  <Typography sx={{ fontSize: 13.5, color: berwazColors.ink, lineHeight: 1.35 }}>
                    {line.name}
                  </Typography>
                  {line.size && (
                    <Typography sx={{ fontSize: 11.5, color: berwazColors.mutedAlt, marginTop: "4px" }}>
                      {t.size} {line.size}
                    </Typography>
                  )}
                  <Typography sx={{ fontSize: 13.5, color: berwazColors.accent, fontWeight: 500, marginTop: "8px" }}>
                    {formatMoney(line.price * line.qty)}
                  </Typography>
                  <Box sx={{ marginTop: "auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                    <QtyStepper
                      qty={line.qty}
                      onDec={() => dispatch(decQty(lineArgs(line)))}
                      onInc={() => dispatch(incQty(lineArgs(line)))}
                    />
                    <Box
                      component="button"
                      onClick={() => dispatch(removeItem(lineArgs(line)))}
                      sx={{
                        border: "none",
                        background: "transparent",
                        padding: "6px",
                        cursor: "pointer",
                        fontSize: 11.5,
                        color: "#B3A29A",
                        textDecoration: "underline",
                        textUnderlineOffset: "3px",
                        fontFamily: "inherit",
                      }}
                    >
                      {t.remove}
                    </Box>
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>

          <Box
            sx={{
              margin: "26px 22px 0",
              borderTop: `1px solid #EFE4DF`,
              paddingTop: "18px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: berwazColors.mutedDark, fontWeight: 300 }}>
              <span>{t.subtotal}</span>
              <span>{formatMoney(subtotal)}</span>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: berwazColors.mutedDark, fontWeight: 300 }}>
              <span>{t.delivery}</span>
              <span>{deliveryVariesByArea ? t.deliveryAtCheckout : formatMoney(delivery)}</span>
            </Box>
            {!deliveryVariesByArea && (
              <Box sx={{ display: "flex", justifyContent: "space-between", fontSize: 16, color: berwazColors.ink, fontWeight: 500, marginTop: "4px" }}>
                <span>{t.total}</span>
                <span>{formatMoney(total)}</span>
              </Box>
            )}
          </Box>

          <Box sx={{ padding: "22px 22px 10px" }}>
            <Box
              component="button"
              onClick={() => router.push("/checkout")}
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
                cursor: "pointer",
                fontFamily: "inherit",
              }}
            >
              {t.checkout}
            </Box>
          </Box>
        </>
      ) : (
        <Box sx={{ padding: "70px 34px", textAlign: "center", display: "flex", flexDirection: "column", alignItems: "center", gap: "16px" }}>
          <Box sx={{ width: 54, height: 48, border: "1.5px solid #E0CFC9", borderRadius: "4px 4px 14px 14px" }} />
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 21,
              color: berwazColors.ink,
            }}
          >
            {t.bagEmpty}
          </Typography>
          <Box
            component="button"
            onClick={() => router.push("/category")}
            sx={{
              height: 46,
              padding: "0 24px",
              borderRadius: "23px",
              border: `1px solid ${berwazColors.borderStrong}`,
              background: "transparent",
              color: berwazColors.ink,
              fontSize: 13,
              cursor: "pointer",
              fontFamily: "inherit",
            }}
          >
            {t.continueShopping}
          </Box>
        </Box>
      )}
    </Box>
  );
}
