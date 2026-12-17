export function formatEventDate(date: Date) {
  return new Intl.DateTimeFormat("de-DE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date)
}

export function contributionLabel(photos: number, videos: number) {
  if (photos === 0 && videos === 0) return "Noch keine Beiträge"
  const parts: string[] = []
  if (photos > 0) parts.push(`${photos} ${photos === 1 ? "Foto" : "Fotos"}`)
  if (videos > 0) parts.push(`${videos} ${videos === 1 ? "Video" : "Videos"}`)
  return parts.join(" · ")
}
