import { randomBytes } from "node:crypto"

export function slugify(title: string) {
  const normalized = title
    .trim()
    .toLowerCase()
    .replace(/ß/g, "ss")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42)

  const suffix = randomBytes(3).toString("hex")
  return `${normalized || "album"}-${suffix}`
}
