"use client";

import { useEffect, useState } from "react";
import { Box, Typography } from "@mui/material";

import { useDispatch, useSelector } from "react-redux";
import { fetchAttributes } from "@/slice/attributeSlice";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";

import { Chip, FieldLabel, PillInput } from "./productFormUI";

const AttributeSelector = ({ onChange, value }) => {
  const dispatch = useDispatch();
  const { t } = useLocale();
  const a = t.admin.productForm;

  const { list: attributes = [] } = useSelector((state) => state.attributes);

  const [selectedAttrIds, setSelectedAttrIds] = useState([]);
  const [selectedValues, setSelectedValues] = useState({});
  const [customValues, setCustomValues] = useState({});

  // 🔥 FETCH ATTRIBUTES
  useEffect(() => {
    dispatch(fetchAttributes());
  }, [dispatch]);

  // 🔥 PREFILL
  useEffect(() => {
    if (value) {
      setSelectedAttrIds(value.attributeIds || []);
      setSelectedValues(value.selectedAttributes || {});
      setCustomValues(value.customAttributes || {});
    }
  }, [value]);

  // ================= ATTRIBUTE TOGGLE =================
  const toggleAttribute = (attrId) => {
    const isSelected = selectedAttrIds.includes(attrId);
    const updated = isSelected
      ? selectedAttrIds.filter((id) => id !== attrId)
      : [...selectedAttrIds, attrId];

    setSelectedAttrIds(updated);

    onChange({
      attributeIds: updated,
      selectedAttributes: selectedValues,
      customAttributes: customValues,
    });
  };

  // ================= VALUE TOGGLE (select/color) =================
  const toggleValue = (attrId, val) => {
    const key = attrId.toString();
    const current = selectedValues[key] || [];
    const updated = {
      ...selectedValues,
      [key]: current.includes(val) ? current.filter((v) => v !== val) : [...current, val],
    };

    setSelectedValues(updated);

    onChange({
      attributeIds: selectedAttrIds,
      selectedAttributes: updated,
      customAttributes: customValues,
    });
  };

  // ================= TEXT / NUMBER =================
  const handleCustom = (attrId, val) => {
    const updated = {
      ...customValues,
      [attrId.toString()]: val,
    };

    setCustomValues(updated);

    onChange({
      attributeIds: selectedAttrIds,
      selectedAttributes: selectedValues,
      customAttributes: updated,
    });
  };

  if (!attributes.length) {
    return (
      <Typography sx={{ fontSize: 12.5, color: berwazColors.muted }}>{a.noAttributes}</Typography>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      {/* STEP 1: SELECT ATTRIBUTES */}
      <Box>
        <FieldLabel>{a.selectAttributes}</FieldLabel>
        <Box sx={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" }}>
          {attributes.map((attr) => (
            <Chip key={attr._id} selected={selectedAttrIds.includes(attr._id)} onClick={() => toggleAttribute(attr._id)}>
              {attr.name}
            </Chip>
          ))}
        </Box>
      </Box>

      {/* STEP 2: VALUES FOR SELECTED ATTRIBUTES */}
      {attributes
        .filter((attr) => selectedAttrIds.includes(attr._id))
        .map((attr) => (
          <Box key={attr._id}>
            <FieldLabel>{attr.name}</FieldLabel>

            {(attr.type === "select" || attr.type === "color" || attr.values?.some((v) => v?.value)) && (
              <Box sx={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "8px" }}>
                {attr.values.map((v) => (
                  <Chip
                    key={v.value}
                    selected={selectedValues[attr._id.toString()]?.includes(v.value) || false}
                    onClick={() => toggleValue(attr._id, v.value)}
                  >
                    {v.label}
                  </Chip>
                ))}
              </Box>
            )}

            {(attr.type === "text" || attr.type === "number") && !attr.values?.some((v) => v?.value) && (
              <Box sx={{ marginTop: "8px", maxWidth: 260 }}>
                <PillInput
                  type={attr.type === "number" ? "number" : "text"}
                  placeholder={`${a.selectAttributes} ${attr.name}`}
                  value={customValues[attr._id.toString()] || ""}
                  onChange={(e) => handleCustom(attr._id, e.target.value)}
                />
              </Box>
            )}
          </Box>
        ))}
    </Box>
  );
};

export default AttributeSelector;
