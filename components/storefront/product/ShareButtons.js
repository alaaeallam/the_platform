"use client";

import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import toast from "react-hot-toast";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors as c } from "../theme";
import { ShareIcon, WhatsappIcon, FacebookIcon, XIcon, LinkIcon } from "../ui/Icons";

const iconBtn = {
  width: 40,
  height: 40,
  display: "grid",
  placeItems: "center",
  border: `2px solid ${c.ink}`,
  background: "transparent",
  color: c.ink,
  cursor: "pointer",
  p: 0,
  "&:hover": { background: c.ink, color: c.bg },
};

export default function ShareButtons({ title }) {
  const { t } = useLocale();
  const [url, setUrl] = useState("");
  const [canNativeShare, setCanNativeShare] = useState(false);

  // window is only available after mount
  useEffect(() => {
    setUrl(window.location.href);
    setCanNativeShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
  }, []);

  if (!url) return null;

  const enc = encodeURIComponent;
  const links = [
    { label: "WhatsApp", href: `https://wa.me/?text=${enc(`${title} ${url}`)}`, Icon: WhatsappIcon },
    { label: "Facebook", href: `https://www.facebook.com/sharer/sharer.php?u=${enc(url)}`, Icon: FacebookIcon },
    { label: "X", href: `https://twitter.com/intent/tweet?text=${enc(title)}&url=${enc(url)}`, Icon: XIcon },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success(t.linkCopied);
    } catch {
      toast.error(url);
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({ title, url });
    } catch {
      // user cancelled the share sheet — nothing to do
    }
  };

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
      <Box component="span" sx={{ fontWeight: 700, fontSize: 15, marginInlineEnd: "4px" }}>{t.share}:</Box>
      {canNativeShare && (
        <Box component="button" type="button" onClick={nativeShare} aria-label={t.share} title={t.share} sx={iconBtn}>
          <ShareIcon size={18} />
        </Box>
      )}
      {links.map(({ label, href, Icon }) => (
        <Box key={label} component="a" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${t.share} — ${label}`} title={label} sx={iconBtn}>
          <Icon size={18} />
        </Box>
      ))}
      <Box component="button" type="button" onClick={copy} aria-label={t.shareCopy} title={t.shareCopy} sx={iconBtn}>
        <LinkIcon size={18} />
      </Box>
    </Box>
  );
}
