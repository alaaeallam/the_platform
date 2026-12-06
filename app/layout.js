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

function siteOrigin() {
  try {
    return new URL(process.env.API).origin;
  } catch {
    return undefined;
  }
}

const origin = siteOrigin();

// Link-preview cover (WhatsApp, Facebook, X…) for every page that doesn't set
// its own — product pages still show the product photo.
const cover = {
  url: "/brand/og-cover.jpg",
  width: 1200,
  height: 630,
  alt: "Berwaz by Rania Maged — hand-painted coffee couple artwork",
};

export const metadata = {
  ...(origin && { metadataBase: new URL(origin) }),
  title: {
    default: "Berwaz by Rania Maged — Original cubist art & custom portraits",
    template: "%s · Berwaz by Rania Maged",
  },
  description:
    "Rania Maged is an Egypt-based visual artist and digital illustrator behind the original abstract paintings, handmade art and decor brand Berwaz. Blending folk-inspired motifs, expressive caricature, and bold color palettes, her work spans acrylic paintings on wood and canvas, custom portraits, and hand-painted lifestyle pieces—including bags, clothes, scarves, and porcelain  — each one outlined in bold lines and filled with colour.",
  openGraph: {
    type: "website",
    siteName: "Berwaz by Rania Maged",
    title: "Berwaz by Rania Maged — Original cubist art & custom portraits",
    description: "Original paintings, custom portraits and hand-painted pieces by Rania Maged.",
    images: [cover],
  },
  twitter: {
    card: "summary_large_image",
    title: "Berwaz by Rania Maged",
    description: "Original paintings, custom portraits and hand-painted pieces by Rania Maged.",
    images: [cover.url],
  },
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
