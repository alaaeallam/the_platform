"use client";
import { Suspense } from "react";
import ChangePassword  from "@/components/dashboard/customer/ChangePassword/ChangePassword";
export default function Page() {
  return (
        <Suspense fallback={<div>Loading...</div>}>
      <ChangePassword />
      </Suspense>
  );
}
