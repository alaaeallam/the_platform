"use client";

import { useEffect, useState } from "react";

import { Box, Typography, Rating, Avatar, CircularProgress } from "@mui/material";

import toast from "react-hot-toast";

import { useSession } from "next-auth/react";

import { useLocale } from "@/context/LocaleContext";
import { berwazColors } from "@/components/storefront/theme";
import DashboardHeader from "@/components/dashboard/customer/DashboardHeader";
import { cardSx, emptyCardSx, emptyTitleSx } from "@/components/dashboard/customer/dashboardFormStyles";

const STATUS_STYLE = {
  approved: { bg: "#EBF0EC", fg: "#4F6B58" },
  pending: { bg: "#F6EEE4", fg: "#96683A" },
  rejected: { bg: berwazColors.blush, fg: berwazColors.accent },
};

export default function UserReviews() {
  const { data: session } = useSession();
  const { t } = useLocale();
  const d = t.dashboard;

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchReviews = async () => {
    try {
      const response = await fetch(`${process.env.API}/customer/reviews/${session?.user?._id}`);
      const data = await response.json();

      if (data.success) {
        setReviews(data.reviews);
      } else {
        toast.error(data.message);
      }
    } catch (error) {
      console.log(error);
      toast.error("Failed to fetch reviews");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (session?.user?._id) {
      fetchReviews();
    }
  }, [session]);

  if (loading) {
    return (
      <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
        <DashboardHeader title={d.acct.reviews} />
        <Box sx={{ display: "flex", justifyContent: "center", paddingTop: "60px" }}>
          <CircularProgress sx={{ color: berwazColors.accent }} />
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ padding: { xs: "20px 16px 34px", md: "28px 34px 40px" } }}>
      <DashboardHeader title={d.acct.reviews} />

      {reviews.length === 0 && (
        <Box sx={emptyCardSx}>
          <Typography sx={emptyTitleSx}>You haven&rsquo;t reviewed any product yet</Typography>
        </Box>
      )}

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" }, gap: "16px" }}>
        {reviews.map((review) => {
          const productImage = review?.product_id?.media?.[0];
          const st = STATUS_STYLE[review.status] || STATUS_STYLE.pending;

          return (
            <Box key={review._id} sx={{ ...cardSx, padding: "20px" }}>
              <Box sx={{ display: "flex", gap: "16px", marginBottom: "16px" }}>
                <Avatar src={productImage} variant="rounded" sx={{ width: 72, height: 72, borderRadius: "12px" }} />
                <Box sx={{ minWidth: 0 }}>
                  <Typography sx={{ fontSize: 14, color: berwazColors.ink, marginBottom: "4px" }}>
                    {review?.product_id?.name}
                  </Typography>
                  <Rating value={review.rating} readOnly size="small" sx={{ color: berwazColors.accent }} />
                  <Typography sx={{ marginTop: "6px", fontSize: 12, fontWeight: 300, color: berwazColors.mutedAlt }}>
                    {new Date(review.createdAt).toDateString()}
                  </Typography>
                </Box>
              </Box>

              <Box
                sx={{
                  display: "inline-flex",
                  height: 24,
                  padding: "0 10px",
                  borderRadius: "12px",
                  background: st.bg,
                  color: st.fg,
                  fontSize: 11,
                  alignItems: "center",
                  textTransform: "capitalize",
                  marginBottom: "14px",
                }}
              >
                {review.status}
              </Box>

              {review.title && (
                <Typography sx={{ fontSize: 13.5, color: berwazColors.ink, fontWeight: 500, marginBottom: "6px" }}>
                  {review.title}
                </Typography>
              )}

              <Typography sx={{ fontSize: 13, fontWeight: 300, color: berwazColors.mutedDark, lineHeight: 1.7 }}>
                {review.review}
              </Typography>

              {review?.media?.length > 0 && (
                <Box sx={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "14px" }}>
                  {review.media.map((item, i) => {
                    const isVideo = item.includes("/video/upload");
                    return isVideo ? (
                      <video key={i} controls style={{ width: 90, height: 90, objectFit: "cover", borderRadius: "10px" }}>
                        <source src={item} type="video/mp4" />
                      </video>
                    ) : (
                      <img key={i} src={item} alt="review" style={{ width: 90, height: 90, objectFit: "cover", borderRadius: "10px" }} />
                    );
                  })}
                </Box>
              )}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}
