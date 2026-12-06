import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";

import dbConnect from "@/utils/dbConnect";

import Order from "@/models/Order";
import { withProofUrls } from "@/utils/paymentProof";
import { restockItems } from "@/utils/orderStock";

import "@/models/Product";

import "@/models/ProductVariant";

import "@/models/Media";

import "@/models/User";

import "@/models/Address"; // 🔥 IMPORTANT

export async function GET(
  req,
  { params }
) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { orderId } =
      await params;

    // 🔥 FETCH ORDER
    const order =
      await Order.findById(
        orderId
      )
        .populate("user")

        // 🔥 POPULATE ADDRESS
        .populate("address")

        .populate({
          path: "items.product",

          populate: {
            path: "media",
          },
        })

        .populate({
          path: "items.variant",

          populate: {
            path: "media",
          },
        })

        .lean();
    withProofUrls([order]);

    return NextResponse.json({
      success: true,

      order,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        success: false,
      },

      { status: 500 }
    );
  }
}

// 🔥 UPDATE ORDER STATUS

export async function PUT(
  req,
  { params }
) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { orderId } =
      await params;

    const body =
      await req.json();

    const {
      order_status,
    } = body;

    const STATUSES = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!STATUSES.includes(order_status)) {
      return NextResponse.json({ success: false, message: "Unknown order status" }, { status: 400 });
    }

    const current = await Order.findById(orderId).select("order_status payment_method payment_status items").lean();
    if (!current) {
      return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    }
    if (current.order_status === order_status) {
      return NextResponse.json({ success: true, order: current });
    }
    // Its items went back on sale when it was cancelled — reopening could
    // sell them twice. Create a new order instead.
    if (current.order_status === "cancelled") {
      return NextResponse.json(
        { success: false, message: "A cancelled order can't be reopened — create a new order instead." },
        { status: 409 }
      );
    }
    // InstaPay orders can't be confirmed/shipped until the transfer is approved
    if (
      ["processing", "shipped", "delivered"].includes(order_status) &&
      current.payment_method === "instapay" &&
      current.payment_status !== "paid"
    ) {
      return NextResponse.json(
        { success: false, message: "Approve the InstaPay payment first." },
        { status: 409 }
      );
    }

    // Only applies if nobody changed the order meanwhile, so a cancel
    // can't restock twice.
    const order = await Order.findOneAndUpdate(
      { _id: orderId, order_status: current.order_status },
      { order_status },
      { returnDocument: "after" }
    );
    if (!order) {
      return NextResponse.json(
        { success: false, message: "This order just changed — reload the page" },
        { status: 409 }
      );
    }
    if (order_status === "cancelled") {
      await restockItems(current.items).catch((err) => console.error("restock after cancel failed", orderId, err));
    }

    return NextResponse.json({
      success: true,

      order,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        success: false,
      },

      { status: 500 }
    );
  }
}