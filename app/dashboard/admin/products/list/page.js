"use client";
import { Suspense } from "react";
import ListTable from "@/components/dashboard/admin/Products/List/ListTable";

export default function Page() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ListTable />
    </Suspense>
  );
}
