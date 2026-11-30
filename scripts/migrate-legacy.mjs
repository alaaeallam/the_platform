#!/usr/bin/env node
// ---------------------------------------------------------------------------
// One-off migration: legacy raniamaged.com database  ->  Berwaz (jojo) schema
// ---------------------------------------------------------------------------
//
// Reads the OLD database (MONGODB_URI + MONGODB_DB) strictly read-only and
// writes converted documents into a SEPARATE target database on the same
// cluster (DB_URI + --target). The live site's database is never modified.
//
//   Dry run (default — prints a report, writes nothing):
//     node scripts/migrate-legacy.mjs --rate=50
//
//   Write to the target DB:
//     node scripts/migrate-legacy.mjs --rate=50 --apply
//
// Options
//   --target=<db>     target database name            (default: berwaz)
//   --rate=<n>        USD -> EGP multiplier. REQUIRED with --apply. Legacy
//                     prices, order totals and fixed coupons are stored in
//                     USD; the new store shows EGP.
//   --price=eg|base   which legacy price becomes the product price:
//                     "eg"   = the Egypt country price when set (default)
//                     "base" = the base (international) price
//   --apply           actually write
//
// Re-runnable: every document gets a stable _id (legacy _ids are kept;
// new docs get ids derived from their source), and writes are upserts, so
// running it again overwrites earlier migrated copies instead of duplicating.
// Note that this also overwrites edits made in the target DB since the last run.
// ---------------------------------------------------------------------------

import crypto from "node:crypto";
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env", quiet: true });

const { ObjectId } = mongoose.Types;

// ----------------------------- CLI ----------------------------------------
const args = Object.fromEntries(
  process.argv.slice(2).map((a) => {
    const [k, v] = a.replace(/^--/, "").split("=");
    return [k, v ?? true];
  }),
);
const APPLY = args.apply === true;
const TARGET_DB = String(args.target || "berwaz");
const PRICE_MODE = args.price === "base" ? "base" : "eg";
const RATE = args.rate !== undefined ? Number(args.rate) : null;

const SOURCE_URI = process.env.MONGODB_URI;
const SOURCE_DB = process.env.MONGODB_DB;
const TARGET_URI = process.env.DB_URI || SOURCE_URI;

function die(msg) {
  console.error(`\n✖ ${msg}\n`);
  process.exit(1);
}
if (!SOURCE_URI || !SOURCE_DB) die("MONGODB_URI and MONGODB_DB (legacy database) must be set in .env");
if (RATE !== null && !(RATE > 0)) die("--rate must be a positive number");
if (APPLY && RATE === null) die("--apply needs --rate=<USD→EGP multiplier> so prices are converted deliberately");
if (TARGET_DB === SOURCE_DB) die(`--target (${TARGET_DB}) must differ from the legacy database (${SOURCE_DB})`);

const rate = RATE ?? 1;

// ----------------------------- helpers ------------------------------------
/** Stable ObjectId derived from a string key (for docs that had no _id). */
const oid = (key) => new ObjectId(crypto.createHash("md5").update(key).digest("hex").slice(0, 24));
const money = (usd) => Math.round((Number(usd) || 0) * rate * 100) / 100;
const wholeMoney = (usd) => Math.round((Number(usd) || 0) * rate);
const collName = (model) => mongoose.pluralize()(model);
const nonEmpty = (v, fallback = "N/A") => (typeof v === "string" && v.trim() ? v.trim() : fallback);
const createdFromId = (id) => (id instanceof ObjectId ? id.getTimestamp() : new Date());

function rgbToHex(str) {
  const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/i.exec(str || "");
  if (!m) return str || "";
  return "#" + m.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, "0")).join("");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
}

const ORDER_STATUS = {
  "Not Processed": "pending",
  Processing: "processing",
  Dispatched: "shipped",
  Completed: "delivered",
  Cancelled: "cancelled",
};
const PAYMENT_METHOD = { cash: "cod", cod: "cod", stripe: "card", card: "card" };

// Legacy categories that become storefront "occasions" (Tags).
const OCCASION_SLUGS = new Set(["ramadan", "christmas", "valentines-day"]);

