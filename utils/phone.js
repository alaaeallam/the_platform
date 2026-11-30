// Phone helpers. Numbers are stored however the customer typed them
// ("01555225553", "+20 155 522 5553", "00201555225553"…). WhatsApp links
// need the international form without "+" or leading zeros: 201555225553.

const DEFAULT_COUNTRY_CODE = "20"; // Egypt

/** International digits for a phone number, or "" if there are no digits. */
export function toInternational(phone, countryCode = DEFAULT_COUNTRY_CODE) {
  let d = String(phone || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.startsWith("00")) d = d.slice(2); // 0020… → 20…
  else if (d.startsWith("0")) d = countryCode + d.slice(1); // 01… → 201…
  return d;
}

/** wa.me link for a phone number (optionally with a prefilled message), or null. */
export function whatsappHref(phone, message) {
  const n = toInternational(phone);
  if (!n) return null;
  return `https://wa.me/${n}${message ? `?text=${encodeURIComponent(message)}` : ""}`;
}
