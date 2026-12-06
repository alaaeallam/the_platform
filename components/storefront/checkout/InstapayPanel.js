"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import { berwazColors as c, displayFont } from "../theme";
import { formatMoney } from "../money";

// Shrinks a photo/screenshot to a JPEG data URL (≤1600px) so it uploads fast
// and stays well under the request size limit.
export async function compressImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const scale = Math.min(1, 1600 / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    let q = 0.85;
    let data = canvas.toDataURL("image/jpeg", q);
    while (data.length > 2_500_000 && q > 0.4) {
      q -= 0.15;
      data = canvas.toDataURL("image/jpeg", q);
    }
    return data;
  } finally {
    URL.revokeObjectURL(url);
  }
}

// Only phones/tablets get the "open the app" button; computers scan the QR.
const touchOnly = { display: "none", "@media (hover: none) and (pointer: coarse)": { display: "inline-flex" } };

export default function InstapayPanel({ t, total, handle, qr, link, proof, onProof, error }) {
  const ip = t.ip;
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(""); // "handle" | "amount"

  const copy = async (text, what) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      setTimeout(() => setCopied(""), 2500);
    } catch {}
  };

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/^image\//.test(file.type)) return onProof(null, "bad");
    setBusy(true);
    try {
      onProof({ data: await compressImage(file), name: file.name });
    } catch {
      onProof(null, "bad");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Box
      sx={{
        border: `2px solid ${error ? c.magenta : c.ink}`,
        background: c.white,
        boxShadow: `4px 4px 0 ${c.ink}`,
        p: { xs: "18px", sm: "22px" },
        display: "grid",
        gridTemplateColumns: { xs: "1fr", sm: qr ? "auto minmax(0,1fr)" : "1fr" },
        gap: "22px",
        alignItems: "start",
      }}
    >
      {qr && (
        <Box sx={{ justifySelf: { xs: "center", sm: "start" }, border: `2px solid ${c.ink}`, p: "8px", background: "#fff" }}>
          <Box component="img" src={qr} alt="InstaPay QR" sx={{ width: { xs: 180, sm: 170 }, height: "auto", display: "block" }} />
        </Box>
      )}
      <Box sx={{ display: "flex", flexDirection: "column", gap: "16px", minWidth: 0 }}>
        {link && (
          <Box
            component="a"
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => copy(String(total), "amount")}
            sx={{ ...touchOnly, alignItems: "center", justifyContent: "center", gap: "10px", background: "#4B2A84", color: "#fff", border: `2px solid ${c.ink}`, boxShadow: `4px 4px 0 ${c.ink}`, p: "14px 18px", fontWeight: 700, fontSize: 16, textDecoration: "none" }}
          >
            {ip.openApp}
          </Box>
        )}
        {link && copied === "amount" && (
          <Box sx={{ ...touchOnly, fontSize: 14, fontWeight: 700, color: c.ink }}>✓ {ip.amountCopied(formatMoney(total))}</Box>
        )}

        <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
          {ip.steps.map((s, i) => (
            <Box component="li" key={i} sx={{ display: "flex", gap: "10px", fontSize: 15, lineHeight: 1.5 }}>
              <Box component="span" sx={{ fontFamily: displayFont, fontSize: 20, color: c.orange, minWidth: 14, lineHeight: 1.2 }}>{i + 1}</Box>
              <span>{s}</span>
            </Box>
          ))}
        </Box>

        {handle && (
          <Box sx={{ display: "flex", alignItems: "center", gap: "12px", flexWrap: "wrap" }}>
            <Box component="span" dir="ltr" sx={{ fontSize: 16, fontWeight: 700, wordBreak: "break-all" }}>{handle}</Box>
            <Box component="button" type="button" onClick={() => copy(handle, "handle")} sx={{ background: c.white, border: `2px solid ${c.ink}`, p: "4px 12px", font: "inherit", fontSize: 13, fontWeight: 700, color: c.ink, cursor: "pointer" }}>
              {copied === "handle" ? ip.copied : ip.copy}
            </Box>
          </Box>
        )}

        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", borderTop: `2px solid ${c.ink}`, pt: "12px" }}>
          <Box component="span" sx={{ fontSize: 14, fontWeight: 700 }}>{ip.amount}</Box>
          <Box component="span" sx={{ fontFamily: displayFont, fontSize: 28 }}>{formatMoney(total)}</Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: "14px", flexWrap: "wrap" }}>
          {proof && <Box component="img" src={proof.data} alt={ip.attached} sx={{ width: 52, height: 78, objectFit: "cover", border: `2px solid ${c.ink}` }} />}
          <Box
            component="label"
            sx={{ display: "inline-flex", alignItems: "center", gap: "8px", background: proof ? c.white : c.ink, color: proof ? c.ink : c.white, border: `2px solid ${c.ink}`, p: "12px 18px", fontWeight: 700, fontSize: 15, cursor: busy ? "wait" : "pointer" }}
          >
            {busy ? "…" : proof ? ip.change : ip.attach}
            <Box component="input" type="file" accept="image/*" hidden onChange={pick} />
          </Box>
          {proof && <Box component="span" sx={{ fontSize: 14, fontWeight: 700 }}>✓ {ip.attached}</Box>}
        </Box>
        {error && (
          <Box role="alert" sx={{ fontSize: 13, fontWeight: 700, color: c.magenta }}>{error === "bad" ? ip.bad : ip.need}</Box>
        )}
        <Box component="span" sx={{ fontSize: 13.5, color: c.body, lineHeight: 1.6 }}>{ip.note}</Box>
      </Box>
    </Box>
  );
}
