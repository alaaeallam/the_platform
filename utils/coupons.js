import Coupon from "@/models/Coupon";
import { formatMoney } from "@/components/storefront/money";

// Coupon rules shared by the checkout preview (/api/coupons/validate) and
// order creation (utils/createOrder.js), so the discount the customer sees
// is exactly the one the server charges.
//
// Limits: usage_limit / per_user_limit of 0 mean "unlimited". The per-user
// limit can only be enforced for signed-in customers (guests have no id).

export function normalizeCode(code) {
  return typeof code === "string" ? code.trim().toUpperCase().slice(0, 64) : "";
}

export function discountFor(coupon, subtotal) {
  const value = Number(coupon.discount_value) || 0;
  let discount =
    coupon.discount_type === "percentage" ? (subtotal * value) / 100 : value;
  const cap = Number(coupon.max_discount) || 0;
  if (cap > 0) discount = Math.min(discount, cap);
  discount = Math.min(discount, subtotal);
  return Math.max(0, Math.round(discount));
}

/**
 * Looks up and validates a coupon against an order subtotal.
 * Returns { coupon, discount }; throws an Error with a customer-facing
 * message when the code can't be used.
 */
export async function evaluateCoupon({ code, subtotal, userId }) {
  const clean = normalizeCode(code);
  if (!clean) throw new Error("Please enter a coupon code");

  const coupon = await Coupon.findOne({ code: clean });
  if (!coupon || !coupon.is_active) throw new Error("This coupon code isn't valid");

  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    throw new Error("This coupon has expired");
  }

  const limit = Number(coupon.usage_limit) || 0;
  if (limit > 0 && (coupon.used_count || 0) >= limit) {
    throw new Error("This coupon has reached its usage limit");
  }

  const perUser = Number(coupon.per_user_limit) || 0;
  if (perUser > 0 && userId) {
    const mine = (coupon.used_by || []).find((u) => String(u.user_id) === String(userId));
    if (mine && (mine.count || 0) >= perUser) {
      throw new Error("You've already used this coupon");
    }
  }

  const minimum = Number(coupon.minimum_order_amount) || 0;
  if (minimum > 0 && subtotal < minimum) {
    throw new Error(`This coupon needs an order of at least ${formatMoney(minimum)}`);
  }

  const discount = discountFor(coupon, subtotal);
  if (discount <= 0) throw new Error("This coupon doesn't apply to your order");

  return { coupon, discount };
}

/**
 * Atomically counts one use of the coupon. Returns false if the global
 * usage limit was hit by a concurrent order in the meantime.
 */
export async function redeemCoupon(coupon, userId) {
  const limit = Number(coupon.usage_limit) || 0;
  const filter = { _id: coupon._id };
  if (limit > 0) filter.used_count = { $lt: limit };

  const updated = await Coupon.findOneAndUpdate(filter, { $inc: { used_count: 1 } }, { new: true });
  if (!updated) return false;

  if (userId) {
    const bumped = await Coupon.updateOne(
      { _id: coupon._id, "used_by.user_id": userId },
      { $inc: { "used_by.$.count": 1 } }
    );
    if (!bumped.matchedCount) {
      await Coupon.updateOne(
        { _id: coupon._id },
        { $push: { used_by: { user_id: userId, count: 1 } } }
      );
    }
  }
  return true;
}

/** Undo redeemCoupon (used if the order itself fails to save). */
export async function releaseCoupon(coupon, userId) {
  await Coupon.updateOne({ _id: coupon._id, used_count: { $gt: 0 } }, { $inc: { used_count: -1 } });
  if (userId) {
    await Coupon.updateOne(
      { _id: coupon._id, "used_by.user_id": userId },
      { $inc: { "used_by.$.count": -1 } }
    );
  }
}
