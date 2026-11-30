"use client";

import { Dialog, DialogContent, Box, Typography, TextField, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "../theme";
import GoogleButton from "./GoogleButton";
import {
  dialogPaperSx,
  backdropSx,
  titleSx,
  subtitleSx,
  labelSx,
  inputSx,
  primaryBtnSx,
  textLinkSx,
  footerSx,
} from "./authStyles";

export default function AuthModal({ open, onClose, setEmail, email, onContinue, onOpenSignIn }) {
  const { t, dir } = useLocale();
  const a = t.auth;

  const handleContinue = () => {
    if (!email.trim()) return;
    onContinue();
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
      <DialogContent sx={{ position: "relative", padding: 0 }} dir={dir}>
        <IconButton
          onClick={onClose}
          sx={{ position: "absolute", top: -8, insetInlineEnd: -8, color: berwazColors.mutedAlt }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>

        <Typography sx={titleSx}>{a.signInRegister}</Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "20px" }}>
          <LockOutlinedIcon sx={{ fontSize: 15, color: berwazColors.accent }} />
          <Typography sx={{ fontSize: 11.5, color: berwazColors.mutedDark }}>
            {a.safeguarded}
          </Typography>
        </Box>

        <GoogleButton />

        <Typography sx={labelSx}>{a.emailOrPhone}</Typography>
        <TextField
          fullWidth
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          sx={inputSx}
        />

        <Button fullWidth sx={primaryBtnSx} onClick={handleContinue} disabled={!email.trim()}>
          {a.continueBtn}
        </Button>

        <Typography
          sx={textLinkSx}
          onClick={() => {
            onClose();
            setTimeout(onOpenSignIn, 200);
          }}
        >
          {a.alreadyHaveAccount}
        </Typography>

        <Typography sx={footerSx}>{a.continueTerms}</Typography>
      </DialogContent>
    </Dialog>
  );
}
