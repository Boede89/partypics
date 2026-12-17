import { cookies } from "next/headers"
import { prisma } from "@/lib/prisma"
import { requestIsHttps } from "@/lib/urls"
import { USER_COOKIE, userCookieValue, userIdFromCookie } from "@/lib/user-token"

const cookieOptions = async () => ({
  httpOnly: true,
  sameSite: "lax" as const,
  secure: await requestIsHttps(),
  path: "/",
})

export async function setUserCookie(userId: string) {
  const value = await userCookieValue(userId)
  if (!value) return
  ;(await cookies()).set(USER_COOKIE, value, {
    ...(await cookieOptions()),
    maxAge: 60 * 60 * 24 * 14,
  })
}

export async function clearUserCookie() {
  ;(await cookies()).set(USER_COOKIE, "", {
    ...(await cookieOptions()),
    maxAge: 0,
  })
}

export async function currentUser() {
  const value = (await cookies()).get(USER_COOKIE)?.value ?? ""
  const userId = await userIdFromCookie(value)
  if (!userId) return null
  return prisma.user.findUnique({ where: { id: userId } })
}
