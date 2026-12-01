import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import dbConnect from "@/utils/dbConnect";
import { evaluateCoupon } from "@/utils/coupons";

// Checkout preview: tells the customer whether a code works and how much it
// takes off. This is only a preview — the discount is re-checked and
// recalculated from DB prices when the order is placed (utils/createOrder.js).
export async function POST(req) {
  try {
    await dbConnect();
    const body = await req.json().catch(() => ({}));
    const subtotal = Math.max(0, Number(body?.subtotal) || 0);
    const session = await getServerSession(authOptions).catch(() => null);

    const { coupon, discount } = await evaluateCoupon({
      code: body?.code,
      subtotal,
      userId: session?.user?._id,
    });

    return NextResponse.json({
      code: coupon.code,
      discount,
      discount_type: coupon.discount_type,
      discount_value: coupon.discount_value,
      description: coupon.description || "",
    });
  } catch (error) {
    return NextResponse.json(
      { error: error.message || "This coupon code isn't valid" },
      { status: 400 }
    );
  }
}
