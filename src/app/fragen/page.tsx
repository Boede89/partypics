import type { Metadata } from "next"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"
import { FEST_PRICE_CENTS, RETENTION_MONTHS, formatEuro } from "@/lib/pricing"

export const metadata: Metadata = { title: "Fragen" }

const questions = [
  {
    q: "Brauchen die Gäste eine App oder ein Konto?",
    a: "Nein. Der QR-Code öffnet eine Seite im Browser. Wer möchte, trägt einen Namen ein, damit später klar ist, von wem ein Bild stammt.",
  },
  {
    q: "Was steht auf den Tischkarten?",
    a: "Immer der Name des Albums, das Datum, eure Überschrift, euer Text und der QR-Code. Das Aussehen wählt ihr aus vier Vorlagen.",
  },
  {
    q: "Wie funktioniert das Fotospiel?",
    a: "Jede Karte nennt eine Aufgabe, zum Beispiel den jüngsten und den ältesten Gast gemeinsam zu fotografieren. Die Gäste sehen auf der Albumseite zusätzlich eine zufällige Aufgabe und können eine andere ziehen.",
  },
  {
    q: "Werden die Dateien verkleinert?",
    a: "Die Originale bleiben in Originalgröße im Speicher. Für die Galerie und die Diashow gibt es zusätzlich ein kleines Vorschaubild.",
  },
  {
    q: "Wie lange bleiben die Bilder liegen?",
    a: `${RETENTION_MONTHS} Monate ab dem Datum der Feier. Das Enddatum steht im Admin und lässt sich dort anpassen. Danach soll das Album geleert werden.`,
  },
  {
    q: "Was kostet ein Fest?",
    a: `Die Probe ist kostenlos. Ein Fest kostet ${formatEuro(FEST_PRICE_CENTS)} einmalig, ohne Abo. Den Zahlungseingang tragt ihr im Admin ein, bis die Kartenzahlung angebunden ist.`,
  },
  {
    q: "Wo liegen die Fotos?",
    a: "Beim Testen auf dem Speicher, den ihr selbst betreibt. Für den späteren Verkauf ist ein Server und ein Objektspeicher in der EU vorgesehen. Die Fotos gehören den Gästen und euch, nicht der Plattform.",
  },
  {
    q: "Sieht man die Bilder schon auf der Feier?",
    a: "Ja. Die Diashow öffnet ihr auf einem Laptop am Beamer oder Fernseher. Neue Fotos rücken nach, der QR-Code bleibt sichtbar.",
  },
]

export default function FragenPage() {
  return (
    <div className="min-h-full">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-5 pb-8">
        <h1 className="font-serif text-5xl tracking-tight sm:text-6xl">Gut zu wissen</h1>
        <div className="mt-8 divide-y divide-line border-y border-line">
          {questions.map((item) => (
            <details key={item.q} className="group py-4">
              <summary className="cursor-pointer list-none font-serif text-2xl tracking-tight [&::-webkit-details-marker]:hidden">
                {item.q}
              </summary>
              <p className="mt-3 leading-7 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
