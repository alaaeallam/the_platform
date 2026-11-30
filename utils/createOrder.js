import Order from "@/models/Order";
import Product from "@/models/Product";
import ProductVariant from "@/models/ProductVariant";
import Settings from "@/models/Settings";
import { computeTotals } from "@/utils/cartTotals";

// Shared by guest COD checkout and admin-created (WhatsApp/phone) orders —
// both must re-validate prices/stock server-side and price delivery from
// the same Settings zone list, so the logic lives in one place.
//
// Throws an Error with a user-facing message on any validation failure
// (empty cart, missing shipping fields, unknown product, out of stock).
export async function createOrderFromItems({ items, shipping, userId }) {
  if (!items?.length) {
    throw new Error("Cart is empty");
  }
  if (!shipping?.name || !shipping?.phone || !shipping?.city || !shipping?.address) {
    throw new Error("Name, phone, city and address are required");
  }

  // Re-validate every item against the DB — never trust client-sent prices.
  const orderItems = [];
  const priced = [];

  for (const line of items) {
    const qty = Number(line.qty) || 1;
    let unitPrice = null;
    let special = 0;

    if (line.variantId) {
      const variant = await ProductVariant.findById(line.variantId);
      if (!variant) {
        throw new Error(`Product variant not found (${line.variantId})`);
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

  const { subtotal, delivery, total } = computeTotals(
    priced,
    deliveryFee,
    settings.free_delivery_threshold
  );

  const orderNumber = "ORD-" + Date.now();

  const order = await Order.create({
    user: userId || undefined,
    items: orderItems,
    subtotal,
    discount: 0,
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
