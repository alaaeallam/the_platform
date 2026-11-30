import { Suspense } from "react";
import { Box } from "@mui/material";
import AdminChrome from "@/components/dashboard/admin/AdminChrome";
import AdminSidebar from "@/components/dashboard/admin/AdminSidebar";

// Installable as "Berwaz Admin" (PWA) — see public/admin.webmanifest and
// public/admin-sw.js (push notifications for new orders).
export const metadata = {
  title: "Berwaz Admin",
  manifest: "/admin.webmanifest",
  appleWebApp: { capable: true, title: "Berwaz Admin", statusBarStyle: "black-translucent" },
  icons: { apple: "/admin-icons/apple-touch-icon.png" },
  robots: { index: false, follow: false },
};

export const viewport = {
  themeColor: "#17130F",
};

export default function Layout({ children }) {
  return (
    <div>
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
