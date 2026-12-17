export const FEST_PRICE_CENTS = 4900
export const RETENTION_MONTHS = 12

export function addMonths(date: Date, months: number) {
  const next = new Date(date)
  next.setMonth(next.getMonth() + months)
  return next
}

export function retentionDate(eventDate: Date, stored: Date | null) {
  if (stored) return stored
  return addMonths(eventDate, RETENTION_MONTHS)
}

export function formatEuro(cents: number) {
  return new Intl.NumberFormat("de-DE", {
    style: "currency",
    currency: "EUR",
  }).format(cents / 100)
}

export function planLabel(tier: string) {
  return tier === "fest" ? "Fest" : "Probe"
}

export function statusLabel(status: string) {
  if (status === "demo") return "Demo"
  if (status === "bezahlt") return "Bezahlt"
  if (status === "geschenkt") return "Geschenkt"
  if (status === "beendet") return "Beendet"
  return "Offen"
}

export function giftFields() {
  return {
    planTier: "fest",
    planStatus: "geschenkt",
    paidCents: 0,
    paidAt: null,
  }
}

export function dateInputValue(date: Date | null) {
  if (!date) return ""
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function parseEuroToCents(value: string) {
  const normalized = value.trim().replace(/\s/g, "").replace("€", "").replace(",", ".")
  if (!normalized) return 0
  const amount = Number(normalized)
  if (!Number.isFinite(amount) || amount < 0 || amount > 100000) return null
  return Math.round(amount * 100)
}

export function parseDay(value: string) {
  if (!value) return null
  const date = new Date(`${value}T12:00:00`)
  if (Number.isNaN(date.getTime())) return null
  return date
}
