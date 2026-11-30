import mongoose from "mongoose";

const subscriberSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    lang: { type: String, default: "en" },
  },
  { timestamps: true },
);

export default mongoose.models.Subscriber ||
  mongoose.model("Subscriber", subscriberSchema);
