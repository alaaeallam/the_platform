"use client";

import Hero from "@/components/storefront/home/Hero";
import Collections from "@/components/storefront/home/Collections";
import BestSellers from "@/components/storefront/home/BestSellers";
import CommissionBand from "@/components/storefront/home/CommissionBand";
import Occasions from "@/components/storefront/home/Occasions";
import About from "@/components/storefront/home/About";
import Newsletter from "@/components/storefront/home/Newsletter";
import GlassStrip from "@/components/storefront/ui/GlassStrip";

export default function HomePage() {
  return (
    <>
      <Hero />
      <GlassStrip />
      <Collections />
      <BestSellers />
      <CommissionBand />
      <Occasions />
      <About />
      <Newsletter />
    </>
  );
}
