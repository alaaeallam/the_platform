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
    "Rania Maged is an Egypt-based visual artist and digital illustrator behind the original abstract paintings, handmade art and decor brand Berwaz. Blending folk-inspired motifs, expressive caricature, and bold color palettes, her work spans acrylic paintings on wood and canvas, custom portraits, and hand-painted lifestyle pieces—including bags, clothes, scarves, and porcelain  — each one outlined in bold lines and filled with colour.",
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
