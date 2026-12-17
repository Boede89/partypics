export const ADMIN_COOKIE = "pp_admin"
const PAYLOAD = "partypics-admin-v1"

export function adminPassword() {
  return process.env["ADMIN_PASSWORD"]?.trim() ?? ""
}

function toBase64Url(bytes: Uint8Array) {
  let binary = ""
  for (const byte of bytes) binary += String.fromCharCode(byte)
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")
}

export async function adminToken(password: string) {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  )
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(PAYLOAD),
  )
  return toBase64Url(new Uint8Array(signature))
}

export function safeEqual(leftValue: string, rightValue: string) {
  const encoder = new TextEncoder()
  const left = encoder.encode(leftValue)
  const right = encoder.encode(rightValue)
  const length = Math.max(left.length, right.length, 1)
  let mismatch = left.length === right.length ? 0 : 1
  for (let index = 0; index < length; index += 1) {
    mismatch |= (left[index] ?? 0) ^ (right[index] ?? 0)
  }
  return mismatch === 0
}
