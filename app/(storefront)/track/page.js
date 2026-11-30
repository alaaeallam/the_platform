import { Suspense } from "react";
import TrackOrder from "@/components/storefront/track/TrackOrder";

export const metadata = { title: "Track your order" };

export default function TrackPage() {
  return (
    <Suspense fallback={null}>
      <TrackOrder />
    </Suspense>
  );
}
