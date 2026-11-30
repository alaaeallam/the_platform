import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";

/** The signed-in session, or null. */
export async function getSession() {
  return getServerSession(authOptions).catch(() => null);
}

/**
 * Admin check for /api/admin/* handlers. proxy.js already blocks
 * non-admins; this is a second, in-route check (defence in depth).
 * Returns a 401/403 response to send, or null when the caller is an admin.
 */
export async function denyUnlessAdmin() {
  const session = await getSession();
  if (!session?.user?._id) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }
  if (session.user.user_type !== "admin") {
    return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
  }
  return null;
}

/**
 * For routes keyed by a user id: allow the user themself or an admin.
 * Returns { session } on success or { response } to send.
 */
export async function requireSelfOrAdmin(userId) {
  const session = await getSession();
  if (!session?.user?._id) {
    return { response: NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 }) };
  }
  const isSelf = String(session.user._id) === String(userId);
  if (!isSelf && session.user.user_type !== "admin") {
    return { response: NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 }) };
  }
  return { session };
}
