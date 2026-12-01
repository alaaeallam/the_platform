"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import { berwazColors as c } from "../theme";

/**
 * Coupon entry for the checkout summary.
 * `applied` is { code, discount } or null; `onApply(code)` returns a promise
 * that resolves to an error message (string) or null on success.
 */
export default function CouponBox({ applied, onApply, onRemove, busy }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const submit = async () => {
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Please enter a coupon code");
      return;
    }
    setError("");
    const err = await onApply(trimmed);
    if (err) setError(err);
    else setCode("");
  };

  if (applied) {
    return (
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", border: `2px dashed ${c.teal}`, background: c.bg, p: "10px 12px" }}>
        <Box sx={{ minWidth: 0 }}>
          <Box sx={{ fontSize: 12, color: c.muted, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>Coupon applied</Box>
          <Box sx={{ fontWeight: 700, fontSize: 15, letterSpacing: "0.04em", overflowWrap: "anywhere" }}>{applied.code}</Box>
        </Box>
        <Box component="button" type="button" onClick={onRemove} sx={{ border: 0, background: "none", p: 0, cursor: "pointer", fontWeight: 700, fontSize: 14, color: c.ink, textDecoration: "underline" }}>
          Remove
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      <Box component="label" htmlFor="coupon-code" sx={{ fontSize: 14, fontWeight: 700, color: c.ink }}>Have a coupon?</Box>
      <Box sx={{ display: "flex", gap: "8px" }}>
        <Box
          component="input"
          id="coupon-code"
          value={code}
          onChange={(e) => { setCode(e.target.value); if (error) setError(""); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }}
          placeholder="Enter code"
          autoComplete="off"
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? "coupon-error" : undefined}
          sx={{ flex: 1, minWidth: 0, height: 44, px: "12px", border: `2px solid ${error ? c.magenta : c.ink}`, background: c.white, fontSize: 15, fontFamily: "inherit", textTransform: "uppercase", color: c.ink, outline: "none", "&:focus": { boxShadow: `3px 3px 0 ${c.ink}` } }}
        />
        <Box
          component="button"
          type="button"
          onClick={submit}
          disabled={busy}
          sx={{ height: 44, px: "16px", border: `2px solid ${c.ink}`, background: c.ink, color: c.bg, fontWeight: 700, fontSize: 14, cursor: "pointer", whiteSpace: "nowrap", opacity: busy ? 0.7 : 1, "&:disabled": { cursor: "default" } }}
        >
          {busy ? "Checking…" : "Apply"}
        </Box>
      </Box>
      {error && (
        <Box id="coupon-error" role="alert" sx={{ fontSize: 13, color: c.magenta, fontWeight: 700 }}>{error}</Box>
      )}
    </Box>
  );
}
