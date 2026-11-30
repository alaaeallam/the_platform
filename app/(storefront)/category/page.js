"use client";

import { Suspense } from "react";
import ShopPage from "@/components/storefront/shop/ShopPage";

export default function CategoryPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ShopPage />
    </Suspense>
  );
}
