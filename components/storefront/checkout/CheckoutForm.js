"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import { berwazColors as c } from "../theme";

const OTHER_AREA = "__other__";

const inputSx = (error) => ({
  height: 52,
  width: "100%",
  boxSizing: "border-box",
  border: `2px solid ${error ? c.magenta : c.ink}`,
  background: c.white,
  px: "16px",
  font: "inherit",
  fontSize: 16,
  color: c.ink,
  borderRadius: 0,
  outline: "none",
  "&:focus-visible": { boxShadow: `4px 4px 0 ${c.yellow}` },
  "&::placeholder": { color: "#A59A8E" },
});

function Field({ id, label, error, errorText, full, children }) {
  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "8px", gridColumn: full ? "1 / -1" : "auto" }}>
      <Box component="label" htmlFor={id} sx={{ fontSize: 14, fontWeight: 700 }}>{label}</Box>
      {children}
      {error && <Box id={`${id}-err`} sx={{ fontSize: 13, fontWeight: 700, color: c.magenta }}>{errorText}</Box>}
    </Box>
  );
}

export default function CheckoutForm({ t, values, onChange, errors, deliveryZones = [] }) {
  const matchedZone = deliveryZones.find((z) => z.name_en === values.city || z.name_ar === values.city);
  const [otherMode, setOtherMode] = useState(() => Boolean(values.city) && !matchedZone && deliveryZones.length > 0);
  const required = "This field is required";

  const handleZoneSelect = (e) => {
    const val = e.target.value;
    setOtherMode(val === OTHER_AREA);
    onChange("city", val === OTHER_AREA ? "" : val);
  };

  const text = (key, { label, placeholder, type = "text", autoComplete, full, inputMode }) => (
    <Field id={`co-${key}`} label={label} error={errors?.[key]} errorText={required} full={full}>
      <Box
        component="input"
        id={`co-${key}`}
        type={type}
        inputMode={inputMode}
        autoComplete={autoComplete}
        value={values[key]}
        onChange={(e) => onChange(key, e.target.value)}
        placeholder={placeholder}
        aria-invalid={errors?.[key] || undefined}
        aria-describedby={errors?.[key] ? `co-${key}-err` : undefined}
        sx={inputSx(errors?.[key])}
      />
    </Field>
  );

  return (
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: "20px" }}>
      {text("name", { label: t.name, placeholder: t.namePh, autoComplete: "name" })}
      {text("phone", { label: t.phone, placeholder: t.phonePh, type: "tel", inputMode: "tel", autoComplete: "tel" })}

      {deliveryZones.length > 0 && (
        <Field id="co-area" label={t.area} error={errors?.city && !otherMode} errorText={required} full>
          <Box sx={{ position: "relative" }}>
            <Box
              component="select"
              id="co-area"
              value={otherMode ? OTHER_AREA : matchedZone ? values.city : ""}
              onChange={handleZoneSelect}
              sx={{ ...inputSx(errors?.city && !otherMode), appearance: "none", WebkitAppearance: "none", pr: "44px", cursor: "pointer" }}
            >
              <option value="" disabled>{t.areaPh}</option>
              {deliveryZones.map((z) => (
                <option key={z.name_en} value={z.name_en}>
                  {z.name_en} — {z.fee} EGP
                </option>
              ))}
              <option value={OTHER_AREA}>{t.areaOther}</option>
            </Box>
            <Box aria-hidden sx={{ position: "absolute", right: 16, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", fontSize: 12 }}>▼</Box>
          </Box>
        </Field>
      )}

      {(otherMode || deliveryZones.length === 0) &&
        text("city", { label: t.city, placeholder: t.cityPh, autoComplete: "address-level2", full: deliveryZones.length > 0 })}

      {text("address", { label: t.address, placeholder: t.addressPh, autoComplete: "street-address", full: true })}
    </Box>
  );
}
