import "./globals.css";
import Providers from "./providers";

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
    <html lang="en">
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
