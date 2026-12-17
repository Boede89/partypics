import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-20 w-full max-w-6xl border-t border-line px-5 py-8 text-sm text-muted">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p>Partypics · Fotos einer Feier, gesammelt über einen QR-Code.</p>
        <nav className="flex gap-4">
          <Link href="/ablauf" className="hover:text-ink">
            Ablauf
          </Link>
          <Link href="/preise" className="hover:text-ink">
            Preise
          </Link>
          <Link href="/fragen" className="hover:text-ink">
            Fragen
          </Link>
        </nav>
      </div>
      <p className="mt-4 max-w-2xl leading-6">
        Zum Testen läuft die App auf eurem eigenen Rechner und Speicher. Für Gäste außerhalb des eigenen Haushalts ist ein Server in der EU vorgesehen, mit verschlüsselter Adresse und einem Vertrag zur Auftragsverarbeitung.
      </p>
    </footer>
  )
}
