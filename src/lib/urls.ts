import { headers } from "next/headers"
import { env } from "@/lib/env"

export async function appBaseUrl() {
  const configured = env("APP_URL")?.trim()
  if (configured) return configured.replace(/\/$/, "")

  const headerList = await headers()
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "localhost:3000"
  const forwarded = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim()
  const proto = forwarded === "https" ? "https" : "http"
  return `${proto}://${host}`
}

export async function requestIsHttps() {
  const headerList = await headers()
  const forwarded = headerList.get("x-forwarded-proto")?.split(",")[0]?.trim()
  if (forwarded) return forwarded === "https"

  const host = headerList.get("host") ?? ""
  if (/^(localhost|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[0-1])\.)/.test(host)) {
    return false
  }
  return (env("APP_URL") ?? "").startsWith("https://")
}
