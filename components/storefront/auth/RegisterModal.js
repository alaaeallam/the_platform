"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, Box, Typography, TextField, Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import toast from "react-hot-toast";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "../theme";
import {
  dialogPaperSx,
  backdropSx,
  headerRowSx,
  backLinkSx,
  titleSx,
  subtitleSx,
  labelSx,
  inputSx,
  primaryBtnSx,
  footerSx,
} from "./authStyles";

export default function RegisterModal({ open, onClose, onBack, email, setEmail, onDone }) {
  const { t, dir } = useLocale();
  const a = t.auth;
  const router = useRouter();
  const [formData, setFormData] = useState({ email: email || "", password: "" });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (email) setFormData((prev) => ({ ...prev, email }));
  }, [email]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!onDone) return;
    if (!formData.email) return toast.error("Please enter your email");
    if (!formData.password) return toast.error("Please enter a password");

    const password = formData.password;
    setLoading(true);
    try {
      const res = await fetch(`${process.env.API}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: formData.fullName, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.err || "Registration failed");

      // No real email-verification backend exists yet, so skip the OTP step
      // and sign the new account straight in with the credentials just used.
      const result = await signIn("credentials", { redirect: false, email, password });

      setFormData({ email: "", password: "" });
      setEmail("");

      if (result?.error) {
        toast.success("Account created — sign in to continue");
      } else {
        toast.success("Account created");
        router.push("/");
      }
      onDone();
    } catch (err) {
      toast.error(err.message || "Something went wrong");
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
        <Box component="form" onSubmit={handleRegister} sx={{ display: "contents" }}>
        <Box sx={headerRowSx}>
          <Box sx={backLinkSx} onClick={onBack}>
            <ArrowBackIcon sx={{ fontSize: 16 }} /> {a.back}
          </Box>
          <IconButton onClick={onClose} size="small" sx={{ color: berwazColors.mutedAlt }}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </Box>

        <Typography sx={titleSx}>{a.createAccount}</Typography>
        <Typography sx={subtitleSx}>{a.registrationEasy}</Typography>

        <Typography sx={labelSx}>{a.email}</Typography>
        <TextField fullWidth value={formData.email} disabled sx={inputSx} />

        <Typography sx={labelSx}>{a.password}</Typography>
        <TextField
          fullWidth
          placeholder={a.passwordMin}
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          sx={inputSx}
        />

        <Typography sx={{ fontSize: 11, color: berwazColors.mutedAlt, fontWeight: 300, lineHeight: 1.6, marginTop: "10px" }}>
          {a.passwordHint}
        </Typography>

        <Button fullWidth type="submit" sx={primaryBtnSx} disabled={loading}>
          {loading ? a.creatingAccount : a.register}
        </Button>

        <Typography sx={footerSx}>{a.registerTerms}</Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
}
