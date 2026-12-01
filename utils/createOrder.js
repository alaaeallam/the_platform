import Order from "@/models/Order";
import Product from "@/models/Product";
import ProductVariant from "@/models/ProductVariant";
import Settings from "@/models/Settings";
import { computeTotals } from "@/utils/cartTotals";
import { evaluateCoupon, redeemCoupon, releaseCoupon } from "@/utils/coupons";

// Shared by guest COD checkout and admin-created (WhatsApp/phone) orders —
// both must re-validate prices/stock server-side and price delivery from
// the same Settings zone list, so the logic lives in one place.
//
// Throws an Error with a user-facing message on any validation failure
// (empty cart, missing shipping fields, unknown product, out of stock).
const MAX_QTY = 50;
const MAX_LINES = 50;
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/**
 * @param {object}  opts
 * @param {boolean} [opts.requireActive=true] only published products can be
 *   ordered (store checkout). Admin-created orders pass false.
 */
export async function createOrderFromItems({ items, shipping: rawShipping, userId, requireActive = true, couponCode }) {
  if (!Array.isArray(items) || !items.length) {
    throw new Error("Cart is empty");
  }
  if (items.length > MAX_LINES) {
    throw new Error("Too many items in one order");
  }
  const shipping = {
    name: clean(rawShipping?.name, 120),
    phone: clean(rawShipping?.phone, 32),
    city: clean(rawShipping?.city, 120),
    address: clean(rawShipping?.address, 500),
  };
  if (!shipping.name || !shipping.phone || !shipping.city || !shipping.address) {
    throw new Error("Name, phone, city and address are required");
  }
  if (!/^[+\d][\d\s()-]{6,}$/.test(shipping.phone)) {
    throw new Error("Please enter a valid phone number");
  }

  // Re-validate every item against the DB — never trust client-sent prices.
  const orderItems = [];
  const priced = [];

  for (const line of items) {
    // ids must be plain ObjectId strings (blocks {"$ne": …} style payloads)
    const isId = (v) => typeof v === "string" && /^[a-f0-9]{24}$/i.test(v);
    if (!isId(line.productId) || (line.variantId != null && line.variantId !== "" && !isId(line.variantId))) {
      throw new Error("Invalid item in cart");
    }
    const qty = Number(line.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QTY) {
      throw new Error(`Invalid quantity for ${line.name || "an item"}`);
    }
    let unitPrice = null;
    let special = 0;

    if (line.variantId) {
      const variant = await ProductVariant.findById(line.variantId);
      if (!variant || String(variant.product) !== String(line.productId)) {
        throw new Error(`Product variant not found (${line.variantId})`);
      }
      if (requireActive) {
        const parent = await Product.findById(variant.product).select("status");
        if (!parent || parent.status !== "active" || variant.status === "inactive") {
          throw new Error(`${line.name || "An item"} is no longer available`);
        }
      }
      if ((variant.stock ?? 0) < qty) {
        throw new Error(`Not enough stock for ${line.name || "an item"}`);
      }
      unitPrice = variant.price;
      special = variant.special_price || 0;
    } else {
      const product = await Product.findById(line.productId);
      if (!product) {
        throw new Error(`Product not found (${line.productId})`);
      }
      if (requireActive && product.status !== "active") {
        throw new Error(`${product.name || "An item"} is no longer available`);
      }
      if (product.manage_stock && typeof product.qty === "number" && product.qty < qty) {
        throw new Error(`Not enough stock for ${product.name || "an item"}`);
      }
      unitPrice = product.price;
      special = product.special_price || 0;
    }

    const finalPrice = special > 0 ? special : unitPrice;
    const lineTotal = finalPrice * qty;

    orderItems.push({
      product: line.productId,
      variant: line.variantId || undefined,
      quantity: qty,
      price: unitPrice,
      special_price: special,
      total: lineTotal,
    });
    priced.push({ price: finalPrice, qty });
  }

  const settings = await Settings.get();

  // Look up the delivery fee for the submitted area server-side; fall back
  // to the flat rate if it doesn't match any configured zone.
  const matchedZone = (settings.delivery_zones || []).find(
    (z) => z.name_en === shipping.city || z.name_ar === shipping.city
  );
  const deliveryFee = matchedZone ? matchedZone.fee : settings.delivery_fee;

  const { subtotal, delivery, total: totalBeforeDiscount } = computeTotals(
    priced,
    deliveryFee,
    settings.free_delivery_threshold
  );

  // Coupon: validated against the server-computed subtotal, then its use is
  // counted atomically so two orders can't both take the last redemption.
  let coupon = null;
  let discount = 0;
  if (typeof couponCode === "string" && couponCode.trim()) {
    ({ coupon, discount } = await evaluateCoupon({ code: couponCode, subtotal, userId }));
    const ok = await redeemCoupon(coupon, userId);
    if (!ok) throw new Error("This coupon has reached its usage limit");
  }
  const total = Math.max(0, totalBeforeDiscount - discount);

  const orderNumber = "ORD-" + Date.now();

  let order;
  try {
    order = await Order.create({
    user: userId || undefined,
    items: orderItems,
    subtotal,
    discount,
    coupon: coupon ? { code: coupon.code, discount_amount: discount } : undefined,
    tax: 0,
    shipping_charge: delivery,
    total_amount: total,
    shipping: {
      name: shipping.name,
      phone: shipping.phone,
      city: shipping.city,
      address: shipping.address,
    },
    payment_method: "cod",
    payment_status: "pending",
    order_status: "pending",
    order_number: orderNumber,
    });
  } catch (err) {
    if (coupon) await releaseCoupon(coupon, userId).catch(() => {});
    throw err;
  }

  // Update stock (only for line items that reference a real variant).
  for (const item of orderItems) {
    if (item.variant) {
      await ProductVariant.findByIdAndUpdate(item.variant, {
        $inc: { stock: -item.quantity },
      });
    }
  }

  return { order, orderNumber, total };
}
