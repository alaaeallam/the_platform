import { denyUnlessAdmin } from "@/utils/apiAuth";
import { toInternational } from "@/utils/phone";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import dbConnect from "@/utils/dbConnect";
import User from "@/models/User";
import Order from "@/models/Order";

async function requireAdmin() {
  const session = await getServerSession(authOptions).catch(() => null);
  return session?.user?.user_type === "admin" ? session : null;
}

// Most guest COD checkouts never create a User account, so the customer list
// has to be built from Order.shipping, not from the User collection — a
// User-first list would stay empty for a guest-checkout-first store. Orders
// are grouped by phone (digits-only, so "010 123..." and "01012345..." merge)
// since that's the one field every order reliably carries, unlike email.
function normalizePhone(phone) {
  // "01555225553" and "+201555225553" are the same customer
  return toInternational(phone);
}

export async function GET() {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    await dbConnect();

    const orders = await Order.find({ "shipping.phone": { $exists: true, $ne: "" } })
      .select("user shipping total_amount createdAt")
      .sort({ createdAt: -1 })
      .lean();

    const byPhone = new Map();
    for (const order of orders) {
      const key = normalizePhone(order.shipping?.phone);
      if (!key) continue;

      const existing = byPhone.get(key);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpend += order.total_amount || 0;
        existing.firstOrderAt = order.createdAt; // orders are newest-first, so the last one seen is the earliest
        if (!existing.userId && order.user) existing.userId = String(order.user);
      } else {
        byPhone.set(key, {
          name: order.shipping?.name || "",
          phone: order.shipping?.phone || "",
          userId: order.user ? String(order.user) : null,
          orderCount: 1,
          totalSpend: order.total_amount || 0,
          lastOrderAt: order.createdAt,
          firstOrderAt: order.createdAt,
        });
      }
    }

    const userIds = [...byPhone.values()].map((c) => c.userId).filter(Boolean);
    const users = userIds.length
      ? await User.find({ _id: { $in: userIds } }).select("email").lean()
      : [];
    const emailByUserId = new Map(users.map((u) => [String(u._id), u.email]));

    const customers = [...byPhone.values()]
      .map((c) => ({
        _id: c.userId || `guest-${normalizePhone(c.phone)}`,
        name: c.name,
        email: c.userId ? emailByUserId.get(c.userId) : undefined,
        phone: c.phone,
        createdAt: c.firstOrderAt,
        orderCount: c.orderCount,
        totalSpend: c.totalSpend,
      }))
      // Best customers first — this is a "who matters most" admin view, not a signup log.
      .sort((a, b) => b.totalSpend - a.totalSpend);

    return NextResponse.json({ success: true, customers });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
