import { albumIsOpen } from "@/lib/album-access"
import { albumZipResponse } from "@/lib/album-zip"
import { prisma } from "@/lib/prisma"
import { currentUser } from "@/lib/user-session"

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await currentUser()
  if (!user) return Response.json({ error: "Nicht angemeldet." }, { status: 401 })
  const { id } = await context.params
  const album = await prisma.album.findFirst({
    where: { id, ownerId: user.id },
    select: { id: true, ownerId: true, planStatus: true, demoUntil: true },
  })
  if (!album) return new Response("Album nicht gefunden.", { status: 404 })
  if (album.planStatus === "demo" || !albumIsOpen(album)) {
    return Response.json(
      { error: album.planStatus === "demo" ? "In der Demo gibt es keinen ZIP-Download." : "Dieses Album ist noch nicht freigeschaltet." },
      { status: 403 },
    )
  }
  return albumZipResponse(id)
}
