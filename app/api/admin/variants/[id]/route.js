import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import dbConnect from "@/utils/dbConnect";
import ProductVariant from "@/models/ProductVariant";

// ================= GET SINGLE VARIANT =================



export async function GET(req, { params }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid variant ID" },
        { status: 400 }
      );
    }

    const variant = await ProductVariant.findById(id)
      .populate("product", "name") // 🔥 product name
      .populate("attributes.attribute", "name") // 🔥 attribute name
      .populate("media"); // 🔥 full media object

    if (!variant) {
      return NextResponse.json(
        { message: "Variant not found" },
        { status: 404 }
      );
    }

    console.log("variant==>" ,variant)

    return NextResponse.json(variant);
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching variant", error: error.message },
      { status: 500 }
    );
  }
}



// ================= UPDATE VARIANT =================
export async function PUT(req, { params }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { id } = await params;
    const body = await req.json();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid variant ID" },
        { status: 400 }
      );
    }

    // 🔥 Check duplicate SKU (exclude current variant)
    if (body.sku) {
      const existing = await ProductVariant.findOne({
        sku: body.sku,
        _id: { $ne: id },
      });

      if (existing) {
        return NextResponse.json(
          { message: "SKU already exists" },
          { status: 400 }
        );
      }
    }

    // only the fields an admin edits on the Sizes page
    const update = {};
    const num = (v) => (v === "" || v === null || v === undefined ? undefined : Number(v));
    if (num(body.price) !== undefined && num(body.price) >= 0) update.price = num(body.price);
    if ("special_price" in body) update.special_price = Math.max(0, num(body.special_price) || 0);
    if ("stock" in body) {
      update.stock = Math.max(0, Math.floor(num(body.stock) || 0));
      update.in_stock = update.stock > 0;
    }
    if (["active", "inactive"].includes(body.status)) update.status = body.status;
    if (typeof body.sku === "string" && body.sku.trim()) update.sku = body.sku.trim();
    if (Array.isArray(body.media)) update.media = body.media.filter((m) => mongoose.Types.ObjectId.isValid(String(m?._id ?? m))).map((m) => String(m?._id ?? m));

    const updated = await ProductVariant.findByIdAndUpdate(id, { $set: update }, { returnDocument: "after", runValidators: true });

    if (!updated) {
      return NextResponse.json(
        { message: "Variant not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      { message: "Error updating variant", error: error.message },
      { status: 500 }
    );
  }
}

// ================= DELETE VARIANT =================
export async function DELETE(req, { params }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid variant ID" },
        { status: 400 },
      );
    }

    await ProductVariant.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Variant deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Error deleting variant", error: error.message },
      { status: 500 },
    );
  }
}
