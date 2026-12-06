import { v2 as cloudinary } from "cloudinary";

// InstaPay payment screenshots. They show the customer's name and account,
// so they're stored as *private* Cloudinary assets: the public URL doesn't
// work, and the admin sees them through a signed link only.

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const DATA_URL = /^data:image\/(jpeg|jpg|png|webp);base64,([A-Za-z0-9+/=]+)$/;
const MAX_BYTES = 3 * 1024 * 1024;

/** Validates a data: URL screenshot and uploads it. Throws a user-facing Error. */
export async function uploadPaymentProof(dataUrl) {
  const m = typeof dataUrl === "string" ? dataUrl.match(DATA_URL) : null;
  if (!m) throw new Error("Attach a screenshot of your InstaPay transfer");
  const bytes = Math.floor((m[2].length * 3) / 4);
  if (bytes > MAX_BYTES) throw new Error("That screenshot is too large — please attach a smaller image");

  const opts = { type: "private", folder: "berwaz/payment-proofs", resource_type: "image", timeout: 60000 };
  let result;
  for (let attempt = 1; ; attempt++) {
    try {
      result = await cloudinary.uploader.upload(dataUrl, opts);
      break;
    } catch (err) {
      // Cloudinary rejects with plain objects; one retry for timeouts / blips
      console.error("payment proof upload failed", attempt, err?.error || err);
      if (attempt >= 2) throw new Error("We couldn't upload your screenshot — please try again");
    }
  }
  return { public_id: result.public_id, format: result.format, uploaded_at: new Date() };
}

export async function deletePaymentProof(proof) {
  if (!proof?.public_id) return;
  await cloudinary.uploader.destroy(proof.public_id, { type: "private", resource_type: "image" }).catch(() => {});
}

/** Signed link to a private screenshot (admin only). */
export function paymentProofUrl(proof) {
  if (!proof?.public_id) return null;
  return cloudinary.url(proof.public_id, {
    type: "private",
    resource_type: "image",
    format: proof.format || "jpg",
    sign_url: true,
    secure: true,
  });
}

/** Adds `payment_proof_url` to lean order objects. */
export function withProofUrls(orders) {
  for (const o of orders || []) if (o?.payment_proof?.public_id) o.payment_proof_url = paymentProofUrl(o.payment_proof);
  return orders;
}
