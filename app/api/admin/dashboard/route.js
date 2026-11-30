import { denyUnlessAdmin } from "@/utils/apiAuth";
import { NextResponse } from "next/server";
import dbConnect from "@/utils/dbConnect";
import Order from "@/models/Order";
import Product from "@/models/Product";
import ProductVariant from "@/models/ProductVariant";
import "@/models/User";
import { getSoldCounts } from "@/utils/soldStats";
import { productStock, isLowStock } from "@/utils/productStats";

export async function GET() {
  const denied = await denyUnlessAdmin();
  if (denied) return denied;

  try {
    await dbConnect();

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);

    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    // 🔥 THIS WEEK'S ORDERS (revenue + count stats)
    const weekOrders = await Order.find({ createdAt: { $gte: weekAgo } }).lean();
    const revenue = weekOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
    const avgBasket = weekOrders.length ? revenue / weekOrders.length : 0;

    // 🔥 AWAITING ACTION (no date filter — all pending/processing orders)
    const pendingCount = await Order.countDocuments({
      order_status: { $in: ["pending", "processing"] },
    });

    // 🔥 LOW STOCK — sum each product's variant stock (stock lives on
    // ProductVariant, not Product — see utils/productStats.js).
    const products = await Product.find({}).select("name name_ar category").lean();
    const productIds = products.map((p) => p._id);
    const variants = await ProductVariant.find({ product: { $in: productIds } })
      .select("product stock")
      .lean();
    const variantsByProduct = {};
    for (const v of variants) {
      const key = v.product.toString();
      (variantsByProduct[key] = variantsByProduct[key] || []).push(v);
    }
    const productsWithStock = products.map((p) => ({
      ...p,
      variants: variantsByProduct[p._id.toString()] || [],
    }));
    const lowStockProducts = productsWithStock.filter((p) => isLowStock(p));

    // 🔥 NEEDS ACTION QUEUE — up to 4 most recent pending/processing/shipped orders
    const queueOrders = await Order.find({
      order_status: { $in: ["pending", "processing", "shipped"] },
    })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .limit(4)
      .lean();

    const queue = queueOrders.map((o) => ({
      ref: o.order_number,
      customer: o.shipping?.name || o.user?.name || "—",
      place: o.shipping?.city || "",
      status: o.order_status,
      total: o.total_amount,
    }));

    // 🔥 BEST SELLERS THIS MONTH
    const soldCounts = await getSoldCounts({ since: monthStart });
    const topEntries = [...soldCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topProductIds = topEntries.map(([id]) => id);
    const topProducts = await Product.find({ _id: { $in: topProductIds } })
      .select("name name_ar")
      .lean();
    const topProductsById = {};
    for (const p of topProducts) topProductsById[p._id.toString()] = p;
    const bestSellers = topEntries
      .map(([id, sold]) => {
        const p = topProductsById[id];
        if (!p) return null;
        return { id, name: p.name, name_ar: p.name_ar, sold };
      })
      .filter(Boolean);
    const maxSold = bestSellers.length ? Math.max(...bestSellers.map((p) => p.sold)) : 1;

    return NextResponse.json({
      success: true,
      stats: {
        revenue,
        ordersThisWeek: weekOrders.length,
        avgBasket,
        pendingCount,
        lowStockCount: lowStockProducts.length,
      },
      queue,
      bestSellers: bestSellers.map((p) => ({ ...p, barPct: Math.round((p.sold / maxSold) * 100) })),
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}
