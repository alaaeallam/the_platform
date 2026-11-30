"use client";

import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c, displayFont, ui } from "../theme";
import { useWhatsappHref } from "../useWhatsapp";

export default function About() {
  const { t } = useLocale();
  const bz = t.bz;
  const href = useWhatsappHref(bz.aboutCta);

  return (
    <Box component="section" id="about" sx={{ background: c.sand, borderTop: `2px solid ${c.ink}`, borderBottom: `2px solid ${c.ink}`, scrollMarginTop: "100px" }}>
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
        <Box
          sx={{
            flex: { xs: "0 0 auto", md: "1 1 380px" },
            width: "100%",
            maxWidth: 460,
            aspectRatio: "4 / 5",
            border: `2px solid ${c.ink}`,
            background: c.white,
            boxShadow: `10px 10px 0 ${c.ink}`,
            display: "grid",
            placeItems: "center",
            overflow: "hidden",
          }}
        >
          <Box component="img" src="/images/berwaz/emblem.jpg" alt="Berwaz by Rania Maged" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
        </Box>
        <Box sx={{ flex: { xs: "0 0 auto", md: "1 1 480px" }, minWidth: 0, display: "flex", flexDirection: "column", gap: "24px" }}>
          <Box component="p" sx={ui.eyebrow}>{bz.aboutEyebrow}</Box>
          <Box component="h2" sx={ui.h2}>{bz.aboutName}</Box>
          <Box component="p" sx={{ m: 0, fontFamily: displayFont, fontStyle: "italic", fontSize: { xs: 24, md: 30 }, lineHeight: 1.3, color: c.rust }}>
            {bz.aboutQuote}
          </Box>
          <Box component="p" sx={{ m: 0, fontSize: { xs: 16, md: 18 }, lineHeight: 1.65, color: c.body }}>{bz.aboutBody}</Box>
          {href && (
            <Box component="a" href={href} target="_blank" rel="noopener noreferrer" sx={{ fontWeight: 700, fontSize: 16, color: c.ink }}>
              {bz.aboutCta}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
