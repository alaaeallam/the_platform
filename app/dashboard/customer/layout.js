import { Suspense } from "react";
import { Instrument_Serif, Manrope, Amiri, Almarai } from "next/font/google";
import { Box } from "@mui/material";
import CustomerChrome from "@/components/dashboard/customer/CustomerChrome";
import CustomerSidebar from "@/components/dashboard/customer/CustomerSidebar";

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
        <CustomerChrome>
          <Box
            sx={{
              display: "flex",
              flexDirection: "row",
              minHeight: "100vh",
              "@media (max-width:1179px)": { flexDirection: "column" },
            }}
          >
            <CustomerSidebar />
            <Box sx={{ flex: 1, minWidth: 0 }}>{children}</Box>
          </Box>
        </CustomerChrome>
      </Suspense>
    </div>
  );
}
