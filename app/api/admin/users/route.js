import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import dbConnect from "@/utils/dbConnect";
import User from "@/models/User";

async function requireAdmin() {
  const session = await getServerSession(authOptions).catch(() => null);
  return session?.user?.user_type === "admin" ? session : null;
}

// GET — with ?email=, search registered accounts by email (for promoting a
// customer to admin). Without it, list current admins.
export async function GET(req) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    await dbConnect();

    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email")?.trim();

    const filter = email
      ? { email: { $regex: email, $options: "i" } }
      : { user_type: "admin" };

    const users = await User.find(filter)
      .select("name email user_type createdAt")
      .limit(10)
      .lean();

    return NextResponse.json({ success: true, users });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

// POST — promote an existing registered account to admin.
export async function POST(req) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    await dbConnect();
    const { userId } = await req.json();
    if (!userId) {
      return NextResponse.json({ success: false, error: "userId is required" }, { status: 400 });
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { user_type: "admin" },
      { new: true }
    ).select("name email user_type createdAt");

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
