import { cookies } from "next/headers"
import { ADMIN_COOKIE, adminPassword, adminToken, safeEqual } from "@/lib/auth-token"
import { requestIsHttps } from "@/lib/urls"

export { adminPassword }

export async function isAdmin() {
  const password = adminPassword()
  if (!password) return false
  const expected = await adminToken(password)
  const current = (await cookies()).get(ADMIN_COOKIE)?.value ?? ""
  return safeEqual(current, expected)
}

export async function setAdminCookie() {
  const password = adminPassword()
  if (!password) return
  const token = await adminToken(password)
  ;(await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: await requestIsHttps(),
    path: "/",
    maxAge: 60 * 60 * 24 * 14,
  })
}

export async function clearAdminCookie() {
  ;(await cookies()).set(ADMIN_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: await requestIsHttps(),
    path: "/",
    maxAge: 0,
  })
}
