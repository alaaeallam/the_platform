import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import dbConnect from "@/utils/dbConnect";
import { createOrderFromItems } from "@/utils/createOrder";

export async function POST(req) {
  try {
    await dbConnect();

    const body = await req.json();
    const items = Array.isArray(body?.items) ? body.items : [];
    const shipping = body?.shipping || {};

    // Session is optional — guest checkout must work with no session at all.
    const session = await getServerSession(authOptions).catch(() => null);

    const { orderNumber, total } = await createOrderFromItems({
      items,
      shipping,
      userId: session?.user?._id,
    });

    return NextResponse.json({ orderNumber, total }, { status: 201 });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { error: error.message || "Could not place order" },
      { status: 400 }
    );
  }
}
