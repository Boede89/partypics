const IMAGE_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  heic: "image/heic",
  heif: "image/heif",
  avif: "image/avif",
}

const VIDEO_BY_EXT: Record<string, string> = {
  mp4: "video/mp4",
  m4v: "video/mp4",
  mov: "video/quicktime",
  webm: "video/webm",
  ogg: "video/ogg",
}

const IMAGE_MIME = new Set([...Object.values(IMAGE_BY_EXT), "image/jpg", "image/pjpeg"])
const VIDEO_MIME = new Set(Object.values(VIDEO_BY_EXT))

export function safeFileName(name: string) {
  const base = name.split(/[/\\]/).pop()?.trim() || "datei"
  const cleaned = base
    .replace(/[^\w.\- ()äöüÄÖÜß]+/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 100)
  return cleaned || "datei"
}

export function cleanGuestName(value: unknown) {
  if (typeof value !== "string") return null
  const cleaned = value.replace(/[\u0000-\u001f]/g, "").trim().slice(0, 60)
  return cleaned || null
}

export function classifyUpload(fileName: string, mimeType: string) {
  const safeName = safeFileName(fileName)
  const extension = safeName.includes(".") ? (safeName.split(".").pop()?.toLowerCase() ?? "") : ""
  const given = mimeType.trim().toLowerCase()

  let resolved = ""
  let kind: "image" | "video" | null = null

  if (IMAGE_MIME.has(given)) {
    resolved = given === "image/jpg" || given === "image/pjpeg" ? "image/jpeg" : given
    kind = "image"
  } else if (VIDEO_MIME.has(given)) {
    resolved = given
    kind = "video"
  } else if (IMAGE_BY_EXT[extension] && (given === "" || given === "application/octet-stream" || given.startsWith("image/"))) {
    resolved = IMAGE_BY_EXT[extension]
    kind = "image"
  } else if (VIDEO_BY_EXT[extension] && (given === "" || given === "application/octet-stream" || given.startsWith("video/"))) {
    resolved = VIDEO_BY_EXT[extension]
    kind = "video"
  }

  if (!kind) return null
  return { fileName: safeName, mimeType: resolved, kind }
}

export function originalObjectKey(albumId: string, mediaId: string, fileName: string) {
  return `albums/${albumId}/original/${mediaId}-${safeFileName(fileName)}`
}

export function thumbnailObjectKey(albumId: string, mediaId: string) {
  return `albums/${albumId}/thumbs/${mediaId}.webp`
}
