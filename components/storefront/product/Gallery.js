"use client";

import { useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import { berwazColors as c } from "../theme";
import { Badge } from "../ProductCard";

const SWIPE_THRESHOLD = 40;

export default function Gallery({ media = [], alt = "", badge }) {
  const images = media.filter((m) => m?.type === "image" && m?.url);
  const [active, setActive] = useState(0);
  const touchStartX = useRef(null);

  // reset when the variant (and therefore the media list) changes
  const key = images.map((m) => m.url).join("|");
  useEffect(() => setActive(0), [key]);

  const current = images[active];
  const goTo = (i) => {
    if (!images.length) return;
    setActive(((i % images.length) + images.length) % images.length);
  };

  const onTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const onTouchEnd = (e) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) >= SWIPE_THRESHOLD) goTo(active + (dx < 0 ? 1 : -1));
  };

  return (
    <Box sx={{ display: "flex", gap: "16px", alignItems: "flex-start" }}>
      {/* Thumbnails (desktop) */}
      {images.length > 1 && (
        <Box sx={{ display: { xs: "none", md: "flex" }, flexDirection: "column", gap: "12px", width: 88, flex: "0 0 auto" }}>
          {images.map((m, i) => (
            <Box
              key={m.url + i}
              component="button"
              onClick={() => goTo(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === active}
              sx={{
                p: 0,
                aspectRatio: "4 / 5",
                border: `2px solid ${c.ink}`,
                outline: i === active ? `3px solid ${c.ink}` : "none",
                outlineOffset: "2px",
                background: c.white,
                cursor: "pointer",
                overflow: "hidden",
                opacity: i === active ? 1 : 0.75,
                "&:hover": { opacity: 1 },
              }}
            >
              <Box component="img" src={m.url} alt="" sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
            </Box>
          ))}
        </Box>
      )}

      {/* Main image */}
      <Box sx={{ flex: 1, minWidth: 0, position: "relative", pr: { md: "14px" }, pb: { md: "14px" } }}>
        <Box
          aria-hidden
          sx={{ display: { xs: "none", md: "block" }, position: "absolute", insetInlineEnd: 0, top: -14, width: 70, height: 70, background: c.teal, clipPath: "polygon(0 0, 100% 0, 100% 100%)" }}
        />
        <Box
          onTouchStart={images.length > 1 ? onTouchStart : undefined}
          onTouchEnd={images.length > 1 ? onTouchEnd : undefined}
          sx={{
            position: "relative",
            aspectRatio: { xs: "1 / 1.05", md: "4 / 5" },
            border: { xs: 0, md: `3px solid ${c.ink}` },
            borderBottom: { xs: `2px solid ${c.ink}`, md: `3px solid ${c.ink}` },
            boxShadow: { md: `14px 14px 0 ${c.ink}` },
            background: c.white,
            overflow: "hidden",
            touchAction: images.length > 1 ? "pan-y" : "auto",
            mx: { xs: "-16px", md: 0 },
          }}
        >
          {current?.url ? (
            <Box component="img" src={current.url} alt={alt} sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
          ) : (
            <Box sx={{ width: "100%", height: "100%", background: `repeating-linear-gradient(135deg, ${c.sand} 0 10px, ${c.bg} 10px 20px)` }} />
          )}
          <Badge badge={badge} />

          {images.length > 1 && (
            <Box sx={{ display: { xs: "flex", md: "none" }, position: "absolute", bottom: 14, insetInline: 0, justifyContent: "center", gap: "8px" }}>
              {images.map((_, i) => (
                <Box
                  key={i}
                  component="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show photo ${i + 1}`}
                  sx={{
                    width: i === active ? 24 : 12,
                    height: 12,
                    borderRadius: "999px",
                    border: `2px solid ${c.ink}`,
                    p: 0,
                    cursor: "pointer",
                    background: i === active ? c.ink : c.white,
                    transition: "width .2s ease",
                  }}
                />
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
