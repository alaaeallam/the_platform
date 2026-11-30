"use client";

import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { berwazColors } from "../theme";

const OTHER_AREA = "__other__";

function FieldLabel({ children }) {
  return (
    <Typography
      component="span"
      sx={{ fontSize: 10.5, letterSpacing: "0.16em", textTransform: "uppercase", color: berwazColors.muted }}
    >
      {children}
    </Typography>
  );
}

function TextInput({ value, onChange, placeholder, error }) {
  return (
    <Box
      component="input"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      sx={{
        height: 50,
        border: `1px solid ${error ? "#C0405A" : berwazColors.border}`,
        borderRadius: "14px",
        background: berwazColors.paper,
        padding: "0 16px",
        fontSize: 14,
        color: berwazColors.ink,
        outline: "none",
        fontFamily: "inherit",
        "&:focus": { borderColor: "#C79BA9" },
      }}
    />
  );
}

export default function CheckoutForm({ t, values, onChange, errors, deliveryZones = [], lang }) {
  const matchedZone = deliveryZones.find(
    (z) => z.name_en === values.city || z.name_ar === values.city
  );
  const [otherMode, setOtherMode] = useState(
    () => Boolean(values.city) && !matchedZone && deliveryZones.length > 0
  );

  const zoneLabel = (z) => (lang === "ar" && z.name_ar ? z.name_ar : z.name_en);

  const handleZoneSelect = (e) => {
    const val = e.target.value;
    if (val === OTHER_AREA) {
      setOtherMode(true);
      onChange("city", "");
    } else {
      setOtherMode(false);
      onChange("city", val);
    }
  };

  return (
    <Box sx={{ padding: "0 22px", display: "flex", flexDirection: "column", gap: "14px" }}>
      <Box component="label" sx={{ display: "flex", flexDirection: "column", gap: "7px" }}>
        <FieldLabel>{t.name}</FieldLabel>
        <TextInput
          value={values.name}
          onChange={(e) => onChange("name", e.target.value)}
          placeholder={t.namePh}
          error={errors?.name}
        />
      </Box>

      <Box component="label" sx={{ display: "flex", flexDirection: "column", gap: "7px" }}>
        <FieldLabel>{t.phone}</FieldLabel>
        <TextInput
          value={values.phone}
          onChange={(e) => onChange("phone", e.target.value)}
          placeholder={t.phonePh}
          error={errors?.phone}
        />
      </Box>

      {deliveryZones.length > 0 && (
        <Box component="label" sx={{ display: "flex", flexDirection: "column", gap: "7px" }}>
          <FieldLabel>{t.area}</FieldLabel>
          <Box
            component="select"
            value={otherMode ? OTHER_AREA : matchedZone ? values.city : ""}
            onChange={handleZoneSelect}
            sx={{
              height: 50,
              border: `1px solid ${errors?.city && !otherMode ? "#C0405A" : berwazColors.border}`,
              borderRadius: "14px",
              background: berwazColors.paper,
              padding: "0 16px",
              fontSize: 14,
              color: berwazColors.ink,
              outline: "none",
              fontFamily: "inherit",
              appearance: "none",
              WebkitAppearance: "none",
              "&:focus": { borderColor: "#C79BA9" },
            }}
          >
            <option value="" disabled>
              {t.areaPh}
            </option>
            {deliveryZones.map((z) => (
              <option key={z.name_en} value={z.name_en}>
                {zoneLabel(z)} — {z.fee} EGP
              </option>
            ))}
            <option value={OTHER_AREA}>{t.areaOther}</option>
          </Box>
        </Box>
      )}

      {(otherMode || deliveryZones.length === 0) && (
        <Box component="label" sx={{ display: "flex", flexDirection: "column", gap: "7px" }}>
          <FieldLabel>{t.city}</FieldLabel>
          <TextInput
            value={values.city}
            onChange={(e) => onChange("city", e.target.value)}
            placeholder={t.cityPh}
            error={errors?.city}
          />
        </Box>
      )}

      <Box component="label" sx={{ display: "flex", flexDirection: "column", gap: "7px" }}>
        <FieldLabel>{t.address}</FieldLabel>
        <TextInput
          value={values.address}
          onChange={(e) => onChange("address", e.target.value)}
          placeholder={t.addressPh}
          error={errors?.address}
        />
      </Box>
    </Box>
  );
}
