import { Suspense } from "react";
import { Box } from "@mui/material";
import CustomerChrome from "@/components/dashboard/customer/CustomerChrome";
import CustomerSidebar from "@/components/dashboard/customer/CustomerSidebar";

export default function Layout({ children }) {
  return (
    <div>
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
