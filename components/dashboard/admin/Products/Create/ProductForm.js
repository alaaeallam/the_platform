"use client";

import { useState, useEffect } from "react";
import { Box } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useRouter } from "next/navigation";
import { marked } from "marked";

import { createProduct } from "@/slice/productSlice";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";

import RichTextEditor from "@/components/form/RichTextEditor";
import FormFileUpload from "@/components/form/FormFileUpload";
import AttributeSelector from "./AttributeSelector";
import { FieldCard, FieldLabel, PillInput, PillSelect } from "./productFormUI";
import { editorStyles } from "./productFormStyles";
import { runAi } from "@/ai/Ai";

// ================= HELPERS =================
const slugify = (text = "") =>
  text
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");

const generateSKU = (name = "") =>
  name
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, 6);

// ================= COMPONENT =================
const ProductForm = ({ formData, setFormData, onSubmit, isEdit = false }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.products);
  const router = useRouter();
  const { t } = useLocale();
  const a = t.admin.productForm;

  const [attributeData, setAttributeData] = useState({
    attributeIds: formData.attributes || [],
    selectedAttributes: formData.attributeValues || {},
    customAttributes: formData.customAttributes || {},
  });

  const [shortDesc, setShortDesc] = useState("");
  const [description, setDescription] = useState("");

  // ================= PREFILL FOR EDIT =================
  // Once per loaded product — re-running on every formData change would
  // overwrite attributes / descriptions the admin is still editing.
  const loadedId = formData._id;
  useEffect(() => {
    if (isEdit && loadedId) {
      setAttributeData({
        attributeIds: formData.attributes || [],
        selectedAttributes: formData.attributeValues || {},
        customAttributes: formData.customAttributes || {},
      });
      setShortDesc(formData.short_description || "");
      setDescription(formData.description || "");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEdit, loadedId]);

  // ================= HANDLE INPUT =================
  const handleField = (name) => (e) => {
    const value = e.target.value;

    if (name === "name") {
      setFormData((prev) => ({
        ...prev,
        name: value,
        slug: slugify(value),
        sku: generateSKU(value),
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }
  };

  const handleFileChange = (imageIds) => {
    setFormData((prev) => ({
      ...prev,
      images: imageIds,
    }));
  };

  // ================= AI =================
  const generateAI = async (type) => {
    const prompt =
      type === "short"
        ? `Write a short product description for ${formData.name}`
        : `Write a detailed product description for ${formData.name}`;

    const res = await runAi(prompt);
    const formatted = marked.parse(res);

    if (type === "short") setShortDesc(formatted);
    else setDescription(formatted);
  };

  // ================= SUBMIT =================
  const handleSubmit = async () => {
    try {
      const payload = {
        name: formData.name,
        slug: formData.slug || formData.name?.toLowerCase().replace(/\s+/g, "-"),

        price: formData.price,
        special_price: formData.special_price,

        sku: formData.sku,
        qty: formData.qty,
        manage_stock: true,
        in_stock: formData.qty > 0,
        status: formData.status,

        short_description: shortDesc,
        description,

        media: (formData.images || []).map((img) => img?._id || img).filter(Boolean),

        brand_id: formData.brand_id,
        category: formData.category,
        tag_id: formData.tag_id,

        attributes: attributeData.attributeIds,
        attributeValues: attributeData.selectedAttributes,
        customAttributes: attributeData.customAttributes,
      };

      if (onSubmit) {
        onSubmit(payload);
        return;
      }

      await dispatch(createProduct(payload)).unwrap();
      router.push(`/dashboard/admin/products/list`);
    } catch (err) {
      console.log("❌ Error:", err);
    }
  };

  const statusOptions = [
    { value: "draft", label: a.statusDraft },
    { value: "active", label: a.statusActive },
    { value: "inactive", label: a.statusInactive },
  ];

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* PRODUCT INFO */}
      <FieldCard label={a.info}>
        <Box>
          <FieldLabel>{a.name}</FieldLabel>
          <Box sx={{ marginTop: "6px" }}>
            <PillInput value={formData.name || ""} onChange={handleField("name")} />
          </Box>
        </Box>
        <Box>
          <FieldLabel>{a.slug}</FieldLabel>
          <Box sx={{ marginTop: "6px" }}>
            <PillInput value={formData.slug || ""} onChange={handleField("slug")} />
          </Box>
        </Box>
      </FieldCard>

      {/* PRICING & INVENTORY */}
      <FieldCard label={a.pricing}>
        <Box
          sx={{
            display: "grid",
            gap: "14px",
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, minmax(0,1fr))" },
          }}
        >
          <Box>
            <FieldLabel>{a.price}</FieldLabel>
            <Box sx={{ marginTop: "6px" }}>
              <PillInput type="number" value={formData.price || ""} onChange={handleField("price")} suffix="EGP" />
            </Box>
          </Box>
          <Box>
            <FieldLabel>{a.specialPrice}</FieldLabel>
            <Box sx={{ marginTop: "6px" }}>
              <PillInput type="number" value={formData.special_price || ""} onChange={handleField("special_price")} suffix="EGP" />
            </Box>
          </Box>
          <Box>
            <FieldLabel>{a.sku}</FieldLabel>
            <Box sx={{ marginTop: "6px" }}>
              <PillInput value={formData.sku || ""} onChange={handleField("sku")} />
            </Box>
          </Box>
          <Box>
            <FieldLabel>{a.qty}</FieldLabel>
            <Box sx={{ marginTop: "6px" }}>
              <PillInput type="number" value={formData.qty || ""} onChange={handleField("qty")} />
            </Box>
          </Box>
        </Box>
      </FieldCard>

      {/* DESCRIPTIONS */}
      <FieldCard label={a.shortDescription}>
        <RichTextEditor
          value={shortDesc}
          onChange={setShortDesc}
          showAI
          onGenerateAI={() => generateAI("short")}
          minHeight={140}
          styles={editorStyles}
        />
      </FieldCard>

      <FieldCard label={a.description}>
        <RichTextEditor
          value={description}
          onChange={setDescription}
          showAI
          onGenerateAI={() => generateAI("full")}
          minHeight={220}
          styles={editorStyles}
        />
      </FieldCard>

      {/* PHOTOS */}
      <FieldCard label={a.photos}>
        <FormFileUpload onChange={handleFileChange} value={formData.images} label={a.uploadHint} />
      </FieldCard>

      {/* ATTRIBUTES */}
      <FieldCard label={a.attributesTitle}>
        <AttributeSelector onChange={setAttributeData} value={attributeData} />
      </FieldCard>

      {/* STATUS + SUBMIT */}
      <FieldCard>
        <Box
          sx={{
            display: "flex",
            gap: "16px",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Box sx={{ minWidth: 180 }}>
            <FieldLabel>{a.status}</FieldLabel>
            <Box sx={{ marginTop: "6px" }}>
              <PillSelect value={formData.status || "draft"} onChange={handleField("status")}>
                {statusOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </PillSelect>
            </Box>
          </Box>

          <Box
            component="button"
            onClick={handleSubmit}
            disabled={loading}
            sx={{
              height: 46,
              padding: "0 28px",
              borderRadius: 0,
              border: "none",
              background: berwazColors.accent,
              color: berwazColors.paper,
              fontWeight: 700,
              fontSize: 13.5,
              cursor: loading ? "default" : "pointer",
              opacity: loading ? 0.7 : 1,
              fontFamily: "inherit",
              whiteSpace: "nowrap",
              "&:hover": { background: berwazColors.accentHover },
            }}
          >
            {loading
              ? isEdit
                ? a.updating
                : a.creating
              : isEdit
                ? a.updateSubmit
                : a.createSubmit}
          </Box>
        </Box>
      </FieldCard>
    </Box>
  );
};

export default ProductForm;
