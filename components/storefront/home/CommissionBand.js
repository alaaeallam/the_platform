"use client";

import Link from "next/link";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "../theme";
import { useWhatsappHref } from "../useWhatsapp";

const STEP_COLORS = [c.orange, c.teal, c.magenta];

export default function CommissionBand() {
  const { t } = useLocale();
  const bz = t.bz;
  const href = useWhatsappHref(bz.commissionCta);
  const external = Boolean(href);

  return (
    <Box component="section" sx={{ background: c.ink, color: c.bg }}>
      <Box
        sx={{
          ...ui.container,
          py: { xs: "56px", md: "96px" },
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: { xs: "32px", md: "64px" },
          alignItems: "center",
        }}
      >
        <Box sx={{ flex: { xs: "0 0 auto", md: "1 1 420px" }, minWidth: 0, width: "100%", display: "flex", gap: "16px", height: { xs: 280, md: 480 } }}>
          <Box sx={{ flex: 1, border: `3px solid ${c.bg}`, overflow: "hidden", ...ui.arch }}>
            <Box component="img" src="/images/berwaz/woman.jpg" alt="Detail of a painted woman's face with violet eyeshadow and pink cheeks" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </Box>
          <Box sx={{ flex: 1, border: `3px solid ${c.bg}`, overflow: "hidden", mt: { xs: "40px", md: "64px" }, ...ui.arch }}>
            <Box component="img" src="/images/berwaz/man.jpg" alt="Detail of a painted man with a curled moustache and fez" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          </Box>
        </Box>

        <Box sx={{ flex: { xs: "0 0 auto", md: "1 1 460px" }, minWidth: 0, display: "flex", flexDirection: "column", gap: { xs: "20px", md: "28px" } }}>
          <Box component="p" sx={{ ...ui.eyebrow, color: c.yellow }}>{bz.commissionEyebrow}</Box>
          <Box component="h2" sx={{ ...ui.h2, fontSize: { xs: 40, md: 64 } }}>{bz.commissionTitle}</Box>
          <Box component="p" sx={{ m: 0, fontSize: { xs: 16, md: 18 }, lineHeight: 1.6, color: c.onDark }}>{bz.commissionBody}</Box>
          <Box component="ol" sx={{ m: 0, p: 0, listStyle: "none", borderTop: `1px solid ${c.lineDark}` }}>
            {bz.commissionSteps.map((s, i) => (
              <Box component="li" key={s.k} sx={{ display: "flex", gap: "20px", alignItems: "baseline", py: "18px", borderBottom: `1px solid ${c.lineDark}` }}>
                <Box component="span" sx={{ fontFamily: displayFont, fontSize: 32, color: STEP_COLORS[i], width: 32, flex: "0 0 auto" }}>{i + 1}</Box>
                <Box component="span" sx={{ fontSize: { xs: 15, md: 17 } }}>
                  <strong>{s.k}</strong> — {s.v}
                </Box>
              </Box>
            ))}
          </Box>
          <Box sx={{ display: "flex", gap: "16px", flexWrap: "wrap", alignItems: "center" }}>
            <Box
              component={external ? "a" : Link}
              href={href || "/category"}
              target={external ? "_blank" : undefined}
              rel={external ? "noopener noreferrer" : undefined}
              sx={{ ...ui.btnPrimary, background: c.yellow, color: c.ink, borderColor: c.yellow, width: { xs: "100%", sm: "auto" }, "&:hover": { background: c.bg, borderColor: c.bg, color: c.ink } }}
            >
              {bz.commissionCta}
            </Box>
            {external && <Box component="span" sx={{ fontSize: 15, color: c.onDark }}>{bz.commissionNote}</Box>}
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
