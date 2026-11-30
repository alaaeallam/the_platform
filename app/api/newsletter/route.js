import { NextResponse } from "next/server";
import dbConnect from "@/utils/dbConnect";
import Subscriber from "@/models/Subscriber";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// "Join the studio list" signup from the storefront footer area.
export async function POST(req) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = String(body.email || "").trim().toLowerCase();
    const lang = body.lang === "ar" ? "ar" : "en";

    if (!EMAIL_RE.test(email) || email.length > 254) {
      return NextResponse.json(
        { success: false, message: "Invalid email" },
        { status: 400 },
      );
    }

    await dbConnect();
    await Subscriber.updateOne(
      { email },
      { $setOnInsert: { email, lang } },
      { upsert: true },
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Could not subscribe" },
      { status: 500 },
    );
  }
}
