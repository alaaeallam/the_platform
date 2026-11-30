"use client";
import { Suspense } from "react";
import ProfileUpdate from "@/components/dashboard/customer/Profile/Profile"
export default function Page() {
  return (
     <Suspense fallback={<div>Loading...</div>}>
      <ProfileUpdate/>
      </Suspense>
  );
}
