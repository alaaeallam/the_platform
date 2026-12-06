"use client";

import { useEffect, useState } from "react";
import { DELIVERY_FEE } from "@/utils/cartTotals";

// Fetches the live, admin-configurable site settings (delivery fee, free
// delivery threshold, WhatsApp number) from the public /api/settings route.
// Falls back to safe defaults while loading or if the fetch fails, so
// nothing ever breaks or shows undefined — components render immediately
// with the fallback and re-render once the real values arrive.
export function useSiteSettings() {
  const [settings, setSettings] = useState({
    deliveryFee: DELIVERY_FEE,
    deliveryZones: [],
    freeDeliveryThreshold: 0,
    whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
    instapayHandle: "",
    instapayQr: "",
    instapayLink: "",
    heroImage: "",
    heroEyebrowEn: "",
    heroEyebrowAr: "",
    heroTitleEn: "",
    heroTitleAr: "",
    heroButtonEn: "",
    heroButtonAr: "",
    loading: true,
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (!cancelled && data?.success) {
          setSettings({
            deliveryFee: data.delivery_fee ?? DELIVERY_FEE,
            deliveryZones: Array.isArray(data.delivery_zones) ? data.delivery_zones : [],
            freeDeliveryThreshold: data.free_delivery_threshold ?? 0,
            instapayHandle: data.instapay_handle || "",
            instapayQr: data.instapay_qr || "",
            instapayLink: data.instapay_link || "",
            whatsappNumber:
              data.whatsapp_number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
            heroImage: data.hero_image || "",
            heroEyebrowEn: data.hero_eyebrow_en || "",
            heroEyebrowAr: data.hero_eyebrow_ar || "",
            heroTitleEn: data.hero_title_en || "",
            heroTitleAr: data.hero_title_ar || "",
            heroButtonEn: data.hero_button_en || "",
            heroButtonAr: data.hero_button_ar || "",
            loading: false,
          });
        }
      } catch (err) {
        console.error("Failed to load site settings", err);
        if (!cancelled) setSettings((s) => ({ ...s, loading: false }));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return settings;
}
