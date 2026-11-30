import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import dbConnect from "@/utils/dbConnect";
import PushSubscription from "@/models/PushSubscription";

async function requireAdmin() {
  const session = await getServerSession(authOptions).catch(() => null);
  return session?.user?.user_type === "admin" ? session : null;
}

function validSubscription(sub) {
  return (
    typeof sub?.endpoint === "string" &&
    /^https:\/\//.test(sub.endpoint) &&
    sub.endpoint.length < 1000 &&
    typeof sub?.keys?.p256dh === "string" &&
    typeof sub?.keys?.auth === "string"
  );
}

// Turn order notifications on for this device.
export async function POST(req) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  const session = await requireAdmin();
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  const sub = body?.subscription;
  if (!validSubscription(sub)) {
    return NextResponse.json({ success: false, message: "Invalid subscription" }, { status: 400 });
  }

  await dbConnect();
  await PushSubscription.updateOne(
    { endpoint: sub.endpoint },
    {
      $set: {
        user: session.user._id,
        keys: { p256dh: sub.keys.p256dh, auth: sub.keys.auth },
        userAgent: String(req.headers.get("user-agent") || "").slice(0, 300),
      },
    },
    { upsert: true },
  );
  return NextResponse.json({ success: true });
}

// Turn them off for this device.
export async function DELETE(req) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  const session = await requireAdmin();
  if (!session) return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });

  const body = await req.json().catch(() => ({}));
  if (typeof body?.endpoint !== "string") {
    return NextResponse.json({ success: false, message: "Missing endpoint" }, { status: 400 });
  }
  await dbConnect();
  await PushSubscription.deleteOne({ endpoint: body.endpoint, user: session.user._id });
  return NextResponse.json({ success: true });
}
