import type { Metadata } from "next"
import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { primaryButton } from "@/lib/ui"
import { FEST_PRICE_CENTS, RETENTION_MONTHS, formatEuro } from "@/lib/pricing"

export const metadata: Metadata = { title: "Preise" }

const rows = [
  ["Album, QR-Code, Diashow", "Ja", "Ja"],
  ["Tischkarten und Fotospiel", "Ja", "Ja"],
  ["Gäste ohne Konto", "Ja", "Ja"],
  ["Originale als ZIP", "Zum Prüfen", "Ja"],
  ["Speicherdauer", `${RETENTION_MONTHS} Monate ab Festtag`, `${RETENTION_MONTHS} Monate ab Festtag`],
  ["Preis", "0 €", formatEuro(FEST_PRICE_CENTS)],
]

export default function PreisePage() {
  return (
    <div className="min-h-full">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-wine">Einmal zahlen</p>
        <h1 className="mt-4 max-w-3xl font-serif text-5xl tracking-tight sm:text-6xl">Probe zum Einrichten. Fest für den Abend.</h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">
          Kein Abo. Die Probe bleibt bei 0 € und reicht, um Karten, Upload und Leinwand zu testen. Das Fest kostet {formatEuro(FEST_PRICE_CENTS)} einmalig. Die Bilder bleiben {RETENTION_MONTHS} Monate ab dem Datum der Feier gespeichert.
        </p>

        <div className="mt-10 overflow-x-auto rounded-[1.6rem] border border-line">
          <table className="w-full min-w-[36rem] text-left text-sm">
            <thead className="bg-paper text-muted">
              <tr>
                <th className="px-4 py-3 font-medium"> </th>
                <th className="px-4 py-3 font-medium">Probe</th>
                <th className="px-4 py-3 font-medium">Fest</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]} className="border-t border-line">
                  {row.map((cell) => (
                    <td key={cell} className="px-4 py-3">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-6 max-w-2xl text-sm leading-6 text-muted">
          Die Kartenzahlung wird angebunden, sobald der Server in der EU steht. Bis dahin erfasst ihr den Zahlungseingang im Admin: Betrag, Datum, Notiz und das Datum, bis zu dem die Bilder liegen bleiben.
        </p>
        <Link href="/admin" className={`${primaryButton} mt-8`}>
          Album anlegen
        </Link>
      </main>
      <SiteFooter />
    </div>
  )
}
