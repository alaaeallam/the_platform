"use client";

import { useEffect } from "react";

import { Box, Typography, Grid, IconButton } from "@mui/material";

import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";

import { useDispatch, useSelector } from "react-redux";

import { useRouter } from "next/navigation";

import { fetchAddresses, deleteAddress } from "@/slice/addressSlice";

import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "../../DashboardHeader";
import { cardSx, primaryBtnSx, emptyCardSx, emptyTitleSx, emptyBodySx } from "../../dashboardFormStyles";

export default function AddressListPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const { t } = useLocale();
  const d = t.dashboard;

  const { list = [] } = useSelector((state) => state.addresses);

  useEffect(() => {
    dispatch(fetchAddresses());
  }, [dispatch]);

  const handleEdit = (id) => {
    router.push(`/dashboard/customer/addresses/edit?id=${id}`);
  };

  const handleDelete = (id) => {
    if (!confirm("Delete address?")) return;
    dispatch(deleteAddress(id));
  };

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={d.acct.addresses} />

      <Box sx={{ display: "flex", justifyContent: "flex-end", marginBottom: "18px" }}>
        <Box
          component="button"
          onClick={() => router.push("/dashboard/customer/addresses/create")}
          sx={{
            flex: "0 0 auto",
            height: 42,
            padding: "0 20px",
            borderRadius: 0,
            border: "none",
            background: berwazColors.accent,
            color: berwazColors.paper,
            fontWeight: 700,
            fontSize: 12.5,
            whiteSpace: "nowrap",
            cursor: "pointer",
            fontFamily: "inherit",
            "&:hover": { background: berwazColors.accentHover },
          }}
        >
          + New address
        </Box>
      </Box>

      {list.length === 0 && (
        <Box sx={emptyCardSx}>
          <Typography sx={emptyTitleSx}>No saved addresses</Typography>
          <Typography sx={emptyBodySx}>Add an address to speed up checkout next time.</Typography>
        </Box>
      )}

      <Grid container spacing={2}>
        {list.map((item) => (
          <Grid item xs={12} md={6} lg={4} key={item._id}>
            <Box sx={{ ...cardSx, padding: "18px", display: "flex", flexDirection: "column", gap: "6px" }}>
              <Typography sx={{ fontSize: 14, color: berwazColors.ink, fontWeight: 500 }}>
                {item.full_name}
              </Typography>
              <Typography sx={{ fontSize: 12.5, color: berwazColors.mutedDark }}>{item.phone}</Typography>
              <Typography sx={{ fontSize: 12.5, fontWeight: 400, color: berwazColors.muted, lineHeight: 1.6, marginTop: "4px" }}>
                {item.address_line_1}
                {item.address_line_2 && <><br />{item.address_line_2}</>}
                <br />
                {item.landmark && `${item.landmark}, `}
                {item.city}, {item.state}
                <br />
                {item.country} - {item.pincode}
              </Typography>

              <Box sx={{ display: "flex", gap: "8px", marginTop: "10px" }}>
                <Box
                  sx={{
                    height: 24,
                    padding: "0 10px",
                    borderRadius: 0,
                    background: berwazColors.neutralSection,
                    color: berwazColors.mutedDark,
                    fontSize: 11,
                    display: "flex",
                    alignItems: "center",
                    textTransform: "capitalize",
                  }}
                >
                  {item.address_type}
                </Box>
                {item.is_default && (
                  <Box
                    sx={{
                      height: 24,
                      padding: "0 10px",
                      borderRadius: 0,
                      background: berwazColors.blush,
                      color: berwazColors.accent,
                      fontSize: 11,
                      display: "flex",
                      alignItems: "center",
                    }}
                  >
                    Default
                  </Box>
                )}
              </Box>

              <Box sx={{ display: "flex", gap: "4px", marginTop: "8px", marginInlineStart: "-8px" }}>
                <IconButton onClick={() => handleEdit(item._id)} sx={{ color: berwazColors.mutedDark }}>
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton onClick={() => handleDelete(item._id)} sx={{ color: "#B3554A" }}>
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
