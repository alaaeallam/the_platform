"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Box } from "@mui/material";
import { useLocale } from "@/context/LocaleContext";
import { ui } from "@/components/storefront/theme";
import AuthFlow from "@/components/storefront/auth/AuthFlow";
import { afterLoginPath } from "@/components/storefront/auth/redirect";

// NextAuth sends signed-out visitors of /dashboard/* here (pages.signIn).
// Opens the sign-in flow; once signed in, continues to where they were going.
export default function LoginPage() {
  const router = useRouter();
  const { status } = useSession();
  const { t } = useLocale();
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (status === "authenticated") router.replace(afterLoginPath() || "/");
  }, [status, router]);

  return (
    <Box sx={{ minHeight: "50vh", display: "grid", placeItems: "center", p: "48px 16px" }}>
      {!open && status === "unauthenticated" && (
        <Box component="button" onClick={() => setOpen(true)} sx={ui.btnPrimary}>
          {t.auth.signInRegister}
        </Box>
      )}
      <AuthFlow open={open && status !== "authenticated"} onClose={() => setOpen(false)} />
    </Box>
  );
}
