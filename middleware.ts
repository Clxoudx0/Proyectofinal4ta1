import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  // El middleware NO puede usar localStorage. Solo cookies.
  const token = req.cookies.get("token")?.value;

  const protectedPaths = ["/dashboard", "/owners"];
  const isProtected = protectedPaths.some((p) => req.nextUrl.pathname.startsWith(p));

  const authPaths = ["/login", "/register"];
  const isAuthRoute = authPaths.some((p) => req.nextUrl.pathname.startsWith(p));

  // Si intenta entrar a ruta protegida sin token → login
  if (isProtected && !token) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", req.nextUrl.pathname); // opcional: redirigir de vuelta
    return NextResponse.redirect(url);
  }

  // Si ya tiene token y va a /login o /register → llévalo al dashboard
  if (isAuthRoute && token) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/owners/:path*", "/login", "/register"],
};
