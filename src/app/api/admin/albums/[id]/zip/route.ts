import { isAdmin } from "@/lib/auth"
import { albumZipResponse } from "@/lib/album-zip"

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Nicht angemeldet." }, { status: 401 })
  }
  const { id } = await context.params
  return albumZipResponse(id)
}
