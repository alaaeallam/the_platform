"use client";

import { Box } from "@mui/material";
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";

import { fetchTags } from "@/slice/tagSlice";
import { fetchBrands } from "@/slice/brandSlice";
import { useLocale } from "@/context/LocaleContext";

import { FieldCard, PillSelect, Chip } from "./productFormUI";
import CategorySelector from "./CategorySelector";

const ProductSidebar = ({ formData, setFormData }) => {
  const dispatch = useDispatch();
  const { t } = useLocale();
  const a = t.admin.productForm;

  const { list: tags = [] } = useSelector((state) => state.tags);
  const { list: brands = [] } = useSelector((state) => state.brands);

  useEffect(() => {
    dispatch(fetchTags());
    dispatch(fetchBrands());
  }, [dispatch]);

  const toggleTag = (tagId) => {
    const current = formData.tag_id || [];
    const updated = current.includes(tagId) ? current.filter((id) => id !== tagId) : [...current, tagId];
    setFormData((prev) => ({ ...prev, tag_id: updated }));
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "18px" }}>
      {/* BRAND */}
      <FieldCard label={a.brand}>
        <PillSelect
          value={formData.brand_id || ""}
          onChange={(e) => setFormData((prev) => ({ ...prev, brand_id: e.target.value }))}
          placeholder={a.selectBrand}
        >
          {brands.map((brand) => (
            <option key={brand._id} value={brand._id}>
              {brand.name}
            </option>
          ))}
        </PillSelect>
      </FieldCard>

      {/* TAGS */}
      <FieldCard label={a.tags}>
        <Box sx={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          {tags.map((tag) => (
            <Chip key={tag._id} selected={(formData.tag_id || []).includes(tag._id)} onClick={() => toggleTag(tag._id)}>
              {tag.name}
            </Chip>
          ))}
        </Box>
      </FieldCard>

      {/* CATEGORIES */}
      <FieldCard label={a.categories}>
        <CategorySelector
          value={formData.category || []}
          onChange={(val) => setFormData((prev) => ({ ...prev, category: val }))}
        />
      </FieldCard>
    </Box>
  );
};

export default ProductSidebar;
