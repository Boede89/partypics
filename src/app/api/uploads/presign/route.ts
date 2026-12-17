import { randomUUID } from "node:crypto"
import { classifyUpload, cleanGuestName, originalObjectKey } from "@/lib/files"
import { maxUploadBytes, maxUploadMb } from "@/lib/env"
import { albumIsOpen } from "@/lib/album-access"
import { DEMO_FILE_LIMIT } from "@/lib/demo"
import { prisma } from "@/lib/prisma"
import { presignUpload } from "@/lib/s3"

type PresignBody = {
  slug?: unknown
  fileName?: unknown
  mimeType?: unknown
  sizeBytes?: unknown
  guestName?: unknown
}

export async function POST(request: Request) {
  let body: PresignBody
  try {
    body = (await request.json()) as PresignBody
  } catch {
    return Response.json({ error: "Ungültige Anfrage." }, { status: 400 })
  }

  const slug = typeof body.slug === "string" ? body.slug : ""
  const fileName = typeof body.fileName === "string" ? body.fileName : ""
  const mimeType = typeof body.mimeType === "string" ? body.mimeType : ""
  const sizeBytes = typeof body.sizeBytes === "number" ? body.sizeBytes : Number(body.sizeBytes)
  const classified = classifyUpload(fileName, mimeType)

  if (!slug || !classified) {
    return Response.json(
      { error: "Dieser Dateityp wird nicht unterstützt." },
      { status: 400 },
    )
  }
  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0 || sizeBytes > maxUploadBytes()) {
    return Response.json(
      { error: `Dateien dürfen höchstens ${maxUploadMb()} MB groß sein.` },
      { status: 400 },
    )
  }

  const album = await prisma.album.findUnique({ where: { slug } })
  if (!album) {
    return Response.json({ error: "Album nicht gefunden." }, { status: 404 })
  }
  if (!albumIsOpen(album)) {
    return Response.json(
      { error: album.planStatus === "demo" ? "Die Demo ist abgelaufen." : "Dieses Album ist noch nicht freigeschaltet." },
      { status: 403 },
    )
  }
  if (album.planStatus === "demo") {
    const used = await prisma.media.count({
      where: { albumId: album.id, status: { in: ["pending", "ready"] } },
    })
    if (used >= DEMO_FILE_LIMIT) {
      return Response.json(
        { error: `Die Demo fasst ${DEMO_FILE_LIMIT} Dateien. Danach ist Schluss.` },
        { status: 403 },
      )
    }
  }

  const mediaId = randomUUID()
  const key = originalObjectKey(album.id, mediaId, classified.fileName)

  await prisma.media.create({
    data: {
      id: mediaId,
      albumId: album.id,
      guestName: cleanGuestName(body.guestName),
      originalKey: key,
      fileName: classified.fileName,
      mimeType: classified.mimeType,
      kind: classified.kind,
      sizeBytes,
      status: "pending",
    },
  })

  try {
    const uploadUrl = await presignUpload(key, classified.mimeType)
    return Response.json({
      mediaId,
      uploadUrl,
      contentType: classified.mimeType,
    })
  } catch (error) {
    console.error("Presign fehlgeschlagen", error)
    await prisma.media.delete({ where: { id: mediaId } }).catch(() => undefined)
    const detail = error instanceof Error && error.message.trim() ? error.message.trim() : "Unbekannter Fehler"
    return Response.json(
      { error: `Presigned URL: ${detail}` },
      { status: 503 },
    )
  }
}
