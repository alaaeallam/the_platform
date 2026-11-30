import { Suspense } from "react";
import { Instrument_Serif, Manrope, Amiri, Almarai } from "next/font/google";
import { Box } from "@mui/material";
import AdminChrome from "@/components/dashboard/admin/AdminChrome";
import AdminSidebar from "@/components/dashboard/admin/AdminSidebar";

const cormorant = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument",
  display: "swap",
});

const jost = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const amiri = Amiri({
  subsets: ["arabic"],
  weight: ["400", "700"],
  variable: "--font-amiri",
  display: "swap",
});

const almarai = Almarai({
  subsets: ["arabic"],
  weight: ["300", "400", "700"],
  variable: "--font-almarai",
  display: "swap",
});

export default function Layout({ children }) {
  return (
    <div className={`${cormorant.variable} ${jost.variable} ${amiri.variable} ${almarai.variable}`}>
      <Suspense fallback={<div>Loading...</div>}>
        <AdminChrome>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              minHeight: "100vh",
              "@media (max-width:1179px)": { flexDirection: "column" },
            }}
          >
            <AdminSidebar />
            {/* Each page owns its own padding (padding: { xs: "20px 16px 34px", md: "28px 34px 40px" }),
                matching app/dashboard/customer's convention — keep this wrapper padding-free. */}
            <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
          </Box>
        </AdminChrome>
      </Suspense>
    </div>
  );
}
