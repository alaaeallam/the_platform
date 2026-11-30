import { NextResponse } from "next/server";
import dbConnect from "@/utils/dbConnect";
import Tag from "@/models/Tag";

// Public list of active tags — the storefront uses them as "occasions"
// (Ramadan, Christmas, Valentine's Day…).
export async function GET() {
  try {
    await dbConnect();
    const tags = await Tag.find({ status: "active" })
      .sort({ createdAt: 1 })
      .select("name slug")
      .lean();
    return NextResponse.json({ success: true, data: tags });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
