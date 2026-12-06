import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
  {
    // 🔥 USER (optional — guest COD checkout has no account)
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },

    // 🔥 ADDRESS (optional — guest COD orders carry contact info inline via `shipping` instead)
    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Address",
      required: false,
    },

    // 🔥 GUEST SHIPPING DETAILS (COD checkout — no saved Address doc)
    shipping: {
      name: String,
      phone: String,
      city: String,
      address: String,
    },

    // 🔥 ORDER ITEMS
    items: [
      {
        product: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "Product",
        },

        variant: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "ProductVariant",
        },

        quantity: Number,

        price: Number,

        special_price: Number,

        total: Number,
      },
    ],

    // 🔥 TOTALS
    subtotal: Number,

    discount: {
      type: Number,
      default: 0,
    },

    tax: {
      type: Number,
      default: 0,
    },

    shipping_charge: {
      type: Number,
      default: 0,
    },

    total_amount: Number,

    // 🔥 COUPON
    coupon: {
      code: String,

      discount_amount: Number,
    },

    // 🔥 PAYMENT — cash on delivery or InstaPay (customer uploads a transfer
    // screenshot, admin approves it); "card" only on legacy Stripe orders
    payment_method: {
      type: String,

      enum: ["cod", "instapay", "card"],

      default: "cod",
    },

    payment_status: {
      type: String,

      enum: ["pending", "paid", "failed"],

      default: "pending",
    },

    // InstaPay transfer screenshot — a private Cloudinary asset (see utils/paymentProof.js)
    payment_proof: {
      public_id: String,
      format: String,
      uploaded_at: Date,
    },
    payment_reviewed_at: Date,

    // 🔥 ORDER STATUS
    order_status: {
      type: String,

      enum: ["pending", "processing", "shipped", "delivered", "cancelled"],

      default: "pending",
    },

    // 🔥 ORDER NUMBER
    order_number: {
      type: String,

      unique: true,
    },
  },

  {
    timestamps: true,
  },
);

export default mongoose.models.Order || mongoose.model("Order", orderSchema);
