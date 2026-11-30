"use client";

import { useState } from "react";
import { Box, Typography, TextField, Button } from "@mui/material";
import toast from "react-hot-toast";

import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "../DashboardHeader";
import { cardSx, labelSx, inputSx, primaryBtnSx } from "../dashboardFormStyles";

const getPasswordStrength = (password) => {
  let score = 0;
  if (!password) return null;

  if (password.length >= 6) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 1) return { label: "Weak", width: "25%", color: "#C4634F" };
  if (score === 2) return { label: "Medium", width: "50%", color: "#B08850" };
  if (score === 3) return { label: "Strong", width: "75%", color: "#5F8A6B" };
  return { label: "Very strong", width: "100%", color: "#4F6B58" };
};

const ChangePassword = () => {
  const { t } = useLocale();
  const d = t.dashboard;

  const [formData, setFormData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(formData.newPassword);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    let newErrors = {};

    if (!formData.currentPassword)
      newErrors.currentPassword = "Current password required";

    if (!formData.newPassword) newErrors.newPassword = "New password required";

    if (formData.confirmPassword !== formData.newPassword)
      newErrors.confirmPassword = "Passwords do not match";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setLoading(true);

      const res = await fetch(`${process.env.API}/customer/change-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message);

      toast.success("Password updated");

      setFormData({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={d.acct.password} />

      <Box sx={{ ...cardSx, maxWidth: 480 }}>
        <Typography sx={{ fontSize: 12.5, fontWeight: 300, color: berwazColors.muted, marginBottom: "20px" }}>
          Make sure your password is strong and secure.
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <Box>
            <Typography sx={labelSx}>Current password</Typography>
            <TextField
              fullWidth
              type="password"
              name="currentPassword"
              value={formData.currentPassword}
              onChange={handleChange}
              error={!!errors.currentPassword}
              helperText={errors.currentPassword}
              sx={inputSx}
            />
          </Box>

          <Box>
            <Typography sx={labelSx}>New password</Typography>
            <TextField
              fullWidth
              type="password"
              name="newPassword"
              value={formData.newPassword}
              onChange={handleChange}
              error={!!errors.newPassword}
              helperText={errors.newPassword}
              sx={inputSx}
            />
          </Box>

          {strength && (
            <Box sx={{ marginTop: "-8px" }}>
              <Box sx={{ height: 4, borderRadius: "2px", background: berwazColors.border, overflow: "hidden" }}>
                <Box sx={{ height: "100%", width: strength.width, background: strength.color, transition: "width .2s" }} />
              </Box>
              <Typography sx={{ fontSize: 11, color: strength.color, marginTop: "5px" }}>
                {strength.label}
              </Typography>
            </Box>
          )}

          <Box>
            <Typography sx={labelSx}>Confirm new password</Typography>
            <TextField
              fullWidth
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              error={!!errors.confirmPassword}
              helperText={errors.confirmPassword}
              sx={inputSx}
            />
          </Box>
        </Box>

        <Box sx={{ marginTop: "24px" }}>
          <Button onClick={handleSubmit} disabled={loading} sx={primaryBtnSx}>
            {loading ? "Updating…" : "Change password"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default ChangePassword;
