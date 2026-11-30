// Fallback flat COD delivery fee (EGP) — used only while the live value
// from Settings (via /api/settings, or directly in server code) hasn't
// loaded yet, or if that fetch fails. The real, admin-configurable value
// lives in models/Settings.js.
export const DELIVERY_FEE = 70;

// items: array of objects with numeric `price` and `qty` fields.
// deliveryFee/freeDeliveryThreshold: the live Settings values — pass them
// in explicitly (server routes read Settings directly; client components
// use the useSiteSettings hook) rather than importing a constant, so this
// stays a plain synchronous function callable from both client and server.
export function computeTotals(items, deliveryFee = DELIVERY_FEE, freeDeliveryThreshold = 0) {
  const subtotal = (items || []).reduce(
    (sum, i) => sum + (Number(i.price) || 0) * (Number(i.qty) || 0),
    0
  );
  const hasItems = items && items.length > 0;
  const qualifiesForFreeDelivery =
    freeDeliveryThreshold > 0 && subtotal >= freeDeliveryThreshold;
  const delivery = hasItems && !qualifiesForFreeDelivery ? deliveryFee : 0;
  const total = subtotal + delivery;
  return { subtotal, delivery, total };
}
