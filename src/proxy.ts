import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { ADMIN_COOKIE, adminPassword, adminToken, safeEqual } from "@/lib/auth-token"

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (pathname === "/admin/login") return NextResponse.next()

  const password = adminPassword()
  if (!password) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { error: "ADMIN_PASSWORD ist nicht gesetzt." },
        { status: 503 },
      )
    }
    return NextResponse.redirect(new URL("/admin/login", request.url))
  }

  const expected = await adminToken(password)
  const current = request.cookies.get(ADMIN_COOKIE)?.value ?? ""
  if (safeEqual(current, expected)) return NextResponse.next()

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 })
  }

  const login = new URL("/admin/login", request.url)
  login.searchParams.set("next", pathname)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ["/admin", "/admin/:path*", "/api/admin/:path*"],
}
