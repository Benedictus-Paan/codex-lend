// middleware.ts
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // biarkan user ke login jika belum login
  if (pathname.startsWith("/login") && !token) return NextResponse.next();

  // redirect jika sudah login dan akses ke login page
  if (pathname.startsWith("/login") && token) {
    switch (token.role) {
      case "ADMIN":
        return NextResponse.redirect(new URL("/admin/dashboard", req.url));
      case "LIBRARIAN":
        return NextResponse.redirect(new URL("/librarian/dashboard", req.url));
      case "STUDENT":
        return NextResponse.redirect(new URL("/student/home", req.url));
    }
  }

  // protect dashboard routes
  if (pathname.startsWith("/admin") && token?.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (pathname.startsWith("/librarian") && token?.role !== "LIBRARIAN") {
    return NextResponse.redirect(new URL("/login", req.url));
  }
  if (pathname.startsWith("/student") && token?.role !== "STUDENT") {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  return NextResponse.next();
}

// apply middleware ke semua route kecuali static
export const config = {
  matcher: ["/admin/:path*", "/librarian/:path*", "/student/:path*", "/login"],
};
