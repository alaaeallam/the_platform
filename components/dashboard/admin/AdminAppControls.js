"use client";

import { useCallback, useEffect, useState } from "react";
import { Box } from "@mui/material";
import toast from "react-hot-toast";
import { berwazColors as c } from "@/components/storefront/theme";

const SW_URL = "/admin-sw.js";
const SW_SCOPE = "/dashboard/admin";
const VAPID_PUBLIC_KEY = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;

function urlBase64ToUint8Array(base64) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from([...raw].map((ch) => ch.charCodeAt(0)));
}

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}
function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

const btn = (filled) => ({
  width: "100%",
  minHeight: 40,
  px: "12px",
  border: `2px solid ${filled ? c.yellow : c.bg}`,
  background: filled ? c.yellow : "transparent",
  color: filled ? c.ink : c.bg,
  fontWeight: 700,
  fontSize: 14,
  fontFamily: "inherit",
  cursor: "pointer",
  "&:hover": { background: filled ? c.bg : "rgba(251,248,242,.1)", borderColor: filled ? c.bg : c.bg },
  "&:disabled": { opacity: 0.6, cursor: "default" },
});

/**
 * Sidebar block: "Install app" (PWA) + new-order push notifications.
 * status: loading | unsupported | ios-install | denied | off | on
 */
export default function AdminAppControls() {
  const [status, setStatus] = useState("loading");
  const [busy, setBusy] = useState(false);
  const [installEvent, setInstallEvent] = useState(null);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", () => setInstallEvent(null));
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  const refresh = useCallback(async () => {
    const supported = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
    if (!supported) {
      setStatus(isIos() && !isStandalone() ? "ios-install" : "unsupported");
      return;
    }
    if (!VAPID_PUBLIC_KEY) {
      setStatus("unsupported");
      return;
    }
    try {
      const reg = await navigator.serviceWorker.register(SW_URL, { scope: SW_SCOPE });
      if (Notification.permission === "denied") {
        setStatus("denied");
        return;
      }
      const sub = await reg.pushManager.getSubscription();
      setStatus(sub && Notification.permission === "granted" ? "on" : "off");
    } catch (err) {
      console.error("service worker registration failed", err);
      setStatus("unsupported");
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const turnOn = async () => {
    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        setStatus(permission === "denied" ? "denied" : "off");
        return;
      }
      const reg = await navigator.serviceWorker.ready;
      const sub =
        (await reg.pushManager.getSubscription()) ||
        (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID_PUBLIC_KEY) }));
      const res = await fetch("/api/admin/push", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subscription: sub.toJSON() }),
      });
      if (!res.ok) throw new Error("save failed");
      setStatus("on");
      toast.success("Order alerts are on for this device");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't turn on notifications");
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async () => {
    setBusy(true);
    try {
      const reg = await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.getSubscription();
      if (sub) {
        await fetch("/api/admin/push", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: sub.endpoint }),
        });
        await sub.unsubscribe();
      }
      setStatus("off");
      toast.success("Order alerts are off for this device");
    } finally {
      setBusy(false);
    }
  };

  const sendTest = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/push/test", { method: "POST" });
      const data = await res.json();
      if (!data.sent) toast.error("No notification was delivered — try turning alerts off and on again");
    } finally {
      setBusy(false);
    }
  };

  const install = async () => {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice.catch(() => null);
    setInstallEvent(null);
  };

  const note = (text) => <Box sx={{ fontSize: 13, lineHeight: 1.5, color: c.onDark }}>{text}</Box>;

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {installEvent && (
        <Box component="button" onClick={install} sx={btn(false)}>
          Install Berwaz Admin app
        </Box>
      )}

      {status === "off" && (
        <Box component="button" onClick={turnOn} disabled={busy} sx={btn(true)}>
          🔔 Turn on order alerts
        </Box>
      )}

      {status === "on" && (
        <>
          <Box sx={{ display: "flex", alignItems: "center", gap: "8px", fontSize: 14, fontWeight: 700, color: c.sage }}>
            <Box component="span" sx={{ width: 10, height: 10, borderRadius: "50%", background: c.sage }} />
            Order alerts on
          </Box>
          <Box sx={{ display: "flex", gap: "8px" }}>
            <Box component="button" onClick={sendTest} disabled={busy} sx={{ ...btn(false), minHeight: 34, fontSize: 13 }}>
              Send test
            </Box>
            <Box component="button" onClick={turnOff} disabled={busy} sx={{ ...btn(false), minHeight: 34, fontSize: 13 }}>
              Turn off
            </Box>
          </Box>
        </>
      )}

      {status === "denied" && note("Notifications are blocked for this site. Allow them in your browser's site settings, then reload.")}
      {status === "ios-install" &&
        note("On iPhone: tap Share → Add to Home Screen, then open Berwaz Admin from your home screen to turn on order alerts.")}
      {status === "unsupported" && note("This browser can't show order alerts.")}
    </Box>
  );
}
