"use client";

import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { fetchAdminOrders } from "@/slice/adminOrderSlice";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import { formatMoney } from "@/components/storefront/money";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";

const TABS = ["all", "pending", "processing", "shipped", "delivered", "cancelled"];
// admin.tabs / admin.status use these label keys instead of the raw enum values
const LABEL_KEY = { pending: "new", processing: "preparing", shipped: "shipped", delivered: "delivered", cancelled: "cancelled" };
const ADVANCE_NEXT = { pending: "processing", processing: "shipped", shipped: "delivered" };

const STATUS_STYLE = {
  pending: { bg: "#F2C230", fg: "#17130F" },
  processing: { bg: "#7FC6CE", fg: "#17130F" },
  shipped: { bg: "#B9A4D9", fg: "#17130F" },
  delivered: { bg: "#9CC5A1", fg: "#17130F" },
  cancelled: { bg: "#F08DB4", fg: "#17130F" },
};

// Variants store attributes as [{attribute, value}] without populating `attribute`,
// so we can't reliably read the attribute's name — heuristically, color values are
// hex strings and size values aren't (same heuristic used in the customer dashboard).
function sizeFromVariant(variant) {
  const attr = variant?.attributes?.find((a) => a.value && !a.value.startsWith("#"));
  return attr?.value || null;
}

