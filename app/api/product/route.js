import Product from "@/models/Product";
import Category from "@/models/Category";
import Tag from "@/models/Tag";
import { NextResponse } from "next/server";
import dbConnect from "@/utils/dbConnect";

export async function GET(req) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page")) || 1;
    const limit = Math.min(Math.max(parseInt(searchParams.get("limit")) || 10, 1), 200);
    const slug = searchParams.get("category"); // ✅ GET CATEGORY SLUG

    const skip = (page - 1) * limit;

    // Public listing: only published products.
    let filter = { status: "active" };

    // 🔥 CATEGORY FILTER LOGIC
    if (slug) {
      const category = await Category.findOne({ slug });

      if (category) {
        // IMPORTANT: category is ARRAY in Product
        filter.category = { $in: [category._id] };
      }
    }

    // Occasion / tag filter, e.g. ?tag=ramadan
    const tagSlug = searchParams.get("tag");
    if (tagSlug) {
      const tag = await Tag.findOne({ slug: tagSlug });
      if (!tag) return NextResponse.json([]);
      filter.tag_id = { $in: [tag._id] };
    }

    const products = await Product.find(filter) // ✅ USE FILTER
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .select("-description -short_description")
      .populate("brand_id", "name logo")
      .populate("category", "name slug") // 👈 include slug if needed
      .populate("tag_id", "name")
      .populate("attributes", "name values")
      .populate("media");

    return NextResponse.json(products);
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching products", error: error.message },
      { status: 500 }
    );
  }
}

