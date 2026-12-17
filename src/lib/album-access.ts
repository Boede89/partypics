import { isLiveDemo } from "@/lib/demo"

export function albumIsOpen(
  album: { ownerId: string | null; planStatus: string; demoUntil?: Date | null },
  now = new Date(),
) {
  if (!album.ownerId) return true
  if (album.planStatus === "bezahlt" || album.planStatus === "geschenkt") return true
  return isLiveDemo({ planStatus: album.planStatus, demoUntil: album.demoUntil ?? null }, now)
}
