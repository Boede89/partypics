"use client"

import { useActionState } from "react"
import Link from "next/link"
import { registerUser } from "@/app/actions/account"
import type { ActionState } from "@/app/actions/admin"
import { Wordmark } from "@/components/wordmark"
import { primaryButton, textField } from "@/lib/ui"

const initial: ActionState = { error: "" }

export default function RegisterPage() {
  const [state, action, pending] = useActionState(registerUser, initial)

  return (
    <main className="mx-auto flex min-h-full w-full max-w-md flex-col justify-center px-5 py-16">
      <Wordmark />
      <section className="mt-8 rounded-[2rem] border border-line bg-paper p-7">
        <h1 className="font-serif text-4xl tracking-tight">Konto anlegen</h1>
        <p className="mt-2 text-sm leading-6 text-muted">
          Für dich als Gastgeber. Die Gäste deiner Feier brauchen kein Konto. Das erste Album ist eine Demo: drei Tage, 15 Dateien, kein ZIP.
        </p>
        <form action={action} className="mt-6 space-y-4">
          <label className="block text-sm font-medium" htmlFor="name">
            Name
          </label>
          <input id="name" name="name" maxLength={80} autoComplete="name" className={textField} />
          <label className="block text-sm font-medium" htmlFor="email">
            E-Mail
          </label>
          <input id="email" name="email" type="email" required autoComplete="username" className={textField} />
          <label className="block text-sm font-medium" htmlFor="password">
            Passwort
          </label>
          <input id="password" name="password" type="password" required minLength={8} maxLength={80} autoComplete="new-password" className={textField} />
          <label className="block text-sm font-medium" htmlFor="confirm">
            Passwort wiederholen
          </label>
          <input id="confirm" name="confirm" type="password" required minLength={8} maxLength={80} autoComplete="new-password" className={textField} />
          {state.error && <p className="text-sm text-wine">{state.error}</p>}
          <button type="submit" className={`${primaryButton} w-full`} disabled={pending}>
            {pending ? "Legt an …" : "Registrieren"}
          </button>
        </form>
        <p className="mt-4 text-sm text-muted">
          Schon ein Konto?{" "}
          <Link href="/konto/login" className="text-ink underline">
            Anmelden
          </Link>
        </p>
      </section>
    </main>
  )
}
