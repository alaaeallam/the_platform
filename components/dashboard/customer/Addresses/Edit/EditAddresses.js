"use client";

import { useEffect, useState } from "react";

import { Box, Typography, Grid, TextField, MenuItem, Button } from "@mui/material";

import { useDispatch, useSelector } from "react-redux";

import { useRouter, useSearchParams } from "next/navigation";

import { fetchAddressById, updateAddress } from "@/slice/addressSlice";

import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "../../DashboardHeader";
import { cardSx, labelSx, inputSx, primaryBtnSx, secondaryBtnSx } from "../../dashboardFormStyles";

function Field({ label, error, ...props }) {
  return (
    <Box>
      <Typography sx={labelSx}>{label}</Typography>
      <TextField fullWidth error={!!error} helperText={error} sx={inputSx} {...props} />
    </Box>
  );
}

export default function EditAddressPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams.get("id");

  const { current, loading } = useSelector((state) => state.addresses);

  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    alternate_phone: "",
    pincode: "",
    address_line_1: "",
    address_line_2: "",
    landmark: "",
    city: "",
    state: "",
    country: "India",
    address_type: "home",
    delivery_note: "",
    is_default: false,
  });

  useEffect(() => {
    if (id) {
      dispatch(fetchAddressById(id));
    }
  }, [id, dispatch]);

  useEffect(() => {
    if (current) {
      setForm({
        full_name: current.full_name || "",
        phone: current.phone || "",
        alternate_phone: current.alternate_phone || "",
        pincode: current.pincode || "",
        address_line_1: current.address_line_1 || "",
        address_line_2: current.address_line_2 || "",
        landmark: current.landmark || "",
        city: current.city || "",
        state: current.state || "",
        country: current.country || "India",
        address_type: current.address_type || "home",
        delivery_note: current.delivery_note || "",
        is_default: current.is_default || false,
      });
    }
  }, [current]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validate = () => {
    let newErrors = {};

    if (!form.full_name) newErrors.full_name = "Name is required";
    if (!form.phone) newErrors.phone = "Phone is required";
    if (!form.city) newErrors.city = "City is required";
    if (!form.state) newErrors.state = "State is required";
    if (!form.pincode) newErrors.pincode = "Pincode is required";
    if (!form.address_line_1) newErrors.address_line_1 = "Address is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const res = await dispatch(updateAddress({ id, addressData: form }));
    if (res.meta.requestStatus === "fulfilled") {
      router.push("/dashboard/customer/addresses/list");
    }
  };

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title="Edit address" />

      <Box component="form" onSubmit={handleSubmit} sx={{ ...cardSx, maxWidth: 760 }}>
        <Grid container spacing={2.5}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Field label="Full name" name="full_name" value={form.full_name} onChange={handleChange} error={errors.full_name} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Field label="Phone" name="phone" value={form.phone} onChange={handleChange} error={errors.phone} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Field label="Alternate phone" name="alternate_phone" value={form.alternate_phone} onChange={handleChange} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Field label="Pincode" name="pincode" value={form.pincode} onChange={handleChange} error={errors.pincode} />
          </Grid>
          <Grid size={12}>
            <Field label="Address line 1" name="address_line_1" value={form.address_line_1} onChange={handleChange} error={errors.address_line_1} />
          </Grid>
          <Grid size={12}>
            <Field label="Address line 2" name="address_line_2" value={form.address_line_2} onChange={handleChange} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Field label="Landmark" name="landmark" value={form.landmark} onChange={handleChange} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Field label="City" name="city" value={form.city} onChange={handleChange} error={errors.city} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <Field label="State" name="state" value={form.state} onChange={handleChange} error={errors.state} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Field label="Country" name="country" value={form.country} onChange={handleChange} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Box>
              <Typography sx={labelSx}>Address type</Typography>
              <TextField select fullWidth name="address_type" value={form.address_type} onChange={handleChange} sx={inputSx}>
                <MenuItem value="home">Home</MenuItem>
                <MenuItem value="work">Work</MenuItem>
                <MenuItem value="other">Other</MenuItem>
              </TextField>
            </Box>
          </Grid>
          <Grid size={12}>
            <Field label="Delivery note" name="delivery_note" value={form.delivery_note} onChange={handleChange} />
          </Grid>
        </Grid>

        <Box sx={{ borderTop: `1px solid ${berwazColors.border}`, marginTop: "26px", paddingTop: "20px", display: "flex", gap: "12px" }}>
          <Button type="submit" disabled={loading} sx={primaryBtnSx}>
            {loading ? "Updating…" : "Update address"}
          </Button>
          <Button type="button" onClick={() => router.back()} sx={secondaryBtnSx}>
            Cancel
          </Button>
        </Box>
      </Box>
    </Box>
  );
}
