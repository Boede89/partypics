export function env(name: string) {
  const value = process.env[name]
  if (value == null) return undefined
  const trimmed = value.trim()
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1)
  }
  return trimmed
}

export function requireEnv(name: string) {
  const value = env(name)?.trim()
  if (!value) {
    throw new Error(`Umgebungsvariable ${name} fehlt. Vorlage: .env.example`)
  }
  return value
}

export function maxUploadMb() {
  const parsed = Number(env("MAX_UPLOAD_MB") ?? "200")
  if (!Number.isFinite(parsed) || parsed <= 0) return 200
  return Math.min(Math.floor(parsed), 1500)
}

export function maxUploadBytes() {
  return maxUploadMb() * 1024 * 1024
}
