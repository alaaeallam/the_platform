// Small helpers for bilingual DB content (Product.name/name_ar, Category.name/name_ar, etc.)
export function pickName(doc, lang) {
  if (!doc) return "";
  return (lang === "ar" && doc.name_ar) || doc.name || "";
}

export function pickDescription(doc, lang) {
  if (!doc) return "";
  return (lang === "ar" && doc.description_ar) || doc.description || "";
}
