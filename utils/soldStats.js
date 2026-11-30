import Order from "@/models/Order";

// Server-only — aggregates units sold per product from real Order data.
// Call dbConnect() before using this, same as any other DB access.
//
// Pass `since` (a Date) to scope to orders placed on/after that date (e.g.
// start of the current month, for a "best sellers this month" widget).
// Omit it for an all-time total (e.g. a product list's "N sold" meta).
//
// Returns a Map<productIdString, unitsSold>.
export async function getSoldCounts({ since } = {}) {
  const match = {};
  if (since) match.createdAt = { $gte: since };

  const rows = await Order.aggregate([
    ...(since ? [{ $match: match }] : []),
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.product",
        qty: { $sum: "$items.quantity" },
      },
    },
  ]);

  const map = new Map();
  for (const row of rows) {
    if (row._id) map.set(row._id.toString(), row.qty);
  }
  return map;
}
