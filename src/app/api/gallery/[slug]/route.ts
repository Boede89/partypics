import { albumIsOpen } from "@/lib/album-access"
import { loadGallery } from "@/lib/gallery"
import { prisma } from "@/lib/prisma"

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  const album = await prisma.album.findUnique({
    where: { slug },
    select: { ownerId: true, planStatus: true, demoUntil: true },
  })
  if (!album) return Response.json({ error: "Album nicht gefunden." }, { status: 404 })
  if (!albumIsOpen(album)) {
    return Response.json({ error: "Dieses Album ist noch nicht freigeschaltet." }, { status: 403 })
  }
  const gallery = await loadGallery(slug)
  if (!gallery) {
    return Response.json({ error: "Album nicht gefunden." }, { status: 404 })
  }

  return Response.json(gallery, {
    headers: { "Cache-Control": "no-store" },
  })
}
