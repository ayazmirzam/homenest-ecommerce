import { NextResponse } from "next/server";
import { auth } from "@/auth";

const ADMIN_ROLES = new Set(["ADMIN", "EDITOR"]);

export default auth((req) => {
  const { nextUrl } = req;
  const role = req.auth?.user?.role;
  const path = nextUrl.pathname;

  const isAdminApi = path.startsWith("/api/admin");
  const isAdminLoginPage = path === "/admin/login";
  const isAdminArea = path.startsWith("/admin") && !isAdminLoginPage;

  const isAccountApi = path.startsWith("/api/account");
  const isCustomerAuthPage = path === "/login" || path === "/register";
  const isAccountArea = path.startsWith("/account");

  // Admin login page: bounce already-authenticated staff straight to the dashboard.
  if (isAdminLoginPage) {
    if (role && ADMIN_ROLES.has(role)) {
      return NextResponse.redirect(new URL("/admin", nextUrl));
    }
    return NextResponse.next();
  }

  // Admin dashboard + admin API: staff roles only. A logged-in customer must not pass here.
  if (isAdminArea || isAdminApi) {
    if (!role || !ADMIN_ROLES.has(role)) {
      if (isAdminApi) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const loginUrl = new URL("/admin/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", path);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // Customer login/register: bounce already-authenticated shoppers to their account.
  if (isCustomerAuthPage) {
    if (role === "CUSTOMER") {
      return NextResponse.redirect(new URL("/account", nextUrl));
    }
    return NextResponse.next();
  }

  // Customer account area + account API: customer role only.
  if (isAccountArea || isAccountApi) {
    if (role !== "CUSTOMER") {
      if (isAccountApi) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      const loginUrl = new URL("/login", nextUrl);
      loginUrl.searchParams.set("callbackUrl", path);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/account/:path*",
    "/api/account/:path*",
    "/login",
    "/register",
  ],
};
