"use client";

import { Suspense } from "react";
import ProductDetailContent from "@/components/storefront/product/ProductDetailContent";

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
