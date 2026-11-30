"use client";

import { useSiteSettings } from "./useSiteSettings";
import { whatsappHref } from "@/utils/phone";

/** Returns a wa.me link (optionally with a prefilled message) or null if no number is configured. */
export function useWhatsappHref(message) {
  const { whatsappNumber } = useSiteSettings();
  return whatsappHref(whatsappNumber, message);
}
