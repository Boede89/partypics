import Link from "next/link"
import { Wordmark } from "@/components/wordmark"
import { secondaryButton } from "@/lib/ui"

const links = [
  { href: "/ablauf", label: "Ablauf" },
  { href: "/preise", label: "Preise" },
  { href: "/fragen", label: "Fragen" },
]

export function SiteHeader() {
  return (
    <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
      <Wordmark />
      <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className="hover:text-ink">
            {link.label}
          </Link>
        ))}
        <Link href="/konto/registrieren" className="hover:text-ink">
          Registrieren
        </Link>
        <Link href="/konto/login" className="hover:text-ink">
          Konto
        </Link>
        <Link href="/admin" className={secondaryButton}>
          Album öffnen
        </Link>
      </nav>
    </header>
  )
}
