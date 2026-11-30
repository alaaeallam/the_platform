// Pure helpers for product stock — safe to import from client components.
// Stock lives on ProductVariant.stock, not on Product itself, so a
// product's "total stock" for admin display purposes is the sum of all
// its variants' stock (falling back to the legacy Product.qty field for
// any product with no variants at all).
export function productStock(product) {
  if (Array.isArray(product?.variants) && product.variants.length > 0) {
    return product.variants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0);
  }
  return Number(product?.qty) || 0;
}

export const LOW_STOCK_THRESHOLD = 6;

export function isLowStock(product, threshold = LOW_STOCK_THRESHOLD) {
  return productStock(product) <= threshold;
}
