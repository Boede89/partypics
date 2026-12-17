import { Suspense } from "react"
import Link from "next/link"
import { connection } from "next/server"
import { UserLoginForm } from "@/components/user-login-form"
import { Wordmark } from "@/components/wordmark"
import { currentUser } from "@/lib/user-session"
import { secondaryButton } from "@/lib/ui"

export default function KontoLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  return (
    <Suspense fallback={<div className="min-h-full" />}>
      <LoginScreen searchParams={searchParams} />
    </Suspense>
  )
}

async function LoginScreen({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  await connection()
  const query = await searchParams
  const requested = Array.isArray(query.next) ? query.next[0] : query.next
  const next = requested && requested.startsWith("/konto") && !requested.startsWith("//") ? requested : ""
  const user = await currentUser()

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-5 py-16">
      <Wordmark />
      <section className="mt-8 rounded-[2rem] border border-line bg-paper p-7">
        <h1 className="font-serif text-4xl tracking-tight">Konto</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Für Gastgeber mit eigenem Zugang. Gäste der Feier melden sich hier nicht an.
        </p>
        {user ? (
          <Link href="/konto" className={`${secondaryButton} mt-6`}>
            Zu den Alben
          </Link>
        ) : (
          <div className="mt-6">
            <UserLoginForm next={next} />
            <p className="mt-4 text-sm text-muted">
              Noch kein Konto?{" "}
              <Link href="/konto/registrieren" className="text-ink underline">
                Registrieren
              </Link>
            </p>
          </div>
        )}
      </section>
    </main>
  )
}
