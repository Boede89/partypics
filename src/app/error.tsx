"use client";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-full max-w-xl flex-col justify-center px-5 py-20">
      <h1 className="font-serif text-5xl tracking-tight">Das hat nicht geklappt</h1>
      <p className="mt-3 text-muted">Bitte erneut versuchen. Wenn es bleibt, Server-Log und die .env prüfen.</p>
      <button type="button" onClick={reset} className="mt-8 self-start rounded-full bg-wine px-5 py-3 text-sm font-semibold text-white">
        Erneut versuchen
      </button>
    </main>
  );
}
