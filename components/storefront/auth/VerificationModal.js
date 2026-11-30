"use client";

import { useState, useRef } from "react";
import { Dialog, DialogContent, Box, Typography, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "../theme";
import { dialogPaperSx, backdropSx, headerRowSx, backLinkSx, titleSx, subtitleSx } from "./authStyles";

export default function VerificationModal({ open, onClose, onBack, email }) {
  const { t, dir } = useLocale();
  const a = t.auth;
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const inputsRef = useRef([]);

  const handleChange = (value, index) => {
    if (!/^[0-9]?$/.test(value)) return;
    const next = [...otp];
    next[index] = value;
    setOtp(next);
    if (value && index < 5) inputsRef.current[index + 1]?.focus();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: dialogPaperSx }}
      slotProps={{ backdrop: { sx: backdropSx } }}
    >
      <DialogContent sx={{ padding: 0 }} dir={dir}>
        <Box sx={headerRowSx}>
          <Box sx={backLinkSx} onClick={onBack}>
            <ArrowBackIcon sx={{ fontSize: 16 }} /> {a.back}
          </Box>
          <IconButton onClick={onClose} size="small" sx={{ color: berwazColors.mutedAlt }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Typography sx={titleSx}>{a.verifyTitle}</Typography>
        <Typography sx={subtitleSx}>
          {a.verifySentTo}{" "}
          <Box component="span" sx={{ color: berwazColors.accent }}>{email}</Box>. {a.verifyPleaseEnter}
        </Typography>

        <Box sx={{ display: "flex", gap: "10px", justifyContent: "center", marginBottom: "18px" }}>
          {otp.map((digit, i) => (
            <input
              key={i}
              ref={(el) => (inputsRef.current[i] = el)}
              value={digit}
              maxLength={1}
              onChange={(e) => handleChange(e.target.value, i)}
              style={{
                width: 42,
                height: 50,
                borderRadius: 12,
                border: `1px solid ${berwazColors.border}`,
                background: berwazColors.paper,
                textAlign: "center",
                fontSize: 18,
                color: berwazColors.ink,
                outline: "none",
              }}
            />
          ))}
        </Box>

        <Typography sx={{ fontSize: 12, color: berwazColors.mutedAlt, textAlign: "center", marginBottom: "22px" }}>
          {a.resendCode}
        </Typography>

        <Typography sx={{ fontSize: 12, color: berwazColors.ink, fontWeight: 500, marginBottom: "4px" }}>
          {a.didntReceive}
        </Typography>
        <Typography sx={{ fontSize: 11.5, color: berwazColors.mutedAlt, fontWeight: 300, lineHeight: 1.6 }}>
          {a.checkEmail}
          <br />
          {a.checkSpam}
        </Typography>
      </DialogContent>
    </Dialog>
  );
}
