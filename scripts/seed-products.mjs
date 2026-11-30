// One-off seed script for the JOJO storefront revamp.
// Run manually: `node scripts/seed-products.mjs` (needs DB_URI in .env)
// Safe to re-run: upserts by slug/sku rather than blindly inserting duplicates.
//
// Uses standalone minimal schemas (not the real model files under ../models,
// which use extensionless relative imports that Next's bundler tolerates but
// plain Node ESM does not). Model names/collections match the real app's
// mongoose models exactly, so this writes into the same collections.
import "dotenv/config";
import mongoose from "mongoose";
const { Schema, model, models } = mongoose;

const Category =
  models.Category ||
  model(
    "Category",
    new Schema(
      { name: String, name_ar: String, slug: String, is_active: Boolean },
      { strict: false, timestamps: true }
    )
  );

const Attribute =
  models.Attribute ||
  model(
    "Attribute",
    new Schema(
      {
        name: String,
        slug: String,
        type: String,
        isVariant: Boolean,
        values: [{ value: String, label: String }],
      },
      { strict: false, timestamps: true }
    )
  );

const Product =
  models.Product ||
  model(
    "Product",
    new Schema(
      {
        name: String,
        name_ar: String,
        slug: String,
        price: Number,
        special_price: Number,
        description: String,
        description_ar: String,
        short_description: String,
        status: String,
        product_type: String,
        manage_stock: Boolean,
        qty: Number,
        in_stock: Boolean,
        category: [Schema.Types.ObjectId],
        attributes: [Schema.Types.ObjectId],
      },
      { strict: false, timestamps: true }
    )
  );

const ProductVariant =
  models.ProductVariant ||
  model(
    "ProductVariant",
    new Schema(
      {
        product: Schema.Types.ObjectId,
        attributes: [{ attribute: Schema.Types.ObjectId, value: String }],
        sku: String,
        price: Number,
        special_price: Number,
        stock: Number,
        in_stock: Boolean,
        status: String,
      },
      { strict: false, timestamps: true }
    )
  );

const CATS = [
  { id: "dresses", en: "Dresses", ar: "فساتين" },
  { id: "tops", en: "Tops", ar: "بلوزات" },
  { id: "bottoms", en: "Pants & skirts", ar: "بناطيل وتنانير" },
  { id: "lingerie", en: "Lingerie", ar: "لانجيري" },
  { id: "sleepwear", en: "Sleepwear", ar: "ملابس نوم" },
];

const SIZES = ["S", "M", "L", "XL"];

const P = [
  { id: 1, cat: "dresses", en: "Linen wrap dress", ar: "فستان كتان بلفّة", price: 4200,
    colors: ["#E9DED4", "#8C5A6E", "#3B3733"],
    d_en: "A soft washed linen wrap that ties at the waist. Falls just below the knee.",
    d_ar: "كتان مغسول ناعم يُلفّ ويُربط عند الخصر، وينزل إلى أسفل الركبة قليلاً." },
  { id: 2, cat: "tops", en: "Puff-sleeve blouse", ar: "بلوزة بأكمام منفوخة", price: 2600,
    colors: ["#FDF6F0", "#DCC0C7"],
    d_en: "Light viscose with gathered sleeves. Easy with jeans or a long skirt.",
    d_ar: "قماش فيسكوز خفيف بأكمام مجمّعة. يناسب الجينز أو التنورة الطويلة." },
  { id: 3, cat: "dresses", en: "Satin slip dress", ar: "فستان ساتان", price: 4800,
    colors: ["#C9A79B", "#5C6B63"],
    d_en: "Bias-cut satin with adjustable straps. Fluid, never clingy.",
    d_ar: "ساتان مقصوص بشكل مائل مع حمّالات قابلة للتعديل. انسيابي وغير ملتصق." },
  { id: 4, cat: "bottoms", en: "Wide-leg trousers", ar: "بنطلون واسع", price: 3400,
    colors: ["#3B3733", "#A9998F"],
    d_en: "High waist, pressed crease, generous leg. Pockets that actually fit a phone.",
    d_ar: "خصر عالٍ وكسرة مكوية وساق واسعة، مع جيوب تتسع للهاتف." },
  { id: 5, cat: "lingerie", en: "Lace bralette set", ar: "طقم دانتيل", price: 2900,
    colors: ["#EAD9DC", "#3B3733", "#8C5A6E"],
    d_en: "Soft stretch lace, no underwire. Comes in discreet packaging.",
    d_ar: "دانتيل مطاطي ناعم دون أسلاك، ويُغلَّف بشكل محتشم." },
  { id: 6, cat: "sleepwear", en: "Cotton pyjama set", ar: "طقم بيجاما قطن", price: 3100,
    colors: ["#F2E9DF", "#CFDAD6"],
    d_en: "Breathable cotton with piped edges. The set she reaches for every night.",
    d_ar: "قطن يسمح بمرور الهواء مع حواف مزخرفة. طقم مريح لكل ليلة." },
  { id: 7, cat: "tops", en: "Ribbed knit top", ar: "توب تريكو مضلّع", price: 2200,
    colors: ["#E9DED4", "#8C5A6E"],
    d_en: "Fine rib that holds its shape. Layers under everything.",
    d_ar: "تضليع ناعم يحافظ على شكله، ويمكن تنسيقه تحت أي قطعة." },
  { id: 8, cat: "bottoms", en: "Midi slip skirt", ar: "تنورة ميدي", price: 2800,
    colors: ["#C9A79B", "#3B3733"],
    d_en: "Elastic waist, soft fall, midi length. Dresses up or down.",
    d_ar: "خصر مطاطي وانسدال ناعم بطول الميدي، يناسب المناسبات واليوم العادي." },
  { id: 9, cat: "lingerie", en: "Silk-touch chemise", ar: "قميص نوم حريري الملمس", price: 3600,
    colors: ["#EAD9DC", "#5C6B63"],
    d_en: "Slip-on chemise with a lace hem. Light enough for warm nights.",
    d_ar: "قميص نوم بحاشية دانتيل، خفيف يناسب الليالي الدافئة." },
  { id: 10, cat: "sleepwear", en: "Waffle robe", ar: "روب وافل", price: 3900,
    colors: ["#F2E9DF", "#DCC0C7"],
    d_en: "Waffle-weave cotton with a wide belt. Soft after every wash.",
    d_ar: "قطن بنسجة الوافل مع حزام عريض، يزداد نعومة بعد كل غسلة." },
];

