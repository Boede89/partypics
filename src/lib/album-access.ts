export function albumIsOpen(album: { ownerId: string | null; planStatus: string }) {
  if (!album.ownerId) return true
  return album.planStatus === "bezahlt" || album.planStatus === "geschenkt"
}
