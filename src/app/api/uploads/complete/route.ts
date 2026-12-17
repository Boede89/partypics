import { GetObjectCommand } from "@aws-sdk/client-s3"
import sharp from "sharp"
import { thumbnailObjectKey } from "@/lib/files"
import { albumIsOpen } from "@/lib/album-access"
import { prisma } from "@/lib/prisma"
import { bucketName, putObject, s3 } from "@/lib/s3"

const MAX_PREVIEW_BYTES = 8 * 1024 * 1024
const MAX_SERVER_THUMB_BYTES = 120 * 1024 * 1024

function errorText(error: unknown) {
  if (error instanceof Error && error.message.trim()) return error.message.trim()
  return "Unbekannter Fehler"
}

async function toThumbnail(input: Buffer) {
  const { data, info } = await sharp(input, {
    failOn: "none",
    limitInputPixels: 250_000_000,
  })
    .rotate()
    .resize(960, 960, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 74 })
    .toBuffer({ resolveWithObject: true })

  return { buffer: data, width: info.width, height: info.height }
}

async function readOriginal(key: string, sizeBytes: number) {
  if (sizeBytes > MAX_SERVER_THUMB_BYTES) return null
  const object = await s3().send(
    new GetObjectCommand({
      Bucket: bucketName(),
      Key: key,
    }),
  )
  const body = object.Body
  if (!body || !("transformToByteArray" in body)) return null
  const bytes = await body.transformToByteArray()
  return Buffer.from(bytes)
}

export async function POST(request: Request) {
  const form = await request.formData()
  const mediaId = String(form.get("mediaId") ?? "")
  if (!mediaId) {
    return Response.json({ error: "Upload unvollständig." }, { status: 400 })
  }

  const media = await prisma.media.findUnique({
    where: { id: mediaId },
    include: { album: { select: { ownerId: true, planStatus: true, demoUntil: true } } },
  })
  if (!media) {
    return Response.json({ error: "Upload nicht gefunden." }, { status: 404 })
  }
  if (!albumIsOpen(media.album)) {
    return Response.json({ error: "Dieses Album ist noch nicht freigeschaltet." }, { status: 403 })
  }
  if (media.status === "ready") {
    return Response.json({ ok: true })
  }

  let thumbnailKey: string | null = null
  let width: number | null = null
  let height: number | null = null
  let warning: string | null = null

  if (media.kind === "image") {
    const preview = form.get("preview")
    let source: Buffer | null = null
    try {
      source = await readOriginal(media.originalKey, media.sizeBytes)
    } catch (error) {
      warning = `Original lesen: ${errorText(error)}`
    }
    if (!source && preview instanceof Blob && preview.size > 0 && preview.size <= MAX_PREVIEW_BYTES) {
      source = Buffer.from(await preview.arrayBuffer())
    }
    if (!source) {
      warning =
        warning ??
        (media.sizeBytes > MAX_SERVER_THUMB_BYTES
          ? "Vorschaubild: Die Datei ist zu groß, um sie auf dem Server zu drehen und zu verkleinern."
          : "Vorschaubild: Das Original liegt nicht im Speicher.")
    } else {
      try {
        const thumb = await toThumbnail(source)
        thumbnailKey = thumbnailObjectKey(media.albumId, media.id)
        await putObject(thumbnailKey, thumb.buffer, "image/webp")
        width = thumb.width
        height = thumb.height
        warning = null
      } catch (error) {
        warning = `Vorschaubild: ${errorText(error)}`
        console.error("Thumbnail fehlgeschlagen", media.id, error)
      }
    }
  }

  await prisma.media.update({
    where: { id: media.id },
    data: {
      status: "ready",
      thumbnailKey,
      width,
      height,
    },
  })

  return Response.json({ ok: true, warning })
}