function slugify(str) {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

async function main() {
  if (!process.env.DB_URI) {
    console.error("DB_URI is not set in .env — aborting.");
    process.exit(1);
  }

  await mongoose.connect(process.env.DB_URI);
  console.log("Connected to", mongoose.connection.db.databaseName);

  const categoryDocs = {};
  for (const c of CATS) {
    const doc = await Category.findOneAndUpdate(
      { slug: c.id },
      { $set: { name: c.en, name_ar: c.ar, slug: c.id, is_active: true } },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    categoryDocs[c.id] = doc;
  }
  console.log(`Categories: ${Object.keys(categoryDocs).length}`);

  const sizeAttr = await Attribute.findOneAndUpdate(
    { slug: "size" },
    {
      $set: {
        name: "Size",
        slug: "size",
        type: "select",
        isVariant: true,
        values: SIZES.map((s) => ({ value: s, label: s })),
      },
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const colorAttr = await Attribute.findOneAndUpdate(
    { slug: "color" },
    { $set: { name: "Color", slug: "color", type: "color", isVariant: true } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  console.log("Attributes: Size, Color ready");

  let productCount = 0;
  let variantCount = 0;

  for (const p of P) {
    const slug = slugify(p.en);
    const product = await Product.findOneAndUpdate(
      { slug },
      {
        $set: {
          name: p.en,
          name_ar: p.ar,
          slug,
          price: p.price,
          special_price: 0,
          description: p.d_en,
          description_ar: p.d_ar,
          short_description: p.d_en.slice(0, 80),
          status: "active",
          product_type: "physical",
          manage_stock: true,
          qty: 50,
          in_stock: true,
          category: [categoryDocs[p.cat]._id],
          attributes: [sizeAttr._id, colorAttr._id],
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    productCount += 1;

    for (const color of p.colors) {
      for (const size of SIZES) {
        const sku = `${slug}-${size}-${color.replace("#", "")}`.toUpperCase();
        await ProductVariant.findOneAndUpdate(
          { sku },
          {
            $set: {
              product: product._id,
              attributes: [
                { attribute: sizeAttr._id, value: size },
                { attribute: colorAttr._id, value: color },
              ],
              sku,
              price: p.price,
              special_price: 0,
              stock: 25,
              in_stock: true,
              status: "active",
            },
          },
          { upsert: true, new: true, setDefaultsOnInsert: true }
        );
        variantCount += 1;
      }
    }
  }

  console.log(`Products upserted: ${productCount}`);
  console.log(`Variants upserted: ${variantCount}`);

  await mongoose.disconnect();
  console.log("Done.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
