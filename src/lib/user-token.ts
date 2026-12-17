import { adminPassword, safeEqual } from "@/lib/auth-token"

export const USER_COOKIE = "pp_user"
const PREFIX = "partypics-user-v1:"

function toBase64Url(bytes: Uint8Array) {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

async function sign(payload: string) {
  const password = adminPassword()
  if (!password) return ""
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  )
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(payload))
  return toBase64Url(new Uint8Array(signature))
}

export async function userCookieValue(userId: string) {
  const signature = await sign(`${PREFIX}${userId}`)
  if (!signature) return ""
  return `${userId}.${signature}`
}

export async function userIdFromCookie(value: string) {
  const dot = value.lastIndexOf(".")
  if (dot <= 0) return null
  const userId = value.slice(0, dot)
  const signature = value.slice(dot + 1)
  const expected = await sign(`${PREFIX}${userId}`)
  if (!expected || !safeEqual(signature, expected)) return null
  return userId
}
