import { NextResponse } from "next/server";
import dbConnect from "@/utils/dbConnect";
import Settings from "@/models/Settings";

// Public, unauthenticated — nothing in this model is sensitive. The
// storefront reads this to know the live delivery fee / WhatsApp number
// instead of relying on hardcoded constants.
export async function GET() {
  try {
    await dbConnect();
    const settings = await Settings.get();

    return NextResponse.json({
      success: true,
      delivery_fee: settings.delivery_fee,
      delivery_zones: settings.delivery_zones,
      free_delivery_threshold: settings.free_delivery_threshold,
      whatsapp_number: settings.whatsapp_number,
      instapay_handle: settings.instapay_handle,
      instapay_qr: settings.instapay_qr,
      instapay_link: settings.instapay_link,
      hero_image: settings.hero_image,
      hero_eyebrow_en: settings.hero_eyebrow_en,
      hero_eyebrow_ar: settings.hero_eyebrow_ar,
      hero_title_en: settings.hero_title_en,
      hero_title_ar: settings.hero_title_ar,
      hero_button_en: settings.hero_button_en,
      hero_button_ar: settings.hero_button_ar,
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