// ----------------------------- main ---------------------------------------
const report = { warnings: [], skipped: {} };
const warn = (m) => report.warnings.push(m);

const src = await mongoose.createConnection(SOURCE_URI, { dbName: SOURCE_DB }).asPromise();
const dst = await mongoose.createConnection(TARGET_URI, { dbName: TARGET_DB }).asPromise();
const S = (name) => src.db.collection(name);

const legacy = {
  categories: await S("categories").find().sort({ createdAt: 1 }).toArray(),
  subcategories: await S("subcategories").find().toArray(),
  products: await S("products").find().toArray(),
  users: await S("users").find().toArray(),
  accounts: await S("accounts").find().project({ userId: 1, provider: 1 }).toArray(),
  orders: await S("orders").find().toArray(),
  coupons: await S("coupons").find().toArray(),
  carts: await S("carts").estimatedDocumentCount(),
  banners: await S("banners").estimatedDocumentCount(),
  deliveryrules: await S("deliveryrules").estimatedDocumentCount(),
};

const out = {
  Category: [],
  Tag: [],
  Attribute: [],
  Media: [],
  Product: [],
  ProductVariant: [],
  User: [],
  Address: [],
  Order: [],
  Coupon: [],
};

// --- categories -----------------------------------------------------------
const catById = new Map();
legacy.categories.forEach((c, i) => {
  catById.set(String(c._id), c);
  out.Category.push({
    _id: c._id,
    parent_id: null,
    name: c.name,
    slug: c.slug,
    position: i,
    image: c.image || "",
    filterAttributes: [],
    is_active: true,
    createdAt: c.createdAt || createdFromId(c._id),
    updatedAt: c.updatedAt || new Date(),
  });
});

// Subcategories: in the legacy data each one mirrors its parent (same name/slug),
// so they're folded into the parent. Anything that isn't a mirror is reported.
for (const s of legacy.subcategories) {
  const parent = catById.get(String(s.parent));
  const mirror = parent && parent.name.trim().toLowerCase() === s.name.trim().toLowerCase();
  if (!mirror) warn(`Subcategory "${s.name}" is not a copy of its parent category — not migrated; recreate it under Admin → Categories if needed.`);
}
report.skipped.subcategories = `${legacy.subcategories.length} (duplicates of their parent categories)`;

// --- occasion tags ----------------------------------------------------------
const tagByCategory = new Map();
for (const c of legacy.categories) {
  if (!OCCASION_SLUGS.has(c.slug)) continue;
  const tag = {
    _id: oid(`tag:${c.slug}`),
    name: c.name,
    slug: c.slug,
    status: "active",
    createdAt: c.createdAt || new Date(),
    updatedAt: new Date(),
  };
  out.Tag.push(tag);
  tagByCategory.set(String(c._id), tag._id);
}

