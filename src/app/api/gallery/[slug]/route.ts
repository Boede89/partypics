import { loadGallery } from "@/lib/gallery"

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params
  const gallery = await loadGallery(slug)
  if (!gallery) {
    return Response.json({ error: "Album nicht gefunden." }, { status: 404 })
  }

  return Response.json(gallery, {
    headers: { "Cache-Control": "no-store" },
  })
}
