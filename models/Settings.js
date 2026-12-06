import mongoose from "mongoose";

// Singleton document — there is only ever one Settings record for the store.
// Use Settings.get() to fetch-or-create it rather than querying directly.
const settingsSchema = new mongoose.Schema(
  {
    store_name: { type: String, default: "BERWAZ" },

    // Fallback delivery fee (EGP) — charged for any area not listed in
    // delivery_zones below. Mirrors the old hardcoded DELIVERY_FEE constant
    // in utils/cartTotals.js, now DB-configurable.
    delivery_fee: { type: Number, default: 70 },

    // Per-area delivery pricing (e.g. Maadi 50 EGP, Mokattam 60 EGP).
    // Checkout matches the customer's chosen area against this list by
    // name; delivery_fee above is used when no zone matches.
    delivery_zones: {
      type: [
        {
          name_en: { type: String, required: true },
          name_ar: { type: String, default: "" },
          fee: { type: Number, required: true },
        },
      ],
      default: [],
    },

    // Basket subtotal (EGP) at or above which delivery becomes free.
    // 0 (or any falsy value) means the threshold is disabled.
    free_delivery_threshold: { type: Number, default: 0 },

    whatsapp_number: { type: String, default: "" },

    // InstaPay — shown at checkout. Customers pay to this address (or scan the
    // QR, or tap the link to open the InstaPay app with it filled in), then
    // attach a screenshot that the admin approves. Clear handle, QR and link
    // to hide InstaPay at checkout.
    instapay_handle: { type: String, default: "raniamaged80@instapay" },
    instapay_qr: { type: String, default: "/brand/instapay-qr.jpg" },
    instapay_link: { type: String, default: "https://ipn.eg/C/Q/raniamaged80/instapay?ISIGN=23052602MEQCIBP/MnwumYotpqHNR7TFNh/ARYva/cG+zjlsVqKOTamgAiB1ScrJdiJE03cxlyEGqVRej/VnxjibC+VP1Kf22tqn2g==" },

    // Persisted for future use — not wired into any live gating in this
    // pass (there's no other payment method to fall back to yet).
    cod_enabled: { type: Boolean, default: true },

    // Persisted for future use — no returns/exchange feature exists yet
    // to actually gate on this value.
    exchange_window_days: { type: Number, default: 7 },

    // Homepage hero banner — admin-editable image + copy. Empty strings
    // mean "use the built-in translation default" (see Hero.js).
    hero_image: { type: String, default: "" },
    hero_eyebrow_en: { type: String, default: "" },
    hero_eyebrow_ar: { type: String, default: "" },
    hero_title_en: { type: String, default: "" },
    hero_title_ar: { type: String, default: "" },
    hero_button_en: { type: String, default: "" },
    hero_button_ar: { type: String, default: "" },
  },
  { timestamps: true },
);

settingsSchema.statics.get = async function () {
  let doc = await this.findOne();
  if (!doc) {
    doc = await this.create({});
  }
  return doc;
};

export default mongoose.models.Settings ||
  mongoose.model("Settings", settingsSchema);
