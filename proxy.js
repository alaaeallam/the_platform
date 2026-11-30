import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

// Route protection.
// - /api/admin/*        → admins only (JSON 401/403, no redirect)
// - /dashboard/admin/*  → admins only (others go home)
// - /dashboard/customer/* → any signed-in user
export const config = {
  matcher: [
    "/dashboard/customer/:path*",
    "/dashboard/admin/:path*",
    "/api/admin/:path*",
  ],
};

export default withAuth(
  function middleware(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth?.token?.user?.user_type;

    if (pathname.startsWith("/api/admin")) {
      if (!req.nextauth?.token) {
        return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
      }
      if (role !== "admin") {
        return NextResponse.json({ success: false, message: "Forbidden" }, { status: 403 });
      }
      return NextResponse.next();
    }

    if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    // /dashboard/customer: any signed-in user (admins can see their own orders too);
    // signed-out visitors are sent to /login by `authorized` below.

    return NextResponse.next();
  },
  {
    pages: { signIn: "/login" },
    callbacks: {
      // API routes always reach the middleware above so they can answer with
      // JSON; pages without a session are sent to /login.
      authorized: ({ token, req }) => req.nextUrl.pathname.startsWith("/api/") || !!token,
    },
  },
);
