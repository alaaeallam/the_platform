"use client";
import { Suspense } from "react";
import CouponsTable from "@/components/dashboard/admin/Coupons/List/CouponsTable";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CouponsTable />
    </Suspense>
  );
}
