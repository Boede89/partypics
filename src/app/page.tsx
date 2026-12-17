import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { primaryButton, secondaryButton } from "@/lib/ui";

const steps = [
  {
    number: "01",
    title: "Album anlegen",
    text: "Titel, Datum und ein Satz, den die Gäste zuerst lesen.",
  },
  {
    number: "02",
    title: "QR-Code drucken",
    text: "Auf die Tische, an die Bar, neben die Torte. Scannen reicht.",
  },
  {
    number: "03",
    title: "Leinwand an",
    text: "Neue Fotos erscheinen von allein in der Diashow.",
  },
];

export default function Home() {
  return (
    <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-5">
      <header className="flex items-center justify-between py-5">
        <Wordmark />
        <Link href="/admin" className={secondaryButton}>
          Admin
        </Link>
      </header>

      <main className="flex-1 pb-20">
        <section className="grid items-center gap-12 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:py-16">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-wine">Hochzeiten und Feste</p>
            <h1 className="mt-4 max-w-xl font-serif text-5xl leading-[1.02] tracking-tight sm:text-7xl">
              Ein QR-Code.
              <span className="block">Alle Fotos des Abends.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted">
              Gäste scannen, laden Bilder und Videos hoch und ihr seht sie auf der Leinwand. Ohne App, ohne Konto, auf eurem eigenen Speicher.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/admin" className={primaryButton}>
                Album anlegen
              </Link>
              <a href="#ablauf" className={secondaryButton}>
                So läuft es
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -left-6 top-10 h-40 w-32 -rotate-6 rounded-2xl bg-sage/80 shadow-xl" />
            <div className="absolute -right-4 bottom-8 h-36 w-28 rotate-6 rounded-2xl bg-gold/80 shadow-xl" />
            <article className="relative rounded-[2rem] border border-line bg-paper px-8 py-10 shadow-[0_30px_80px_-40px_rgba(28,25,21,0.7)]">
              <p className="text-xs uppercase tracking-[0.24em] text-wine">12. Juni</p>
              <h2 className="mt-3 font-serif text-5xl leading-none">Anna & Jonas</h2>
              <p className="mt-4 text-muted">Scannt uns und schickt die Momente, die wir selbst verpassen.</p>
              <div className="mt-8 grid grid-cols-5 gap-1.5" aria-hidden="true">
                {Array.from({ length: 25 }, (_, index) => (
                  <span
                    key={index}
                    className={`aspect-square rounded-[3px] ${[0, 1, 3, 4, 5, 9, 10, 14, 15, 19, 20, 21, 23, 24].includes(index) ? "bg-ink" : index % 3 === 0 ? "bg-wine" : "bg-line"}`}
                  />
                ))}
              </div>
            </article>
          </div>
        </section>

        <section id="ablauf" className="grid gap-4 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.number} className="rounded-[1.6rem] border border-line bg-paper/80 p-6">
              <p className="font-serif text-2xl text-gold">{step.number}</p>
              <h2 className="mt-3 font-serif text-3xl">{step.title}</h2>
              <p className="mt-2 leading-7 text-muted">{step.text}</p>
            </article>
          ))}
        </section>
      </main>

      <footer className="border-t border-line py-6 text-sm text-muted">
        Die Fotos bleiben auf dem Speicher, den ihr selbst betreibt.
      </footer>
    </div>
  );
}