// --- attributes (only created when a product actually needs variants) ------
const attributes = {};
function attribute(name) {
  if (!attributes[name]) {
    attributes[name] = {
      _id: oid(`attribute:${name}`),
      name,
      slug: name.toLowerCase(),
      type: name === "Color" ? "color" : "select",
      values: [],
      isVariant: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    out.Attribute.push(attributes[name]);
  }
  return attributes[name];
}
function addAttrValue(attr, value) {
  if (!attr.values.some((v) => v.value === value)) attr.values.push({ value, label: value });
}

// --- media ------------------------------------------------------------------
const mediaByUrl = new Map();
function media(url) {
  if (!mediaByUrl.has(url)) {
    const ext = (/\.(\w{3,4})(?:\?|$)/.exec(url) || [])[1]?.toLowerCase();
    const doc = {
      _id: oid(`media:${url}`),
      url,
      type: "image",
      format: ext || "jpg",
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    mediaByUrl.set(url, doc);
    out.Media.push(doc);
  }
  return mediaByUrl.get(url)._id;
}

// --- products ---------------------------------------------------------------
function sizePrice(size) {
  const eg = size.countryPrices?.find((p) => p.country === "EG")?.price;
  return PRICE_MODE === "eg" && eg > 0 ? eg : size.basePrice;
}

const productReport = [];
for (const p of legacy.products) {
  const subs = p.subProducts || [];
  const combos = subs.flatMap((sp, si) => (sp.sizes || []).map((sz) => ({ sp, si, sz })));
  if (combos.length === 0) {
    warn(`Product "${p.name}" has no sizes/prices — skipped.`);
    continue;
  }

  const priced = combos.map(({ sp, sz }) => {
    const price = wholeMoney(sizePrice(sz));
    const pct = Number(sz.discount ?? sp.discount ?? 0) || 0;
    const special = pct > 0 ? Math.round(price * (1 - pct / 100)) : 0;
    return { price, special, pct };
  });

  const allImages = [...new Set(subs.flatMap((sp) => sp.images || []))];
  const cat = catById.get(String(p.category));
  if (!cat) warn(`Product "${p.name}" points to a missing category — migrated without a category.`);

  let description = p.description || "";
  const details = (p.details || []).filter((d) => d?.name && d?.value);
  if (details.length) {
    description +=
      `<ul>` + details.map((d) => `<li><strong>${escapeHtml(d.name)}:</strong> ${escapeHtml(d.value)}</li>`).join("") + `</ul>`;
  }

  const product = {
    _id: p._id,
    tag_id: cat && tagByCategory.has(String(cat._id)) ? [tagByCategory.get(String(cat._id))] : [],
    product_type: "physical",
    name: p.name,
    slug: p.slug,
    price: priced[0].price,
    special_price: priced[0].special,
    description,
    sku: subs[0]?.sku || p.slug,
    manage_stock: true,
    qty: combos.reduce((n, c) => n + (Number(c.sz.qty) || 0), 0),
    in_stock: combos.some((c) => (Number(c.sz.qty) || 0) > 0),
    viewed: 0,
    status: "active",
    category: cat ? [cat._id] : [],
    attributes: [],
    media: allImages.map(media),
    average_rating: Number(p.rating) || 0,
    total_reviews: Number(p.numReviews) || 0,
    createdAt: p.createdAt || createdFromId(p._id),
    updatedAt: p.updatedAt || new Date(),
  };

  // Variants only when there is a real choice to make.
  if (combos.length > 1) {
    const distinctSizes = new Set(combos.map((c) => c.sz.size));
    const useSize = distinctSizes.size > 1;
    const useColor = subs.length > 1;
    combos.forEach(({ sp, si, sz }, i) => {
      const attrs = [];
      if (useSize) {
        const a = attribute("Size");
        addAttrValue(a, sz.size);
        attrs.push({ attribute: a._id, value: sz.size });
      }
      if (useColor) {
        const a = attribute("Color");
        const hex = rgbToHex(sp.color?.color) || `Style ${si + 1}`;
        addAttrValue(a, hex);
        attrs.push({ attribute: a._id, value: hex });
      }
      out.ProductVariant.push({
        _id: oid(`variant:${p._id}:${si}:${sz.size}`),
        product: p._id,
        attributes: attrs,
        sku: `${sp.sku || p.slug}-${si + 1}-${sz.size}`.toUpperCase(),
        price: priced[i].price,
        special_price: priced[i].special,
        stock: Number(sz.qty) || 0,
        in_stock: (Number(sz.qty) || 0) > 0,
        media: (sp.images || []).map(media),
        status: "active",
        createdAt: product.createdAt,
        updatedAt: product.updatedAt,
      });
      attrs.forEach((a) => {
        if (!product.attributes.some((x) => String(x) === String(a.attribute))) product.attributes.push(a.attribute);
      });
    });
  }

  const reviews = p.reviews?.length || 0;
  const questions = p.questions?.length || 0;
  if (reviews) warn(`Product "${p.name}": ${reviews} embedded review(s) not migrated.`);
  if (questions) warn(`Product "${p.name}": ${questions} Q&A entr${questions === 1 ? "y" : "ies"} not migrated (no Q&A in the new store).`);

  out.Product.push(product);
  productReport.push({
    name: p.name,
    legacyUSD: sizePrice(combos[0].sz),
    price: product.price,
    special: product.special_price || "-",
    images: product.media.length,
    variants: combos.length > 1 ? combos.length : 0,
    category: cat?.name || "-",
    occasion: product.tag_id.length ? "yes" : "",
  });
}

// --- users + addresses -------------------------------------------------------
const googleUserIds = new Set(legacy.accounts.filter((a) => a.provider === "google").map((a) => String(a.userId)));
const passwordless = [];
for (const u of legacy.users) {
  const addrs = u.address || [];
  const main = addrs.find((a) => a.active) || addrs[0];
  const doc = {
    _id: u._id,
    name: u.name || "",
    email: String(u.email || "").toLowerCase(),
    user_type: u.role === "admin" ? "admin" : "customer",
    phone: main?.phoneNumber || "",
    profile_image: u.image || "https://cdn-icons-png.flaticon.com/512/149/149071.png",
    createdAt: u.createdAt || createdFromId(u._id),
    updatedAt: u.updatedAt || new Date(),
  };
  if (u.password) doc.password = u.password; // both apps use bcrypt — hashes carry over as-is
  else passwordless.push({ role: doc.user_type, google: googleUserIds.has(String(u._id)) });
  out.User.push(doc);

  addrs.forEach((a, i) => {
    out.Address.push({
      _id: a._id || oid(`address:${u._id}:${i}`),
      user_id: u._id,
      full_name: nonEmpty([a.firstName, a.lastName].filter(Boolean).join(" "), u.name || "N/A"),
      phone: nonEmpty(a.phoneNumber),
      alternate_phone: "",
      pincode: nonEmpty(a.zipCode),
      address_line_1: nonEmpty(a.address1),
      address_line_2: a.address2 || "",
      landmark: "",
      city: nonEmpty(a.city),
      state: nonEmpty(a.state),
      country: nonEmpty(a.country),
      address_type: "home",
      is_default: Boolean(a.active) || (i === 0 && !addrs.some((x) => x.active)),
      delivery_note: "",
      status: true,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  });
}
if (passwordless.length) {
  const admins = passwordless.filter((p) => p.role === "admin").length;
  warn(
    `${passwordless.length} of ${legacy.users.length} users signed up with Google and have no password ` +
      `(${admins} admin${admins === 1 ? "" : "s"}). They sign in with "Continue with Google" (matched by email); ` +
      `Google sign-in needs GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET to be set.`,
  );
}

// --- orders -------------------------------------------------------------------
const orderStatuses = {};
for (const o of legacy.orders) {
  const items = (o.products || []).map((it) => ({
    product: it.product,
    variant: null,
    quantity: Number(it.qty) || 1,
    price: money(it.price),
    special_price: 0,
    total: money((Number(it.price) || 0) * (Number(it.qty) || 1)),
  }));
  const subtotal = money(o.totalBeforeDiscount ?? (o.products || []).reduce((n, it) => n + (it.price || 0) * (it.qty || 1), 0));
  const shipping = money(o.shippingPrice);
  const tax = money(o.taxPrice);
  const total = money(o.total);
  const discount = Math.max(0, Math.round((subtotal + shipping + tax - total) * 100) / 100);
  const sa = o.shippingAddress || {};
  const status = ORDER_STATUS[o.status] || "pending";
  orderStatuses[`${o.status} → ${status}`] = (orderStatuses[`${o.status} → ${status}`] || 0) + 1;
  if (!ORDER_STATUS[o.status]) warn(`Order ${o._id}: unknown status "${o.status}" mapped to "pending".`);
  if (!PAYMENT_METHOD[o.paymentMethod]) warn(`Order ${o._id}: unknown payment method "${o.paymentMethod}" mapped to "cod".`);

  out.Order.push({
    _id: o._id,
    user: o.user || undefined,
    shipping: {
      name: [sa.firstName, sa.lastName].filter(Boolean).join(" "),
      phone: sa.phoneNumber || "",
      city: sa.city || "",
      address: [sa.address1, sa.address2, sa.state, sa.zipCode, sa.country].filter(Boolean).join(", "),
    },
    items,
    subtotal,
    discount,
    tax,
    shipping_charge: shipping,
    total_amount: total,
    ...(o.couponApplied ? { coupon: { code: o.couponApplied, discount_amount: discount } } : {}),
    payment_method: PAYMENT_METHOD[o.paymentMethod] || "cod",
    payment_status: o.isPaid ? "paid" : "pending",
    order_status: status,
    order_number: `LEG-${String(o._id).slice(-8).toUpperCase()}`,
    // Original values, kept for reference / audits.
    legacy: {
      currency: "USD",
      total: o.total,
      status: o.status,
      paymentMethod: o.paymentMethod,
      paidAt: o.paidAt || null,
      deliveredAt: o.deliveredAt || null,
      products: (o.products || []).map((it) => ({ name: it.name, image: it.image, size: it.size, qty: it.qty, price: it.price })),
    },
    createdAt: o.createdAt || createdFromId(o._id),
    updatedAt: o.updatedAt || new Date(),
  });
}

// --- coupons ------------------------------------------------------------------
for (const c of legacy.coupons) {
  const code = c.coupon || c.code;
  if (!code) {
    warn(`Coupon ${c._id} has no code — skipped.`);
    continue;
  }
  const fixed = c.type === "AMOUNT";
  const value = Number(c.discount ?? c.value) || 0;
  const expires = c.endAt || c.endDate;
  if (!expires) warn(`Coupon ${code} had no end date — set to expire in 1 year.`);
  out.Coupon.push({
    _id: c._id,
    code: String(code).toUpperCase(),
    discount_type: fixed ? "fixed" : "percentage",
    discount_value: fixed ? wholeMoney(value) : value,
    max_discount: c.maxDiscount ? wholeMoney(c.maxDiscount) : 0,
    minimum_order_amount: c.minOrder ? wholeMoney(c.minOrder) : 0,
    expires_at: expires || new Date(Date.now() + 365 * 864e5),
    usage_limit: c.usageLimit ?? 0,
    used_count: c.usedCount ?? 0,
    per_user_limit: c.perUserLimit ?? 1,
    used_by: [],
    is_active: c.isActive !== false,
    description: c.description || "",
    createdAt: c.createdAt || createdFromId(c._id),
    updatedAt: c.updatedAt || new Date(),
  });
}

report.skipped.carts = `${legacy.carts} (temporary shopping carts)`;
report.skipped.banners = `${legacy.banners} (the new home page has no banner slots)`;
report.skipped.deliveryrules = `${legacy.deliveryrules} (USD per-country fees — set EGP delivery zones in Admin → Settings)`;

// ----------------------------- report -----------------------------------------
console.log(`\nLegacy  : ${SOURCE_DB}  (read-only)`);
console.log(`Target  : ${TARGET_DB}`);
console.log(`Prices  : ${PRICE_MODE === "eg" ? "Egypt price (falls back to base)" : "base price"} × ${rate}${RATE === null ? "   ⚠ no --rate given, showing USD numbers unconverted" : " (USD → EGP)"}`);
console.log(`Mode    : ${APPLY ? "APPLY — writing" : "DRY RUN — nothing is written"}\n`);

console.log("Products:");
console.table(productReport);
console.log("Orders by status:");
console.table(orderStatuses);

console.log("Documents to write:");
console.table(Object.fromEntries(Object.entries(out).map(([m, docs]) => [`${m} → ${collName(m)}`, docs.length])));

console.log("Not migrated:");
for (const [k, v] of Object.entries(report.skipped)) console.log(`  • ${k}: ${v}`);
if (report.warnings.length) {
  console.log("\nWarnings:");
  report.warnings.forEach((w) => console.log(`  ⚠ ${w}`));
}

// ----------------------------- write ------------------------------------------
if (APPLY) {
  console.log("");
  for (const [model, docs] of Object.entries(out)) {
    if (!docs.length) continue;
    const coll = dst.db.collection(collName(model));
    const res = await coll.bulkWrite(
      docs.map((d) => ({ replaceOne: { filter: { _id: d._id }, replacement: d, upsert: true } })),
      { ordered: false },
    );
    console.log(`  ✓ ${collName(model).padEnd(16)} ${res.upsertedCount} new, ${res.modifiedCount} updated`);
  }
  console.log(`\nDone. Point the new site at it with DB_NAME=${TARGET_DB}.\n`);
} else {
  console.log(`\nDry run only. Re-run with --rate=<USD→EGP> --apply to write to "${TARGET_DB}".\n`);
}

await src.close();
await dst.close();
