import type { Metadata } from "next"
import { SiteFooter } from "@/components/site-footer"
import { SiteHeader } from "@/components/site-header"

export const metadata: Metadata = { title: "Ablauf" }

const steps = [
  {
    title: "Album anlegen",
    text: "Name der Feier, Datum und ein kurzer Satz für die Gäste. Daraus wird der Link und der QR-Code.",
  },
  {
    title: "Karten drucken",
    text: "Im Album unter Druck & Fotospiel stehen vier Looks. Überschrift und Text gehören euch. Der Albumname steht immer auf der Karte.",
  },
  {
    title: "Aufgaben mischen",
    text: "Ihr wählt aus 48 Fotoaufgaben oder schreibt eigene. Acht Karten passen auf ein A4-Blatt, mit Schnittkante.",
  },
  {
    title: "Gäste scannen",
    text: "Die Handykamera öffnet das Album im Browser. Ein Name ist freiwillig. Fotos und Videos gehen direkt in den Speicher, nicht durch den Gruppenchat.",
  },
  {
    title: "Leinwand einschalten",
    text: "Die Diashow läuft im Browser am Beamer. Neue Bilder kommen nach wenigen Sekunden, der QR-Code bleibt in der Ecke.",
  },
  {
    title: "Danach herunterladen",
    text: "Die Originale gibt es als ZIP. Im Admin seht ihr, welches Album bezahlt ist und bis wann der Speicher gilt.",
  },
]

export default function AblaufPage() {
  return (
    <div className="min-h-full">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-8">
        <h1 className="max-w-3xl font-serif text-5xl tracking-tight sm:text-6xl">Vom Tisch bis zur Leinwand.</h1>
        <ol className="mt-10 grid gap-4 md:grid-cols-2">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-[1.6rem] border border-line bg-paper p-6">
              <p className="font-serif text-2xl text-wine">{String(index + 1).padStart(2, "0")}</p>
              <h2 className="mt-2 font-serif text-3xl">{step.title}</h2>
              <p className="mt-2 leading-7 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </main>
      <SiteFooter />
    </div>
  )
}
