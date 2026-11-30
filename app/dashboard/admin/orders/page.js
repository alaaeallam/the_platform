"use client";
import { Suspense } from "react";
import AdminOrders from "@/components/dashboard/admin/Orders/AdminOrders";
export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <AdminOrders />
    </Suspense>
  );
}
