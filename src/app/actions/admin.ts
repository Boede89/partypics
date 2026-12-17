"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { adminPassword, clearAdminCookie, isAdmin, setAdminCookie } from "@/lib/auth"
import { safeEqual } from "@/lib/auth-token"
import { deleteStoredObjects } from "@/lib/s3"
import { prisma } from "@/lib/prisma"
import { slugify } from "@/lib/slug"

export type ActionState = { error: string }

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