export default function AdminOrders() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { t } = useLocale();
  const a = t.admin;

  const { orders, loading } = useSelector((state) => state.adminOrders);
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    dispatch(fetchAdminOrders());
  }, [dispatch]);

  const counts = { all: orders.length };
  TABS.slice(1).forEach((k) => {
    counts[k] = orders.filter((o) => o.order_status === k).length;
  });

  const q = query.trim().toLowerCase();
  let rows = tab === "all" ? orders : orders.filter((o) => o.order_status === tab);
  if (q) {
    rows = rows.filter((o) => {
      const name = o.shipping?.name || o.user?.name || "";
      return (
        (o.order_number || "").toLowerCase().includes(q) ||
        name.toLowerCase().includes(q) ||
        (o.shipping?.phone || "").toLowerCase().includes(q)
      );
    });
  }

  const advance = async (order) => {
    const next = ADVANCE_NEXT[order.order_status];
    if (!next) return;
    setBusyId(order._id);
    try {
      const res = await fetch(`${process.env.API}/admin/orders/${order._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order_status: next }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      toast.success(`${a.status[LABEL_KEY[next]]} · #${order.order_number}`);
      dispatch(fetchAdminOrders());
    } catch (err) {
      toast.error(err?.message || a.emptyBody);
    } finally {
      setBusyId(null);
    }
  };

  // InstaPay: approve or reject the transfer screenshot
  const review = async (order, decision) => {
    if (decision === "reject" && !window.confirm(a.pay.confirmReject)) return;
    setBusyId(order._id);
    try {
      const res = await fetch(`${process.env.API}/admin/orders/${order._id}/payment`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ decision }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.message);
      toast.success(`${decision === "approve" ? a.pay.approved : a.pay.rejected} · #${order.order_number}`);
      dispatch(fetchAdminOrders());
    } catch (err) {
      toast.error(err?.message || a.emptyBody);
    } finally {
      setBusyId(null);
    }
  };

  const callHref = (order) => {
    const phone = order.shipping?.phone || order.user?.phone;
    return phone ? `tel:${phone}` : null;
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
          <DashboardHeader title={a.nav.orders} subtitle={a.subs.orders} />
        </Box>
        <Box
          component="button"
          onClick={() => router.push("/dashboard/admin/orders/create")}
          sx={{
            height: 44,
            padding: "0 22px",
            borderRadius: 0,
            border: "none",
            background: berwazColors.accent,
            color: berwazColors.paper,
            fontWeight: 700,
            fontSize: 13,
            cursor: "pointer",
            whiteSpace: "nowrap",
            fontFamily: "inherit",
            "&:hover": { background: berwazColors.accentHover },
          }}
        >
          + {a.newOrder}
        </Box>
      </Box>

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
        <Box sx={{ display: "flex", gap: "6px", overflowX: "auto", paddingBottom: "2px" }}>
          {TABS.map((k) => {
            const on = tab === k;
            const label = k === "all" ? a.tabs.all : a.tabs[LABEL_KEY[k]];
            return (
              <Box
                key={k}
                component="button"
                onClick={() => setTab(k)}
                sx={{
                  flex: "0 0 auto",
                  height: 38,
                  padding: "0 16px",
                  borderRadius: 0,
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
                <span>{label}</span>
                {counts[k] > 0 && <span style={{ fontSize: 11, opacity: 0.7 }}>{counts[k]}</span>}
              </Box>
            );
          })}
        </Box>
        <Box
          sx={{
            boxSizing: "border-box",
            height: 40,
            borderRadius: 0,
            background: berwazColors.neutralSectionAlt,
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "0 16px",
            minWidth: { xs: "0", md: "220px" },
            maxWidth: { xs: "none", md: "296px" },
          }}
        >
          <span style={{ width: 12, height: 12, border: `1.5px solid ${berwazColors.mutedAlt}`, borderRadius: "50%", display: "block", flex: "0 0 auto" }} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={a.searchOrders}
            style={{ flex: "1 1 auto", minWidth: 0, border: "none", background: "transparent", outline: "none", fontSize: 13, color: berwazColors.ink, fontFamily: "inherit" }}
          />
        </Box>
      </Box>

      {!loading && rows.length === 0 && (
        <Box sx={{ padding: "60px 20px", textAlign: "center" }}>
          <Typography sx={{ fontFamily: "var(--font-instrument), 'Instrument Serif', serif", fontSize: 22, color: berwazColors.ink, marginBottom: "8px" }}>
            {a.empty.orders}
          </Typography>
          <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>{a.emptyBody}</Typography>
        </Box>
      )}

      <Box sx={{ paddingTop: "22px", display: "flex", flexDirection: "column", gap: "14px" }}>
        {rows.map((order) => {
          const st = STATUS_STYLE[order.order_status] || STATUS_STYLE.pending;
          const instapay = order.payment_method === "instapay";
          const toReview = instapay && order.payment_status === "pending" && order.order_status !== "cancelled";
          const next = toReview ? null : ADVANCE_NEXT[order.order_status];
          const phoneHref = callHref(order);
          return (
            <Box key={order._id} sx={{ border: `2px solid ${berwazColors.ink}`, borderRadius: 0, background: "#FFFFFF", padding: "18px" }}>
              <Box
                sx={{
                  display: "flex",
                  gap: "12px",
                  paddingBottom: "14px",
                  borderBottom: "1px solid #F3EDE3",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "flex-start", sm: "center" },
                  justifyContent: "space-between",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: "#3E3731", letterSpacing: "0.04em" }}>#{order.order_number}</Typography>
                  <Typography sx={{ fontSize: 15, fontWeight: 600, color: berwazColors.ink }}>{order.shipping?.name || order.user?.name || "—"}</Typography>
                  <Typography sx={{ fontSize: 12, fontWeight: 400, color: berwazColors.mutedAlt }}>
                    {order.shipping?.city || ""}
                    {order.shipping?.city ? " · " : ""}
                    {new Date(order.createdAt).toLocaleDateString()}
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <Box sx={{ height: 28, padding: "0 12px", border: "2px solid #17130F", background: st.bg, color: st.fg, fontSize: 12, fontWeight: 700, letterSpacing: "0.04em", textTransform: "uppercase", display: "flex", alignItems: "center", whiteSpace: "nowrap" }}>
                    {a.status[LABEL_KEY[order.order_status]] || order.order_status}
                  </Box>
                  <Typography sx={{ fontSize: 17, color: berwazColors.ink, fontWeight: 700, whiteSpace: "nowrap" }}>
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
                          width: 54,
                          height: 68,
                          flex: "0 0 auto",
                          borderRadius: 0,
                          overflow: "hidden",
                          background: image ? undefined : "repeating-linear-gradient(135deg, #F3EDE3 0 8px, #F3EDE3 8px 16px)",
                        }}
                      >
                        {image && <img src={image} alt={item?.product?.name || ""} style={{ width: "100%", height: "100%", objectFit: "cover" }} />}
                      </Box>
                      <Box sx={{ flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", gap: "5px" }}>
                        <Typography sx={{ fontFamily: "var(--font-instrument), serif", fontSize: 21, lineHeight: 1.1, color: berwazColors.ink }}>{item?.product?.name}</Typography>
                        <Typography sx={{ fontSize: 12, fontWeight: 400, color: berwazColors.muted }}>
                          {size ? `${a.size} ${size} · ` : ""}
                          {a.qty} {item.quantity}
                        </Typography>
                      </Box>
                      <Typography sx={{ fontSize: 13, color: "#3E3731", whiteSpace: "nowrap" }}>{formatMoney(item.total)}</Typography>
                    </Box>
                  );
                })}
              </Box>

              {instapay && (
                <Box sx={{ marginTop: "14px", padding: "12px", background: toReview ? "#FFF4CC" : "#F7F2EA", border: `2px solid ${toReview ? "#F2C230" : berwazColors.border}`, display: "flex", gap: "14px", alignItems: "center" }}>
                  {order.payment_proof_url && (
                    <a href={order.payment_proof_url} target="_blank" rel="noopener noreferrer" title={a.pay.screenshot} style={{ flex: "0 0 auto" }}>
                      <img src={order.payment_proof_url} alt={a.pay.screenshot} style={{ width: 64, height: 96, objectFit: "cover", display: "block", border: `1px solid ${berwazColors.border}` }} />
                    </a>
                  )}
                  <Box sx={{ display: "flex", flexDirection: "column", gap: "4px", minWidth: 0 }}>
                    <Typography sx={{ fontSize: 13, fontWeight: 700, color: berwazColors.ink }}>
                      {order.payment_status === "paid" ? a.pay.paid : order.payment_status === "failed" ? a.pay.failed : a.pay.check}
                    </Typography>
                    <Typography sx={{ fontSize: 12, color: berwazColors.muted }}>
                      {formatMoney(order.total_amount)}
                      {order.payment_proof_url ? (
                        <>
                          {" · "}
                          <a href={order.payment_proof_url} target="_blank" rel="noopener noreferrer" style={{ color: berwazColors.ink }}>{a.pay.screenshot}</a>
                        </>
                      ) : (
                        ` · ${a.pay.noScreenshot}`
                      )}
                    </Typography>
                  </Box>
                </Box>
              )}

              <Box
                sx={{
                  paddingTop: "16px",
                  marginTop: "14px",
                  borderTop: "1px solid #F3EDE3",
                  display: "flex",
                  gap: "14px",
                  flexDirection: { xs: "column", sm: "row" },
                  alignItems: { xs: "stretch", sm: "center" },
                  justifyContent: "space-between",
                }}
              >
                <Typography sx={{ fontSize: 12, fontWeight: 400, color: berwazColors.mutedAlt, lineHeight: 1.5 }}>
                  {instapay && order.order_status === "pending" ? a.pay.tag : a.notes[order.order_status]}
                  {instapay && order.order_status !== "pending" ? ` · ${a.pay.tag}` : ""}
                </Typography>
                <Box sx={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                  {toReview && (
                    <>
                      <Box
                        component="button"
                        disabled={busyId === order._id}
                        onClick={() => review(order, "approve")}
                        sx={{ flex: { xs: "1 1 0", sm: "0 0 auto" }, height: 42, padding: "0 20px", borderRadius: 0, border: "none", background: berwazColors.accent, color: berwazColors.paper, fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit", opacity: busyId === order._id ? 0.6 : 1, "&:hover": { background: berwazColors.accentHover } }}
                      >
                        {a.pay.approve}
                      </Box>
                      <Box
                        component="button"
                        disabled={busyId === order._id}
                        onClick={() => review(order, "reject")}
                        sx={{ flex: { xs: "1 1 0", sm: "0 0 auto" }, height: 42, padding: "0 20px", borderRadius: 0, border: `2px solid ${berwazColors.magenta}`, background: "transparent", color: berwazColors.magenta, fontWeight: 700, fontSize: 12.5, whiteSpace: "nowrap", cursor: "pointer", fontFamily: "inherit", opacity: busyId === order._id ? 0.6 : 1 }}
                      >
                        {a.pay.reject}
                      </Box>
                    </>
                  )}
                  {next && (
                    <Box
                      component="button"
                      disabled={busyId === order._id}
                      onClick={() => advance(order)}
                      sx={{
                        flex: { xs: "1 1 0", sm: "0 0 auto" },
                        height: 42,
                        padding: "0 20px",
                        borderRadius: 0,
                        border: "none",
                        background: berwazColors.accent,
                        color: berwazColors.paper,
                        fontWeight: 700,
                        fontSize: 12.5,
                        whiteSpace: "nowrap",
                        cursor: "pointer",
                        fontFamily: "inherit",
                        opacity: busyId === order._id ? 0.6 : 1,
                        "&:hover": { background: berwazColors.accentHover },
                      }}
                    >
                      {a.advance[order.order_status]}
                    </Box>
                  )}
                  <Box
                    component={phoneHref ? "a" : "button"}
                    href={phoneHref || undefined}
                    onClick={!phoneHref ? () => toast.error(a.empty.customers) : undefined}
                    sx={{
                      flex: { xs: "1 1 0", sm: "0 0 auto" },
                      height: 42,
                      padding: "0 20px",
                      borderRadius: 0,
                      border: `2px solid ${berwazColors.borderAlt}`,
                      background: "transparent",
                      color: berwazColors.ink,
                      fontSize: 12.5,
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                      fontFamily: "inherit",
                      textDecoration: "none",
                      textAlign: "center",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      "&:hover": { borderColor: berwazColors.borderStrong },
                    }}
                  >
                    {a.call}
                  </Box>
                </Box>
              </Box>
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
