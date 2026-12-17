"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { adminPassword, clearAdminCookie, isAdmin, setAdminCookie } from "@/lib/auth"
import { safeEqual } from "@/lib/auth-token"
import { deleteStoredObjects } from "@/lib/s3"
import { prisma } from "@/lib/prisma"
import { isPrintTheme } from "@/lib/print-themes"
import { FEST_PRICE_CENTS, addMonths, giftFields, parseDay, parseEuroToCents } from "@/lib/pricing"
import { currentUser } from "@/lib/user-session"
import { slugify } from "@/lib/slug"

export type ActionState = { error: string; notice?: string }

const loginFailures: number[] = []

function tooManyLogins() {
  const now = Date.now()
  while (loginFailures.length > 0 && now - (loginFailures[0] ?? now) > 10 * 60 * 1000) {
    loginFailures.shift()
  }
  return loginFailures.length >= 8
}

function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/admin"
  if (!value.startsWith("/admin") || value.startsWith("//") || value.includes("\\")) {
    return "/admin"
  }
  return value
}

function isUnique(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "P2002"
  )
}

export async function login(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const expected = adminPassword()
  if (!expected) {
    return {
      error: "ADMIN_PASSWORD ist nicht gesetzt. Trag das Passwort in die .env ein und starte neu.",
    }
  }
  if (tooManyLogins()) {
    return { error: "Zu viele Versuche. Bitte ein paar Minuten warten." }
  }

  const password = String(formData.get("password") ?? "")
  if (!safeEqual(password, expected)) {
    loginFailures.push(Date.now())
    return { error: "Das Passwort stimmt nicht." }
  }

  loginFailures.length = 0
  await setAdminCookie()
  redirect(safeNext(formData.get("next")))
}

export async function logout() {
  await clearAdminCookie()
  redirect("/admin/login")
}

export async function createAlbum(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAdmin())) return { error: "Bitte zuerst anmelden." }

  const title = String(formData.get("title") ?? "").trim().replace(/\s+/g, " ")
  const eventDate = String(formData.get("eventDate") ?? "")
  const welcomeText = String(formData.get("welcomeText") ?? "").trim()

  if (title.length < 2 || title.length > 80) {
    return { error: "Der Titel braucht 2 bis 80 Zeichen." }
  }
  if (welcomeText.length > 500) {
    return { error: "Der Begrüßungstext darf höchstens 500 Zeichen haben." }
  }

  const date = new Date(`${eventDate}T12:00:00`)
  if (!eventDate || Number.isNaN(date.getTime())) {
    return { error: "Bitte ein Datum wählen." }
  }

  let createdId: string | null = null
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      const album = await prisma.album.create({
        data: {
          title,
          eventDate: date,
          welcomeText,
          slug: slugify(title),
          tableCardText: welcomeText || "Scannen und die eigenen Bilder ins Album legen.",
          retentionUntil: addMonths(date, 12),
          ...(formData.get("gift") === "on" ? giftFields() : { planTier: "probe", planStatus: "offen" }),
        },
      })
      createdId = album.id
      break
    } catch (error) {
      if (!isUnique(error) || attempt === 4) throw error
    }
  }

  if (!createdId) return { error: "Das Album konnte nicht angelegt werden." }
  revalidatePath("/admin")
  redirect(`/admin/albums/${createdId}`)
}

export async function deleteAlbum(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin/login")

  const id = String(formData.get("id") ?? "")
  const album = await prisma.album.findUnique({
    where: { id },
    include: { media: true },
  })
  if (!album) redirect("/admin")

  const keys = album.media.flatMap((item) =>
    [item.originalKey, item.thumbnailKey].filter((key): key is string => Boolean(key)),
  )

  await prisma.album.delete({ where: { id } })
  try {
    await deleteStoredObjects(keys)
  } catch (error) {
    console.error("Speicherobjekte konnten nicht gelöscht werden", error)
  }

  revalidatePath("/admin")
  redirect("/admin")
}

async function ownedAlbum(id: string) {
  if (!(await isAdmin())) return null
  if (!id) return null
  return prisma.album.findUnique({ where: { id } })
}

async function editableAlbum(id: string) {
  if (!id) return null
  const album = await prisma.album.findUnique({ where: { id } })
  if (!album) return null
  if (await isAdmin()) return album
  const user = await currentUser()
  if (user && album.ownerId === user.id) return album
  return null
}

