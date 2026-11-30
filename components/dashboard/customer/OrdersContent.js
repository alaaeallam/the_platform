"use client";

import { useEffect, useMemo, useState } from "react";
import { Box, Typography, CircularProgress } from "@mui/material";
import { useSearchParams, useRouter } from "next/navigation";
import { useDispatch, useSelector } from "react-redux";
import { useSession } from "next-auth/react";
import { fetchOrders } from "@/slice/orderSlice";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import DashboardHeader from "./DashboardHeader";

const ORDER_KEYS = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];

const STATUS_STYLE = {
  pending: { bg: "#F6EEE4", fg: "#96683A" },
  processing: { bg: "#F6EEE4", fg: "#96683A" },
  shipped: { bg: "#EBF0EC", fg: "#4F6B58" },
  delivered: { bg: "#F0EDE8", fg: "#5C4F49" },
  cancelled: { bg: berwazColors.blush, fg: berwazColors.accent },
};

// Variants store attributes as [{attribute, value}] without populating `attribute`,
// so we can't read the attribute's name ("Size" vs "Color") — heuristically, color
// values are hex strings and size values aren't, which is true for all seeded data.
function sizeFromVariant(variant) {
  const attr = variant?.attributes?.find((a) => a.value && !a.value.startsWith("#"));
  return attr?.value || null;
}

