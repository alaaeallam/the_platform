"use client";

import { useSiteSettings } from "./useSiteSettings";

/** Returns a wa.me link (optionally with a prefilled message) or null if no number is configured. */
export function useWhatsappHref(message) {
  const { whatsappNumber } = useSiteSettings();
  if (!whatsappNumber) return null;
  const q = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${whatsappNumber}${q}`;
}
