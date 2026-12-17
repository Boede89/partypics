import { prisma } from "@/lib/prisma"
import { presignDownload } from "@/lib/s3"
import type { GalleryPayload } from "@/lib/types"

export async function loadGallery(slug: string): Promise<GalleryPayload | null> {
  const album = await prisma.album.findUnique({ where: { slug } })
  if (!album) return null

  const rows = await prisma.media.findMany({
    where: { albumId: album.id, status: "ready" },
    orderBy: { createdAt: "desc" },
  })

  const media = await Promise.all(
    rows.map(async (row) => ({
      id: row.id,
      kind: row.kind === "video" ? ("video" as const) : ("image" as const),
      guestName: row.guestName,
      fileName: row.fileName,
      mimeType: row.mimeType,
      createdAt: row.createdAt.toISOString(),
      thumbUrl: row.thumbnailKey ? await presignDownload(row.thumbnailKey) : null,
      viewUrl: await presignDownload(row.originalKey),
      width: row.width,
      height: row.height,
    })),
  )

  return {
    album: {
      title: album.title,
      slug: album.slug,
      welcomeText: album.welcomeText,
      eventDate: album.eventDate.toISOString(),
    },
    media,
  }
}
