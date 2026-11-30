import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import { notifyAdmins } from "@/utils/push";

// Sends a test notification to the signed-in admin's own devices.
export async function POST() {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  const session = await getServerSession(authOptions).catch(() => null);
  if (session?.user?.user_type !== "admin") {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  const result = await notifyAdmins(
    {
      title: "Berwaz · notifications are on",
      body: "You'll get an alert like this for every new order.",
      url: "/dashboard/admin/orders",
      tag: "berwaz-test",
    },
    { userIds: [session.user._id] },
  );
  return NextResponse.json({ success: true, ...result });
}
