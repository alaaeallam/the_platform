"use client";

import { useState } from "react";
import { Dialog, DialogContent, Box, Typography, TextField, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import toast from "react-hot-toast";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "../theme";
import GoogleButton from "./GoogleButton";
import { afterLoginPath } from "./redirect";
import {
  dialogPaperSx,
  backdropSx,
  headerRowSx,
  backLinkSx,
  titleSx,
  labelSx,
  inputSx,
  primaryBtnSx,
  footerSx,
} from "./authStyles";

export default function SignInModal({ open, onClose, onBack }) {
  const { t, dir } = useLocale();
  const a = t.auth;
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      toast.error("Email and password are required");
      return;
    }
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        redirect: false,
        email: formData.email,
        password: formData.password,
      });
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Login successful");
        const next = afterLoginPath();
        if (next) router.push(next);
        else router.refresh();
        onClose();
      }
    } catch {
      toast.error("Invalid email or password");
    } finally {
      setLoading(false);
    }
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
        <Box component="form" onSubmit={handleSubmit} sx={{ display: "contents" }}>
        <Box sx={headerRowSx}>
          <Box sx={backLinkSx} onClick={onBack}>
            <ArrowBackIcon sx={{ fontSize: 16 }} /> {a.back}
          </Box>
          <IconButton onClick={onClose} size="small" sx={{ color: berwazColors.mutedAlt }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Typography sx={titleSx}>{a.signInTitle}</Typography>

        <Box sx={{ mt: "14px" }}>
          <GoogleButton />
        </Box>

        <Typography sx={labelSx}>{a.email}</Typography>
        <TextField fullWidth name="email" value={formData.email} onChange={handleChange} sx={inputSx} />

        <Typography sx={labelSx}>{a.password}</Typography>
        <TextField
          fullWidth
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          sx={inputSx}
        />

        <Button fullWidth type="submit" sx={primaryBtnSx} disabled={loading}>
          {loading ? a.signingIn : a.signInTitle}
        </Button>

        <Typography sx={footerSx}>{a.signInTerms}</Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
