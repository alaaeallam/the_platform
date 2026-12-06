import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";

import dbConnect from "@/utils/dbConnect";

import Order from "@/models/Order";
import { withProofUrls } from "@/utils/paymentProof";
import { createOrderFromItems } from "@/utils/createOrder";

import "@/models/Product";

import "@/models/ProductVariant";

import "@/models/Media";

import "@/models/User";

async function requireAdmin() {
  const session = await getServerSession(authOptions).catch(() => null);
  return session?.user?.user_type === "admin" ? session : null;
}

export async function GET() {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const orders = await Order.find({})
      .populate("user")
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
      .sort({
        createdAt: -1,
      })
      .lean();
    withProofUrls(orders);

    return NextResponse.json({
      success: true,

      orders,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        success: false,
      },

      { status: 500 },
    );
  }
}

// Admin-created orders — for customers who order over WhatsApp/phone
// instead of checking out on the site themselves. Same price/stock
// re-validation and delivery-zone pricing as guest checkout.
export async function POST(req) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    await dbConnect();

    const body = await req.json();
    const items = Array.isArray(body?.items) ? body.items : [];
    const shipping = body?.shipping || {};

    const { order, orderNumber, total } = await createOrderFromItems({ items, shipping, requireActive: false });

    return NextResponse.json({ success: true, orderId: order._id, orderNumber, total }, { status: 201 });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { success: false, error: error.message || "Could not create order" },
      { status: 400 }
    );
  }
}