export async function savePrintSettings(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("id") ?? "")
  const album = await editableAlbum(id)
  if (!album) return { error: "Bitte zuerst anmelden." }

  const themeId = String(formData.get("themeId") ?? "")
  const headline = String(formData.get("headline") ?? "").trim()
  const text = String(formData.get("text") ?? "").trim()
  if (!isPrintTheme(themeId)) return { error: "Bitte ein Aussehen wählen." }
  if (headline.length < 2 || headline.length > 80) return { error: "Die Überschrift braucht 2 bis 80 Zeichen." }
  if (text.length > 280) return { error: "Der Kartentext darf höchstens 280 Zeichen haben." }

  await prisma.album.update({
    where: { id },
    data: { printThemeId: themeId, cardHeadline: headline, tableCardText: text },
  })
  revalidatePath(`/admin/albums/${id}`)
  revalidatePath(`/admin/albums/${id}/druck`)
  revalidatePath(`/konto/alben/${id}/druck`)
  return { error: "", notice: "Tischkarte gespeichert." }
}

export async function saveChallenges(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("id") ?? "")
  const album = await editableAlbum(id)
  if (!album) return { error: "Bitte zuerst anmelden." }

  const intro = String(formData.get("intro") ?? "").trim()
  if (intro.length > 200) return { error: "Der Satz unter der Aufgabe ist zu lang." }
  const ids = formData
    .getAll("task")
    .filter((value): value is string => typeof value === "string")
    .slice(0, 48)
  const custom = String(formData.get("custom") ?? "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .slice(0, 40)
    .map((line) => line.slice(0, 160))
  if (ids.length === 0 && custom.length === 0) {
    return { error: "Mindestens eine Aufgabe auswählen oder selbst schreiben." }
  }

  await prisma.album.update({
    where: { id },
    data: {
      challengeEnabled: formData.get("enabled") === "on",
      challengeIntro: intro,
      selectedChallengeIds: JSON.stringify(ids),
      customChallenges: JSON.stringify(custom),
    },
  })
  revalidatePath(`/album/${album.slug}`)
  revalidatePath(`/admin/albums/${id}/druck`)
  revalidatePath(`/konto/alben/${id}/druck`)
  return { error: "", notice: "Fotospiel gespeichert." }
}

export async function saveBilling(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const id = String(formData.get("id") ?? "")
  const album = await ownedAlbum(id)
  if (!album) return { error: "Bitte zuerst anmelden." }

  const planTier = String(formData.get("planTier") ?? "")
  const planStatus = String(formData.get("planStatus") ?? "")
  if (planTier !== "probe" && planTier !== "fest") return { error: "Unbekanntes Paket." }
  if (!["offen", "demo", "bezahlt", "beendet", "geschenkt"].includes(planStatus)) return { error: "Unbekannter Stand." }

  const cents = parseEuroToCents(String(formData.get("paidEuro") ?? ""))
  if (cents === null) return { error: "Der Betrag ist keine gültige Zahl." }
  const paidAt = parseDay(String(formData.get("paidAt") ?? ""))
  const retentionUntil = parseDay(String(formData.get("retentionUntil") ?? ""))
  const paymentNote = String(formData.get("paymentNote") ?? "").trim()
  if (paymentNote.length > 300) return { error: "Die Notiz darf höchstens 300 Zeichen haben." }
  if (String(formData.get("paidAt") ?? "") && !paidAt) return { error: "Das Zahldatum stimmt nicht." }
  if (String(formData.get("retentionUntil") ?? "") && !retentionUntil) return { error: "Das Speicherdatum stimmt nicht." }

  const gifted = planStatus === "geschenkt"
  const unlock = gifted || planStatus === "bezahlt"
  const resolvedPaidAt = gifted ? null : planStatus === "bezahlt" ? paidAt ?? new Date() : paidAt
  const resolvedCents = gifted ? 0 : planTier === "fest" && cents === 0 && planStatus === "bezahlt" ? FEST_PRICE_CENTS : cents

  await prisma.album.update({
    where: { id },
    data: {
      planTier: unlock ? "fest" : planTier,
      planStatus,
      paidCents: resolvedCents,
      paidAt: resolvedPaidAt,
      paymentNote,
      retentionUntil: unlock ? retentionUntil ?? addMonths(album.eventDate, 12) : retentionUntil ?? album.retentionUntil,
      demoUntil: unlock ? null : album.demoUntil,
    },
  })
  revalidatePath("/admin")
  revalidatePath(`/admin/albums/${id}`)
  return { error: "", notice: "Zahlung gespeichert." }
}
