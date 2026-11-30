"use client";
import { Suspense } from "react";
import EditAddresses from "@/components/dashboard/customer/Addresses/Edit/EditAddresses";

export default function Page() {
  return (
     <Suspense fallback={<div>Loading...</div>}>
      <EditAddresses/>
      </Suspense>
  );
}