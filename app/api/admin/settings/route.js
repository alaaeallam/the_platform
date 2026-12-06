import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/utils/authOptions";
import dbConnect from "@/utils/dbConnect";
import Settings from "@/models/Settings";

async function requireAdmin() {
  const session = await getServerSession(authOptions).catch(() => null);
  return session?.user?.user_type === "admin" ? session : null;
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
    const settings = await Settings.get();

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function PUT(req) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    const session = await requireAdmin();
    if (!session) {
      return NextResponse.json({ success: false }, { status: 401 });
    }

    await dbConnect();
    const body = await req.json();

    const allowed = [
      "store_name",
      "delivery_fee",
      "free_delivery_threshold",
      "whatsapp_number",
      "instapay_handle",
      "instapay_qr",
      "instapay_link",
      "cod_enabled",
      "exchange_window_days",
      "hero_image",
      "hero_eyebrow_en",
      "hero_eyebrow_ar",
      "hero_title_en",
      "hero_title_ar",
      "hero_button_en",
      "hero_button_ar",
      "delivery_zones",
    ];
    const update = {};
    for (const key of allowed) {
      if (key in body) update[key] = body[key];
    }

    if ("instapay_handle" in update) update.instapay_handle = String(update.instapay_handle || "").trim().slice(0, 80);
    if ("instapay_qr" in update) {
      const qr = String(update.instapay_qr || "").trim();
      update.instapay_qr = /^(https:\/\/|\/)[^\s"'<>]*$/.test(qr) ? qr : "";
    }
    if ("instapay_link" in update) {
      // only InstaPay's own links — this becomes a button on the storefront
      const link = String(update.instapay_link || "").trim();
      update.instapay_link = /^https:\/\/ipn\.eg\/[^\s"'<>]*$/.test(link) ? link.slice(0, 500) : "";
    }

    if (Array.isArray(update.delivery_zones)) {
      update.delivery_zones = update.delivery_zones
        .map((z) => ({
          name_en: String(z?.name_en || "").trim(),
          name_ar: String(z?.name_ar || "").trim(),
          fee: Number(z?.fee) || 0,
        }))
        .filter((z) => z.name_en);
    }

    const settings = await Settings.findOneAndUpdate({}, update, {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    });

    return NextResponse.json({ success: true, settings });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
