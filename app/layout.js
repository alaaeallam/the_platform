import { Instrument_Serif, Manrope } from "next/font/google";
import "./globals.css";
import Providers from "./providers";

// Loaded at the root so every section (storefront, admin, account) shares
// the Berwaz type: Instrument Serif for display, Manrope for everything else.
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

export const metadata = {
  title: {
    default: "Berwaz by Rania Maged — Original cubist art & custom portraits",
    template: "%s · Berwaz by Rania Maged",
  },
  description:
    "Original cubist paintings, hand-painted bags and clothes, and custom portraits by Egyptian artist Rania Maged.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${instrument.variable} ${manrope.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
