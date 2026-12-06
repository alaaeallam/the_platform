import { NextResponse, after } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import dbConnect from "@/utils/dbConnect";
import { createOrderFromItems } from "@/utils/createOrder";
import { notifyAdmins } from "@/utils/push";
import { formatMoney } from "@/components/storefront/money";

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
      couponCode: typeof body?.couponCode === "string" ? body.couponCode : undefined,
      paymentMethod: body?.payment_method,
      paymentProof: body?.payment_proof,
    });

    // Alert admins (push notification) after the response is sent,
    // so the customer never waits on it.
    const customer = String(shipping?.name || "").trim() || "A customer";
    const city = String(shipping?.city || "").trim();
    after(() =>
      notifyAdmins({
        title: body?.payment_method === "instapay"
          ? `InstaPay order · ${formatMoney(total)} — check the payment`
          : `New order · ${formatMoney(total)}`,
        body: `${customer}${city ? ` · ${city}` : ""} — #${orderNumber}`,
        url: "/dashboard/admin/orders",
        tag: `order-${orderNumber}`,
      }),
    );

    return NextResponse.json({ orderNumber, total }, { status: 201 });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { error: error.message || "Could not place order" },
      { status: 400 }
    );
  }
}
