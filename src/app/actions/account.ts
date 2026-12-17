"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { hashPassword, verifyPassword } from "@/lib/password"
import { prisma } from "@/lib/prisma"
import { addMonths, giftFields } from "@/lib/pricing"
import { slugify } from "@/lib/slug"
import { clearUserCookie, currentUser, setUserCookie } from "@/lib/user-session"
import type { ActionState } from "@/app/actions/admin"

const loginFailures: number[] = []

function tooManyLogins() {
  const now = Date.now()
  while (loginFailures.length > 0 && now - (loginFailures[0] ?? now) > 10 * 60 * 1000) {
    loginFailures.shift()
  }
  return loginFailures.length >= 8
}

function safeNext(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return "/konto"
  if (!value.startsWith("/konto") || value.startsWith("//") || value.includes("\\")) return "/konto"
  return value
}

function isUnique(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "P2002"
}

export async function loginUser(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (tooManyLogins()) return { error: "Zu viele Versuche. Bitte ein paar Minuten warten." }
  const email = String(formData.get("email") ?? "").trim().toLowerCase()
  const password = String(formData.get("password") ?? "")
  const user = await prisma.user.findUnique({ where: { email } })
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    loginFailures.push(Date.now())
    return { error: "E-Mail oder Passwort stimmt nicht." }
  }
  loginFailures.length = 0
  await setUserCookie(user.id)
  redirect(safeNext(formData.get("next")))
}

export async function logoutUser() {
  await clearUserCookie()
  redirect("/konto/login")
}

export async function createOwnAlbum(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const user = await currentUser()
  if (!user) return { error: "Bitte zuerst anmelden." }

  const title = String(formData.get("title") ?? "").trim().replace(/\s+/g, " ")
  const eventDate = String(formData.get("eventDate") ?? "")
  const welcomeText = String(formData.get("welcomeText") ?? "").trim()
  if (title.length < 2 || title.length > 80) return { error: "Der Titel braucht 2 bis 80 Zeichen." }
  if (welcomeText.length > 500) return { error: "Der Begrüßungstext darf höchstens 500 Zeichen haben." }
  const date = new Date(`${eventDate}T12:00:00`)
  if (!eventDate || Number.isNaN(date.getTime())) return { error: "Bitte ein Datum wählen." }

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
          ownerId: user.id,
          ...(user.complimentary ? giftFields() : { planTier: "probe", planStatus: "offen" }),
        },
      })
      createdId = album.id
      break
    } catch (error) {
      if (!isUnique(error) || attempt === 4) throw error
    }
  }

  if (!createdId) return { error: "Das Album konnte nicht angelegt werden." }
  revalidatePath("/konto")
  revalidatePath("/admin")
  redirect(`/konto/alben/${createdId}`)
}
