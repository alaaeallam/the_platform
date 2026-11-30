import localFont from "next/font/local";
import "./globals.css";
import Providers from "./providers";

// Berwaz type, self-hosted (app/fonts, SIL OFL) so builds never depend on
// downloading from Google Fonts: Instrument Serif for display, Manrope for
// everything else. Loaded at the root so every section shares them.
const instrument = localFont({
  src: [
    { path: "./fonts/instrument-serif-latin-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument",
  display: "swap",
  fallback: ["Georgia", "serif"],
});

const manrope = localFont({
  src: "./fonts/manrope-latin-variable.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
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
