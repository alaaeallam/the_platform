import { Instrument_Serif, Manrope, Amiri, Almarai } from "next/font/google";
import StorefrontChrome from "@/components/storefront/StorefrontChrome";

const instrument = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const almarai = Almarai({
  subsets: ["arabic"],
  weight: ["300", "400", "700"],
  variable: "--font-almarai",
  display: "swap",
});

export default function StorefrontLayout({ children }) {
  return (
    <div
      className={`${instrument.variable} ${manrope.variable} ${amiri.variable} ${almarai.variable}`}
    >
      <StorefrontChrome>{children}</StorefrontChrome>
    </div>
  );
}
