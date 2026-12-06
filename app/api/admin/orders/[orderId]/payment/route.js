import { NextResponse } from "next/server";
import { denyUnlessAdmin } from "@/utils/apiAuth";
import dbConnect from "@/utils/dbConnect";
import Order from "@/models/Order";
import Product from "@/models/Product";
import ProductVariant from "@/models/ProductVariant";

// Puts a rejected order's items back on sale — mirrors how createOrder
// reserved them (variants always, products only when stock is managed).
async function restock(items) {
  for (const it of items || []) {
    const qty = Number(it.quantity) || 0;
    if (!qty) continue;
    if (it.variant) {
      await ProductVariant.updateOne({ _id: it.variant }, { $inc: { stock: qty } });
    } else if (it.product) {
      await Product.updateOne(
        { _id: it.product, manage_stock: true, qty: { $type: "number" } },
        { $inc: { qty }, $set: { in_stock: true } },
      );
    }
  }
}

// Admin review of an InstaPay transfer screenshot.
//   approve → payment "paid", a new order moves to "processing"
//   reject  → payment "failed", order cancelled, its items back in stock
// Both only act on a payment that is still pending, so a double click or two
// admins at once can't apply it twice.
export async function PUT(req, { params }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();
    const { orderId } = await params;
    const { decision } = await req.json().catch(() => ({}));
    if (!["approve", "reject"].includes(decision)) {
      return NextResponse.json({ success: false, message: "Unknown decision" }, { status: 400 });
    }

    const current = await Order.findById(orderId).select("payment_method payment_status order_status items");
    if (!current) return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    if (current.payment_method !== "instapay") {
      return NextResponse.json({ success: false, message: "This order isn't paid by InstaPay" }, { status: 400 });
    }

    const filter = { _id: orderId, payment_status: "pending", order_status: current.order_status };
    const now = new Date();
    const update =
      decision === "approve"
        ? { payment_status: "paid", payment_reviewed_at: now, ...(current.order_status === "pending" && { order_status: "processing" }) }
        : { payment_status: "failed", payment_reviewed_at: now, order_status: "cancelled" };

    const order = await Order.findOneAndUpdate(filter, update, { returnDocument: "after" });
    if (!order) {
      return NextResponse.json({ success: false, message: "This payment was already reviewed — reload the page" }, { status: 409 });
    }

    if (decision === "reject" && current.order_status !== "cancelled") {
      await restock(current.items).catch((err) => console.error("restock after rejected payment failed", orderId, err));
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("payment review failed", error);
    return NextResponse.json({ success: false, message: "Could not update the payment" }, { status: 500 });
  }
}
