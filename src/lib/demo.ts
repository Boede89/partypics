export const DEMO_FILE_LIMIT = 15
export const DEMO_DAYS = 3

export function addDays(date: Date, days: number) {
  const next = new Date(date)
  next.setDate(next.getDate() + days)
  return next
}

export function isLiveDemo(
  album: { planStatus: string; demoUntil: Date | null },
  now = new Date(),
) {
  return album.planStatus === "demo" && album.demoUntil !== null && album.demoUntil.getTime() > now.getTime()
}
