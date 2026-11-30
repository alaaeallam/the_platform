"use client";
import { Suspense } from "react";
import AddressesTable from "@/components/dashboard/customer/Addresses/List/AddressesTable";

export default function Page() {
  return (
        <Suspense fallback={<div>Loading...</div>}>
      <AddressesTable />
      </Suspense>
  );
}
