import { withAuth } from "next-auth/middleware";

import { NextResponse } from "next/server";

import { getToken } from "next-auth/jwt";

export const config = {
  matcher: [
    "/dashboard/customer/:path*",
    "/dashboard/admin/:path*",
  ],
};

export default withAuth(
  async function middleware(req) {
    const pathname = req.nextUrl.pathname;
    const token = await getToken({ req });
    const role = token?.user?.user_type;

    if (pathname.startsWith("/dashboard/admin") && role !== "admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (pathname.startsWith("/dashboard/customer") && role !== "customer") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  },

  {
    pages: { signIn: "/login" },
    callbacks: {
      authorized: ({ token }) => {
        return !!token;
      },
    },
  },
);
