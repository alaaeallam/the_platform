"use client";
import { Suspense } from "react";
import CreateProduct from "@/components/dashboard/admin/Products/Create/CreateProduct";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreateProduct />
    </Suspense>
  );
}
