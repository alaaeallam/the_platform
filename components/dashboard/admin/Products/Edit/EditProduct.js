"use client";

import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";
import { useRouter, useSearchParams } from "next/navigation";
import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";

import { fetchProductById, updateProduct } from "@/slice/productSlice";

import ProductForm from "@/components/dashboard/admin/Products/Create/ProductForm";
import ProductSidebar from "@/components/dashboard/admin/Products/Create/ProductSidebar";

export default function EditProductPage() {
  const dispatch = useDispatch();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { t } = useLocale();
  const a = t.admin.productForm;

  const id = searchParams.get("id");

  const { current } = useSelector((state) => state.products);

  const [formData, setFormData] = useState({
    name: "",
    price: "",
    special_price: "",
    sku: "",
    qty: "",
    images: [],
    brand_id: "",
    category: [],
    tag_id: [],
    status: "draft",
    slug: "",
    short_description: "",
    description: "",
  });

  // ================= FETCH =================
  useEffect(() => {
    if (id) {
      dispatch(fetchProductById(id));
    }
  }, [id, dispatch]);

  // ================= PREFILL =================
  useEffect(() => {
    if (current) {
      setFormData({
        _id: current._id,
        name: current.name || "",
        price: current.price || "",
        special_price: current.special_price || "",
        sku: current.sku || "",
        qty: current.qty || "",

        images: current.media || [],

        brand_id: current.brand_id?._id || "",
        tag_id: current.tag_id?.map((t) => t._id) || [],
        category: current.category?.map((c) => c._id) || [],

        status: current.status || "draft",
        slug: current.slug || "",

        short_description: current.short_description || "",
        description: current.description || "",

        attributes: current.attributes?.map((attr) => attr._id.toString()) || [],

        attributeValues: current.attributeValues || {},
        customAttributes: current.customAttributes || {},
      });
    }
  }, [current]);

  // ================= UPDATE =================
  const handleUpdate = async (payload) => {
    try {
      await dispatch(
        updateProduct({
          id,
          productData: payload,
        }),
      ).unwrap();

      router.push("/dashboard/admin/products/list");
    } catch (err) {
      console.log("❌ Update failed:", err);
    }
  };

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
          <DashboardHeader title={a.editTitle} subtitle={a.editSub} />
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
        <ProductForm
          formData={formData}
          setFormData={setFormData}
          onSubmit={handleUpdate}
          isEdit={true}
        />
        <ProductSidebar formData={formData} setFormData={setFormData} />
      </Box>
    </Box>
  );
}
