import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { primaryButton } from "@/lib/ui";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-5 py-20">
      <Wordmark />
      <h1 className="mt-8 font-serif text-5xl tracking-tight">Diese Seite gibt es nicht</h1>
      <p className="mt-3 text-muted">Der Link ist ungültig oder das Album wurde gelöscht.</p>
      <Link href="/" className={`${primaryButton} mt-8 self-start`}>
        Zur Startseite
      </Link>
    </main>
  );
}
