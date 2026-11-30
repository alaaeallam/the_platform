"use client";
import { Suspense } from "react";
import AddressesCreate from "@/components/dashboard/customer/Addresses/Create/AddressesCreate";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
        <AddressesCreate />
    </Suspense>
  );
}
