"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { isAdmin } from "@/lib/auth"
import { hashPassword } from "@/lib/password"
import { prisma } from "@/lib/prisma"
import type { ActionState } from "@/app/actions/admin"

function isUnique(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code?: string }).code === "P2002"
}

function cleanEmail(value: FormDataEntryValue | null) {
  return String(value ?? "").trim().toLowerCase()
}

function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160
}

export async function createPerson(_prev: ActionState, formData: FormData): Promise<ActionState> {
  if (!(await isAdmin())) return { error: "Bitte zuerst anmelden." }
  const email = cleanEmail(formData.get("email"))
  const name = String(formData.get("name") ?? "").trim().slice(0, 80)
  const password = String(formData.get("password") ?? "")
  if (!validEmail(email)) return { error: "Bitte eine gültige E-Mail eintragen." }
  if (password.length < 8 || password.length > 80) return { error: "Das Passwort braucht 8 bis 80 Zeichen." }

  try {
    await prisma.user.create({
      data: {
        email,
        name,
        passwordHash: await hashPassword(password),
        complimentary: formData.get("complimentary") === "on",
      },
    })
  } catch (error) {
    if (isUnique(error)) return { error: "Diese E-Mail hat schon ein Konto." }
    throw error
  }

  revalidatePath("/admin/nutzer")
  return { error: "", notice: "Konto angelegt. Das Passwort gibst du selbst weiter." }
}

export async function setPersonPassword(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin/login")
  const id = String(formData.get("id") ?? "")
  const password = String(formData.get("password") ?? "")
  if (password.length < 8 || password.length > 80) redirect("/admin/nutzer")
  await prisma.user.update({
    where: { id },
    data: { passwordHash: await hashPassword(password) },
  })
  revalidatePath("/admin/nutzer")
  redirect("/admin/nutzer")
}

export async function setComplimentary(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin/login")
  const id = String(formData.get("id") ?? "")
  const complimentary = formData.get("complimentary") === "1"
  await prisma.user.update({ where: { id }, data: { complimentary } })
  revalidatePath("/admin/nutzer")
  redirect("/admin/nutzer")
}

export async function deletePerson(formData: FormData) {
  if (!(await isAdmin())) redirect("/admin/login")
  const id = String(formData.get("id") ?? "")
  await prisma.album.updateMany({ where: { ownerId: id }, data: { ownerId: null } })
  await prisma.user.delete({ where: { id } }).catch(() => undefined)
  revalidatePath("/admin/nutzer")
  revalidatePath("/admin")
  redirect("/admin/nutzer")
}
