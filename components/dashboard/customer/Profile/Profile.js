"use client";

import { useEffect, useState } from "react";
import { Box, Typography, Avatar, TextField, Button } from "@mui/material";
import toast from "react-hot-toast";

import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "../DashboardHeader";
import { cardSx, labelSx, inputSx, primaryBtnSx } from "../dashboardFormStyles";

const ProfileUpdate = () => {
  const { t } = useLocale();
  const d = t.dashboard;

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    profile_image: "",
  });

  const [errors, setErrors] = useState({});
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      const res = await fetch(`${process.env.API}/customer/profile`);
      const data = await res.json();

      setFormData({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        profile_image: data.profile_image || "",
      });

      setPreview(data.profile_image);
    };

    fetchProfile();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validate = () => {
    let newErrors = {};

    if (!formData.name) newErrors.name = "Name is required";

    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }

    if (!formData.phone) {
      newErrors.phone = "Phone is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setPreview(URL.createObjectURL(file));

    try {
      const formDataImg = new FormData();
      formDataImg.append("file", file);
      formDataImg.append("upload_preset", process.env.NEXT_PUBLIC_CLOUDINARY_PRESET);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
        {
          method: "POST",
          body: formDataImg,
        },
      );

      const data = await res.json();

      setFormData((prev) => ({
        ...prev,
        profile_image: data.secure_url,
      }));

      toast.success("Image uploaded");
    } catch {
      toast.error("Upload failed");
    }
  };

  const handleSubmit = async () => {
    if (!validate()) return;

    try {
      setLoading(true);

      const res = await fetch(`${process.env.API}/customer/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={d.acct.profile} />

      <Box sx={{ ...cardSx, maxWidth: 560 }}>
        <Box sx={{ textAlign: "center", marginBottom: "26px" }}>
          <Avatar
            src={preview}
            sx={{ width: 96, height: 96, margin: "0 auto 12px", border: `3px solid ${berwazColors.border}` }}
          />

          <input
            id="upload-image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: "none" }}
          />

          <label htmlFor="upload-image">
            <Box
              sx={{
                display: "inline-block",
                height: 38,
                lineHeight: "38px",
                padding: "0 20px",
                fontSize: 12.5,
                color: berwazColors.mutedDark,
                border: `2px solid ${berwazColors.borderAlt}`,
                borderRadius: 0,
                cursor: "pointer",
                "&:hover": { borderColor: "#17130F" },
              }}
            >
              Upload photo
            </Box>
          </label>
        </Box>

        <Box sx={{ display: "flex", flexDirection: "column", gap: "18px" }}>
          <Box>
            <Typography sx={labelSx}>Full name</Typography>
            <TextField
              fullWidth
              name="name"
              value={formData.name}
              onChange={handleChange}
              error={!!errors.name}
              helperText={errors.name}
              sx={inputSx}
            />
          </Box>

          <Box>
            <Typography sx={labelSx}>Email</Typography>
            <TextField
              fullWidth
              name="email"
              value={formData.email}
              onChange={handleChange}
              error={!!errors.email}
              helperText={errors.email}
              sx={inputSx}
            />
          </Box>

          <Box>
            <Typography sx={labelSx}>Phone</Typography>
            <TextField
              fullWidth
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              error={!!errors.phone}
              helperText={errors.phone}
              sx={inputSx}
            />
          </Box>
        </Box>

        <Box sx={{ marginTop: "24px" }}>
          <Button onClick={handleSubmit} disabled={loading} sx={primaryBtnSx}>
            {loading ? "Updating…" : "Update profile"}
          </Button>
        </Box>
      </Box>
    </Box>
  );
};

export default ProfileUpdate;
