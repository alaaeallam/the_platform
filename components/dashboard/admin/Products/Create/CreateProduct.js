"use client";

import { useState } from "react";
import { Box } from "@mui/material";
import { useRouter } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";

import ProductForm from "./ProductForm";
import ProductSidebar from "./ProductSidebar";

export default function CreateProductPage() {
  const router = useRouter();
  const { t } = useLocale();
  const a = t.admin.productForm;

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    special_price: "",
    sku: "",
    qty: "",
    images: [],
    brand_id: "",
    category: "",
    tag_id: [],
    status: "draft",
  });

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <Box
        sx={{
          display: "flex",
          gap: "16px",
          flexWrap: "wrap",
          alignItems: { xs: "flex-start", md: "flex-end" },
          justifyContent: "space-between",
          rowGap: "16px",
          mb: "24px",
          // the title block brings its own bottom margin; the row handles spacing here
          "& > :first-of-type > *": { mb: 0 },
        }}
      >
        <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
          <DashboardHeader title={a.createTitle} subtitle={a.createSub} />
        </Box>
        <Box
          component="button"
          onClick={() => router.back()}
          sx={{
            height: 44,
            padding: "0 22px",
            borderRadius: 0,
            border: `2px solid ${berwazColors.borderAlt}`,
            background: "transparent",
            color: berwazColors.ink,
            fontSize: 13,
            cursor: "pointer",
            whiteSpace: "nowrap",
            fontFamily: "inherit",
            "&:hover": { borderColor: berwazColors.borderStrong },
          }}
        >
          ← {a.back}
        </Box>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: "18px",
          marginTop: "22px",
          gridTemplateColumns: { xs: "1fr", md: "minmax(0,1fr) 320px" },
          alignItems: "start",
        }}
      >
        <ProductForm formData={formData} setFormData={setFormData} />
        <ProductSidebar formData={formData} setFormData={setFormData} />
      </Box>
    </Box>
  );
}
