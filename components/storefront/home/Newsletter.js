"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "../theme";

export default function Newsletter() {
  const { t, lang } = useLocale();
  const bz = t.bz;
  const [email, setEmail] = useState("");
  const [state, setState] = useState("idle"); // idle | sending | done | error

  const submit = async (e) => {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, lang }),
      });
      setState(res.ok ? "done" : "error");
      if (res.ok) setEmail("");
    } catch {
      setState("error");
    }
  };

  return (
    <Box
      component="section"
      sx={{
        ...ui.container,
        py: { xs: "56px", md: "88px" },
        display: "flex",
        flexDirection: { xs: "column", md: "row" },
        gap: { xs: "24px", md: "40px" },
        alignItems: { md: "center" },
        justifyContent: "space-between",
      }}
    >
      <Box sx={{ flex: { xs: "0 0 auto", md: "1 1 420px" }, minWidth: 0, display: "flex", flexDirection: "column", gap: "12px" }}>
        <Box component="h2" sx={{ m: 0, fontFamily: displayFont, fontWeight: 400, fontSize: { xs: 36, md: 48 }, lineHeight: 1 }}>{bz.newsTitle}</Box>
        <Box component="p" sx={{ m: 0, fontSize: 17, color: c.body, lineHeight: 1.6 }}>{bz.newsBody}</Box>
      </Box>
      <Box component="form" onSubmit={submit} sx={{ flex: { xs: "0 0 auto", md: "1 1 460px" }, minWidth: 0, display: "flex", flexDirection: "column", gap: "10px" }}>
        <Box component="label" htmlFor="bz-email" sx={{ fontSize: 14, fontWeight: 700 }}>{bz.newsLabel}</Box>
        <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, border: { sm: `2px solid ${c.ink}` }, background: { sm: c.white }, gap: { xs: "10px", sm: 0 } }}>
          <Box
            component="input"
            id="bz-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (state !== "idle") setState("idle");
            }}
            placeholder={bz.newsPh}
            dir="ltr"
            sx={{ flex: 1, minWidth: 0, border: { xs: `2px solid ${c.ink}`, sm: 0 }, p: "16px 18px", font: "inherit", fontSize: 16, background: c.white, color: c.ink, outline: "none", "&:focus-visible": { outline: `3px solid ${c.yellow}`, outlineOffset: "-3px" } }}
          />
          <Box
            component="button"
            type="submit"
            disabled={state === "sending"}
            sx={{ border: 0, borderInlineStart: { sm: `2px solid ${c.ink}` }, background: c.ink, color: c.bg, font: "inherit", fontWeight: 700, fontSize: 15, px: "28px", cursor: "pointer", minHeight: 52, opacity: state === "sending" ? 0.7 : 1 }}
          >
            {bz.newsBtn}
          </Box>
        </Box>
        <Box component="span" role="status" sx={{ fontSize: 13, color: state === "error" ? c.magenta : state === "done" ? "#2E7D4F" : c.muted, fontWeight: state === "idle" ? 400 : 700 }}>
          {state === "done" ? bz.newsThanks : state === "error" ? bz.newsError : bz.newsLegal}
        </Box>
      </Box>
    </Box>
  );
}