export default function OrdersContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useDispatch();
  const { data: session } = useSession();
  const { t } = useLocale();
  const d = t.dashboard;

  const [query, setQuery] = useState("");
  const active = searchParams.get("tab") || "all";

  const { orders, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    if (session?.user?._id) {
      dispatch(fetchOrders(session.user._id));
    }
  }, [session, dispatch]);

  const counts = useMemo(() => {
    const c = { all: orders.length };
    ORDER_KEYS.slice(1).forEach((k) => {
      c[k] = orders.filter((o) => o.order_status === k).length;
    });
    return c;
  }, [orders]);

  const changeTab = (key) => {
    router.push(`/dashboard/customer?tab=${key}`);
  };

  const filteredOrders = useMemo(() => {
    let rows = active === "all" ? orders : orders.filter((o) => o.order_status === active);
    const q = query.trim().toLowerCase();
    if (q) {
      rows = rows.filter(
        (o) =>
          o.order_number?.toLowerCase().includes(q) ||
          o.items?.some((it) => it.product?.name?.toLowerCase().includes(q))
      );
    }
    return rows;
  }, [orders, active, query]);

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader
        title={d.nav[active] || d.nav.all}
        subtitle={d.subs[active] || d.subs.all}
      />

      {/* TOOLBAR */}
      <Box
        sx={{
          display: "flex",
          gap: "16px",
          paddingBottom: "18px",
          borderBottom: `1px solid ${berwazColors.border}`,
          flexDirection: { xs: "column", md: "row" },
          alignItems: { xs: "stretch", md: "center" },
          justifyContent: "space-between",
        }}
      >
        <Box sx={{ display: "flex", gap: "6px", flexWrap: "nowrap", overflowX: "auto", paddingBottom: "2px" }}>
          {ORDER_KEYS.map((key) => {
            const on = active === key;
            return (
              <Box
                key={key}
                component="button"
                onClick={() => changeTab(key)}
                sx={{
                  flex: "0 0 auto",
                  height: 38,
                  padding: "0 16px",
                  borderRadius: "19px",
                  border: `1px solid ${on ? berwazColors.accent : berwazColors.borderAlt}`,
                  background: on ? berwazColors.accent : "transparent",
                  color: on ? berwazColors.paper : berwazColors.mutedDark,
                  fontSize: 12.5,
                  whiteSpace: "nowrap",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                }}
              >
                <span>{d.nav[key]}</span>
                {counts[key] > 0 && <span style={{ fontSize: 11, opacity: 0.7 }}>{counts[key]}</span>}
              </Box>
            );
          })}
        </Box>

        <Box
          sx={{
            height: 40,
            borderRadius: "20px",
            background: berwazColors.neutralSectionAlt,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "0 16px",
            width: { xs: "100%", md: 296 },
            flex: { xs: "0 0 auto", md: "0 0 auto" },
          }}
        >
          <span
            style={{
              width: 12,
              height: 12,
              border: `1.5px solid ${berwazColors.mutedAlt}`,
              borderRadius: "50%",
              display: "block",
              flex: "0 0 auto",
            }}
          />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={d.searchPh}
            style={{
              flex: "1 1 auto",
              minWidth: 0,
              border: "none",
              background: "transparent",
              outline: "none",
              fontSize: 13,
              color: berwazColors.ink,
              fontFamily: "inherit",
            }}
          />
        </Box>
      </Box>

      {loading && (
        <Box sx={{ display: "flex", justifyContent: "center", marginTop: "60px" }}>
          <CircularProgress sx={{ color: berwazColors.accent }} />
        </Box>
      )}

      {!loading && filteredOrders.length === 0 && (
        <Box
          sx={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "16px",
            padding: "80px 20px",
          }}
        >
          <span
            style={{
              width: 56,
              height: 50,
              border: "1.5px solid #E0CFC9",
              borderRadius: "4px 4px 14px 14px",
              display: "block",
            }}
          />
          <Typography
            sx={{
              fontFamily: "var(--font-instrument), 'Instrument Serif', serif",
              fontSize: 23,
              color: berwazColors.ink,
              textAlign: "center",
            }}
          >
            {d.empty[active] || d.empty.all}
          </Typography>
          <Typography sx={{ fontSize: 12.5, fontWeight: 300, color: berwazColors.muted, lineHeight: 1.6, textAlign: "center", maxWidth: 320 }}>
            {d.emptyBody}
          </Typography>
          <Box
            component="button"
            onClick={() => router.push("/category")}
            sx={{
              marginTop: "4px",
              height: 44,
              padding: "0 24px",
              borderRadius: "22px",
              border: `1px solid ${berwazColors.borderStrong}`,
              background: "transparent",
              color: berwazColors.ink,
              fontSize: 13,
              whiteSpace: "nowrap",
              cursor: "pointer",
              fontFamily: "inherit",
              "&:hover": { borderColor: "#C79BA9" },
            }}
          >
            {d.startShopping}
          </Box>
        </Box>
      )}

      {!loading && filteredOrders.length > 0 && (
        <Box sx={{ paddingTop: "22px", display: "flex", flexDirection: "column", gap: "14px" }}>
          {filteredOrders.map((order) => {
            const st = STATUS_STYLE[order.order_status] || STATUS_STYLE.pending;
            const isDelivered = order.order_status === "delivered";
            const isCancelled = order.order_status === "cancelled";
            const primaryLabel = isDelivered ? d.reorder : isCancelled ? d.details : d.track;

            return (
              <Box
                key={order._id}
                sx={{ border: `1px solid ${berwazColors.border}`, borderRadius: "18px", background: "#FFFDFC", padding: "18px" }}
              >
                <Box
                  sx={{
                    display: "flex",
                    gap: "12px",
                    paddingBottom: "14px",
                    borderBottom: "1px solid #F6EEEA",
                    flexDirection: { xs: "column", sm: "row" },
                    alignItems: { xs: "flex-start", sm: "center" },
                    justifyContent: "space-between",
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap" }}>
                    <Typography sx={{ fontSize: 12.5, color: "#5C4F49", letterSpacing: "0.04em" }}>
                      #{order.order_number}
                    </Typography>
                    <Typography sx={{ fontSize: 12, fontWeight: 300, color: berwazColors.mutedAlt }}>
                      {new Date(order.createdAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: "14px" }}>
                    <Box
                      sx={{
                        height: 26,
                        padding: "0 12px",
                        borderRadius: "13px",
                        background: st.bg,
                        color: st.fg,
                        fontSize: 11.5,
                        display: "flex",
                        alignItems: "center",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {d.status[order.order_status] || order.order_status}
                    </Box>
                    <Typography sx={{ fontSize: 14, color: berwazColors.accent, fontWeight: 500, whiteSpace: "nowrap" }}>
                      {formatMoney(order.total_amount)}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ paddingTop: "16px", display: "flex", flexDirection: "column", gap: "14px" }}>
                  {order.items?.map((item, i) => {
                    const image = item?.variant?.media?.[0]?.url || item?.product?.media?.[0]?.url;
                    const size = sizeFromVariant(item.variant);
                    return (
                      <Box key={item._id || i} sx={{ display: "flex", alignItems: "center", gap: "16px" }}>
                        <Box
                          sx={{
                            width: 62,
                            height: 78,
                            flex: "0 0 auto",
                            borderRadius: "12px",
                            overflow: "hidden",
                            background: image
                              ? undefined
                              : "repeating-linear-gradient(135deg, #E9DDD7 0 8px, #F4ECE8 8px 16px)",
                          }}
                        >
                          {image && (
                            <img src={image} alt={item?.product?.name || ""} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                          )}
                        </Box>
                        <Box sx={{ flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: "5px" }}>
                          <Typography sx={{ fontSize: 14, color: berwazColors.ink }}>{item?.product?.name}</Typography>
                          <Typography sx={{ fontSize: 12, fontWeight: 300, color: berwazColors.muted }}>
                            {size ? `${t.size} ${size} · ` : ""}
                            {t.qty} {item.quantity}
                          </Typography>
                        </Box>
                        <Typography sx={{ fontSize: 13, color: "#5C4F49", whiteSpace: "nowrap" }}>
                          {formatMoney(item.total)}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>

                <Box
                  sx={{
                    paddingTop: "16px",
                    marginTop: "14px",
                    borderTop: "1px solid #F6EEEA",
                    display: "flex",
                    gap: "14px",
                    flexDirection: { xs: "column", sm: "row" },
                    alignItems: { xs: "stretch", sm: "center" },
                    justifyContent: "space-between",
                  }}
                >
                  <Typography sx={{ fontSize: 12, fontWeight: 300, color: berwazColors.mutedAlt, lineHeight: 1.5 }}>
                    {d.notes[order.order_status]}
                  </Typography>
                  <Box sx={{ display: "flex", gap: "10px" }}>
                    <Box
                      component="button"
                      sx={{
                        flex: { xs: "1 1 0", sm: "0 0 auto" },
                        height: 42,
                        padding: "0 20px",
                        borderRadius: "21px",
                        border: "none",
                        background: berwazColors.accent,
                        color: berwazColors.paper,
                        fontSize: 12.5,
                        whiteSpace: "nowrap",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        "&:hover": { background: berwazColors.accentHover },
                      }}
                    >
                      {primaryLabel}
                    </Box>
                    <Box
                      component="button"
                      sx={{
                        flex: { xs: "1 1 0", sm: "0 0 auto" },
                        height: 42,
                        padding: "0 20px",
                        borderRadius: "21px",
                        border: `1px solid ${berwazColors.borderAlt}`,
                        background: "transparent",
                        color: berwazColors.ink,
                        fontSize: 12.5,
                        whiteSpace: "nowrap",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        "&:hover": { borderColor: "#C79BA9" },
                      }}
                    >
                      {d.details}
                    </Box>
                  </Box>
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}
