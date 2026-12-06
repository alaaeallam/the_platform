import { Suspense } from "react";
import ProductDetailContent from "@/components/storefront/product/ProductDetailContent";
import dbConnect from "@/utils/dbConnect";
import Product from "@/models/Product";
import "@/models/Media";

function plainText(html = "", max = 200) {
  const text = String(html).replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function siteOrigin() {
  try {
    return new URL(process.env.API).origin;
  } catch {
    return undefined;
  }
}

// Gives shared links (WhatsApp, Facebook, X…) the product's name, description and photo.
export async function generateMetadata({ searchParams }) {
  const { slug } = await searchParams;
  if (!slug || typeof slug !== "string") return {};

  try {
    await dbConnect();
    const product = await Product.findOne({ slug, status: "active" })
      .select("name description media slug")
      .populate("media")
      .lean();
    if (!product) return {};

    const description = plainText(product.description);
    const image = product.media?.find((m) => m?.type === "image")?.url;
    const origin = siteOrigin();
    const path = `/productdetails?slug=${encodeURIComponent(product.slug)}`;

    return {
      ...(origin && { metadataBase: new URL(origin) }),
      title: product.name,
      description: description || undefined,
      alternates: { canonical: path },
      openGraph: {
        type: "website",
        title: product.name,
        description: description || undefined,
        url: path,
        images: image ? [{ url: image, alt: product.name }] : undefined,
      },
      twitter: {
        card: image ? "summary_large_image" : "summary",
        title: product.name,
        description: description || undefined,
        images: image ? [image] : undefined,
      },
    };
  } catch (err) {
    console.error("productdetails metadata failed", err);
    return {};
  }
}

export default function ProductDetailsPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
