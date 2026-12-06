import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";

import dbConnect from "@/utils/dbConnect";

import Order from "@/models/Order";
import { withProofUrls } from "@/utils/paymentProof";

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

    // InstaPay orders can't be confirmed/shipped until the transfer is approved
    if (["processing", "shipped", "delivered"].includes(order_status)) {
      const existing = await Order.findById(orderId).select("payment_method payment_status").lean();
      if (existing?.payment_method === "instapay" && existing.payment_status !== "paid") {
        return NextResponse.json(
          { success: false, message: "Approve the InstaPay payment first." },
          { status: 409 }
        );
      }
    }

    // 🔥 UPDATE
    const order =
      await Order.findByIdAndUpdate(
        orderId,

        {
          order_status,
        },

        {
          new: true,
        }
      );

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