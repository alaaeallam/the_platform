import { NextResponse } from "next/server";
import dbConnect from "@/utils/dbConnect";
import Order from "@/models/Order";
import "@/models/Product";
import "@/models/Media";
import { toInternational } from "@/utils/phone";

// Public order tracking: order number + the phone used at checkout.
// Returns status and items only — never the delivery address or phone.
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const orderNumber = typeof body.orderNumber === "string" ? body.orderNumber.trim().toUpperCase().replace(/^#/, "") : "";
    const phone = toInternational(typeof body.phone === "string" ? body.phone : "");

    if (!/^[A-Z]{3}-[A-Z0-9]{6,20}$/.test(orderNumber) || phone.length < 8) {
      return NextResponse.json({ success: false, message: "Enter your order number and phone number." }, { status: 400 });
    }

    await dbConnect();
    const order = await Order.findOne({ order_number: orderNumber })
      .populate({ path: "items.product", select: "name slug media", populate: { path: "media", select: "url type" } })
      .lean();

    // same message whether the order or the phone is wrong (no enumeration)
    if (!order || toInternational(order.shipping?.phone) !== phone) {
      return NextResponse.json(
        { success: false, message: "We couldn't find an order with that number and phone. Check both and try again." },
        { status: 404 },
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        order_number: order.order_number,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
        order_status: order.order_status,
        payment_method: order.payment_method,
        payment_status: order.payment_status,
        city: order.shipping?.city || "",
        subtotal: order.subtotal,
        shipping_charge: order.shipping_charge,
        discount: order.discount,
        total_amount: order.total_amount,
        items: (order.items || []).map((it) => ({
          name: it.product?.name || "Item",
          slug: it.product?.slug || "",
          image: it.product?.media?.find((m) => m.type === "image")?.url || null,
          quantity: it.quantity,
          total: it.total,
        })),
      },
    });
  } catch (error) {
    console.error("TRACK ORDER ERROR:", error?.message);
    return NextResponse.json({ success: false, message: "Something went wrong. Please try again." }, { status: 500 });
  }
}
