import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const publicPaths = ["/", "/login", "/api", "/plans"];

export async function middleware(req: NextRequest) {
  const path = req.nextUrl.pathname;

  if (publicPaths.some((p) => p === path || path.startsWith(p + "/") || path === p)) {
    if (path === "/login") return NextResponse.next();
    if (path === "/" || path.startsWith("/api")) return NextResponse.next();
    if (path === "/plans" || path.startsWith("/plans/")) return NextResponse.next();
  }

  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const isAuthenticated = !!token;

  const protectedPaths = ["/dashboard", "/settings", "/admin"];
  const isProtected = protectedPaths.some((p) => path === p || path.startsWith(p + "/"));
  if (isProtected && !isAuthenticated) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/settings/:path*", "/admin/:path*", "/plans/:path*", "/plans"],
};
