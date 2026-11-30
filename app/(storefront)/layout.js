import StorefrontChrome from "@/components/storefront/StorefrontChrome";

// Fonts (Instrument Serif + Manrope) are loaded once in app/layout.js.
export default function StorefrontLayout({ children }) {
  return <StorefrontChrome>{children}</StorefrontChrome>;
}
