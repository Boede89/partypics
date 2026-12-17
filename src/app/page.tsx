import Link from "next/link"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { primaryButton, secondaryButton } from "@/lib/ui"
import { formatEuro, FEST_PRICE_CENTS } from "@/lib/pricing"

const points = [
  { index: "01", title: "Album", text: "Titel, Datum und der Satz, den die Gäste zuerst lesen." },
  { index: "02", title: "Papier", text: "Tischkarten mit QR-Code und ein Stapel Fotoaufgaben, passend zum Fest." },
  { index: "03", title: "Leinwand", text: "Neue Bilder erscheinen von allein in der Diashow." },
  { index: "04", title: "Archiv", text: "Originale als ZIP, zwölf Monate lang, mit Zahlungsstand im Admin." },
]

export default function Home() {
  return (
    <div className="min-h-full">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-8">
        <section className="grid items-end gap-10 py-8 lg:grid-cols-[1.2fr_0.8fr] lg:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-wine">Feier · Album · Leinwand</p>
            <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-[0.95] tracking-tight sm:text-7xl">
              Der Abend bleibt nicht im Handy.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Partypics sammelt Fotos und Videos einer Feier über einen QR-Code. Gäste brauchen kein Konto. Ihr druckt die Karten, legt sie auf die Tische und seht die Bilder auf der Leinwand.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/admin" className={primaryButton}>
                Album anlegen
              </Link>
              <Link href="/preise" className={secondaryButton}>
                {formatEuro(FEST_PRICE_CENTS)} einmalig
              </Link>
            </div>
          </div>
          <ol className="divide-y divide-line border-y border-line">
            {points.map((point) => (
              <li key={point.index} className="grid grid-cols-[4rem_1fr] gap-3 py-4">
                <span className="font-serif text-2xl text-wine">{point.index}</span>
                <span>
                  <span className="block font-serif text-2xl">{point.title}</span>
                  <span className="mt-1 block text-sm leading-6 text-muted">{point.text}</span>
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-[1.6rem] bg-wine p-6 text-[#14180a] md:col-span-2">
            <h2 className="font-serif text-4xl tracking-tight">Tischkarten, die zum Fest passen</h2>
            <p className="mt-3 max-w-xl leading-7">
              Vier Looks: Raster, Bogen, Konfetti und Fluss. Auf jeder Karte stehen der Name des Albums, euer Text und der QR-Code. Ausdrucken, schneiden, auf den Tisch.
            </p>
          </article>
          <article className="rounded-[1.6rem] border border-line bg-paper p-6">
            <h2 className="font-serif text-3xl tracking-tight">Fotospiel</h2>
            <p className="mt-3 text-sm leading-6 text-muted">
              48 Aufgaben, von „jüngster und ältester Gast“ bis „nur die Schuhe“. Texte lassen sich streichen, ergänzen und auf Karten drucken.
            </p>
          </article>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
