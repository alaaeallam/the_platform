import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import dbConnect from "@/utils/dbConnect";
import Settings from "@/models/Settings";
import { whatsappHref } from "@/utils/phone";
import { FACEBOOK_URL, INSTAGRAM_URL, X_URL } from "@/components/storefront/socialLinks";
import { BagIcon, FacebookIcon, InstagramIcon, WhatsappIcon, XIcon } from "@/components/storefront/ui/Icons";
import styles from "./page.module.css";

// "Link in bio" page — what the social-media QR code opens. Stands alone
// (no shop header/footer) so it loads fast and fits one phone screen.

function siteOrigin() {
  try {
    return new URL(process.env.API).origin;
  } catch {
    return undefined;
  }
}

const origin = siteOrigin();

export const metadata = {
  ...(origin && { metadataBase: new URL(origin) }),
  title: "Links",
  description: "Shop Berwaz by Rania Maged and follow along on Instagram, Facebook, X and WhatsApp.",
  openGraph: {
    title: "Berwaz by Rania Maged",
    description: "Shop the collection and follow along on social media.",
    images: [{ url: "/brand/og-cover.jpg", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    images: ["/brand/og-cover.jpg"],
  },
};

async function getWhatsappHref() {
  try {
    await dbConnect();
    const settings = await Settings.get();
    return whatsappHref(settings.whatsapp_number || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
  } catch (err) {
    console.error("links page: could not load settings", err);
    return whatsappHref(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);
  }
}

export default async function LinksPage() {
  await connection(); // WhatsApp number is admin-editable, so read it per request
  const whatsapp = await getWhatsappHref();

  const socials = [
    { href: INSTAGRAM_URL, label: "Instagram", handle: "@berwaz.rania", Icon: InstagramIcon },
    { href: FACEBOOK_URL, label: "Facebook", handle: "berwaz.raniamaged", Icon: FacebookIcon },
    { href: X_URL, label: "X", handle: "@RaniaMaged18", Icon: XIcon },
    whatsapp && { href: whatsapp, label: "WhatsApp", handle: "Message us · راسلنا", Icon: WhatsappIcon },
  ].filter(Boolean);

  return (
    <main className={styles.page}>
      <div className={styles.card}>
        <Image
          src="/brand/berwaz-logo.png"
          alt="Berwaz by Rania Maged"
          width={128}
          height={128}
          priority
          className={styles.logo}
        />
        <h1 className={styles.title}>Berwaz</h1>
        <p className={styles.subtitle}>by Rania Maged · Original cubist art &amp; custom portraits</p>

        <Link href="/" className={`${styles.link} ${styles.primary}`}>
          <BagIcon size={22} />
          <span className={styles.text}>
            <strong>Shop the collection</strong>
            <small>raniamaged.com · تسوق الآن</small>
          </span>
        </Link>

        {socials.map(({ href, label, handle, Icon }) => (
          <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={styles.link}>
            <Icon size={22} />
            <span className={styles.text}>
              <strong>{label}</strong>
              <small>{handle}</small>
            </span>
          </a>
        ))}

        <p className={styles.footer}>© {new Date().getFullYear()} Berwaz by Rania Maged</p>
      </div>
    </main>
  );
}
