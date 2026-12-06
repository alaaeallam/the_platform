import Product from "@/models/Product";
import ProductVariant from "@/models/ProductVariant";

// Puts a cancelled order's items back on sale — mirrors how createOrder
// reserved them (variants always, products only when stock is managed).
export async function restockItems(items) {
  for (const it of items || []) {
    const qty = Number(it.quantity) || 0;
    if (!qty) continue;
    if (it.variant) {
      await ProductVariant.updateOne({ _id: it.variant }, { $inc: { stock: qty } });
    } else if (it.product) {
      await Product.updateOne(
        { _id: it.product, manage_stock: true, qty: { $type: "number" } },
        { $inc: { qty }, $set: { in_stock: true } },
      );
    }
  }
}
