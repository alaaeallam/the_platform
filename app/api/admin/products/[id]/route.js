import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";
import mongoose from "mongoose";

import dbConnect from "@/utils/dbConnect";
import Product from "@/models/Product";
import ProductVariant from "@/models/ProductVariant";
// ================= GET SINGLE PRODUCT =================
export async function GET(req, { params }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 },
      );
    }

    const product = await Product.findById(id)
      .populate("brand_id")
      .populate("tag_id")
      .populate("category")
      .populate("media")
      .populate("attributes");

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json(
      { message: "Error fetching product", error: error.message },
      { status: 500 },
    );
  }
}

// ================= UPDATE PRODUCT =================
// Only these fields can be changed from the admin product form.
const OBJECT_ID = (v) => mongoose.Types.ObjectId.isValid(String(v?._id ?? v ?? ""));
const toId = (v) => String(v?._id ?? v);
const idList = (v) => (Array.isArray(v) ? v.filter(OBJECT_ID).map(toId) : undefined);
const num = (v) => (v === "" || v === null || v === undefined ? undefined : Number(v));
const plainObject = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : undefined);

function sanitizeProductUpdate(body) {
  const $set = {};
  const $unset = {};
  const put = (key, value) => {
    if (value !== undefined && !(typeof value === "number" && Number.isNaN(value))) $set[key] = value;
  };

  for (const key of ["name", "name_ar", "slug", "sku", "description", "description_ar", "short_description"]) {
    if (typeof body[key] === "string") put(key, body[key]);
  }
  if (["active", "inactive", "draft"].includes(body.status)) put("status", body.status);

  put("price", num(body.price));
  // an emptied "special price" means no sale price
  if ("special_price" in body) put("special_price", num(body.special_price) ?? 0);
  if ("qty" in body) {
    const qty = num(body.qty) ?? 0;
    put("qty", qty);
    put("in_stock", qty > 0);
  }
  if (typeof body.manage_stock === "boolean") put("manage_stock", body.manage_stock);

  // "" / null brand = no brand
  if ("brand_id" in body) {
    if (OBJECT_ID(body.brand_id)) put("brand_id", toId(body.brand_id));
    else $unset.brand_id = 1;
  }
  put("category", idList(body.category));
  put("tag_id", idList(body.tag_id));
  put("attributes", idList(body.attributes));
  put("media", idList(body.media));

  put("attributeValues", plainObject(body.attributeValues));
  put("customAttributes", plainObject(body.customAttributes));

  const update = {};
  if (Object.keys($set).length) update.$set = $set;
  if (Object.keys($unset).length) update.$unset = $unset;
  return update;
}

export async function PUT(req, { params }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { id } = await params;
    const body = await req.json();

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 },
      );
    }

    // 🔥 Prevent duplicate slug
    if (body.slug) {
      const existing = await Product.findOne({
        slug: body.slug,
        _id: { $ne: id },
      });

      if (existing) {
        return NextResponse.json(
          { message: "Slug already in use" },
          { status: 400 },
        );
      }
    }

    const update = sanitizeProductUpdate(body);
    const updatedProduct = await Product.findByIdAndUpdate(id, update, {
      returnDocument: "after",
      runValidators: true,
    });

    if (!updatedProduct) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    return NextResponse.json(updatedProduct);
  } catch (error) {
    console.error("UPDATE PRODUCT ERROR:", error?.message);
    return NextResponse.json(
      { message: "Error updating product", error: error.message },
      { status: 500 },
    );
  }
}

// ================= DELETE PRODUCT =================

// ================= DELETE PRODUCT =================
export async function DELETE(req, { params }) {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { message: "Invalid product ID" },
        { status: 400 },
      );
    }

    // 🔥 STEP 1: DELETE VARIANTS FIRST
    await ProductVariant.deleteMany({ product: id });

    // 🔥 STEP 2: DELETE PRODUCT
    await Product.findByIdAndDelete(id);

    return NextResponse.json({
      message: "Product and its variants deleted successfully",
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Error deleting product", error: error.message },
      { status: 500 },
    );
  }
}
