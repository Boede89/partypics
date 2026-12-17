"use client"

import { useActionState } from "react"
import { login, type ActionState } from "@/app/actions/admin"
import { primaryButton, textField } from "@/lib/ui"

const initial: ActionState = { error: "" }

export function LoginForm({ next }: { next: string }) {
  const [state, action, pending] = useActionState(login, initial)

  return (
    <form action={action} className="space-y-4">
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <label className="block text-sm font-medium" htmlFor="password">
        Passwort
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className={textField}
      />
      {state.error && <p className="text-sm text-wine">{state.error}</p>}
      <button type="submit" className={`${primaryButton} w-full`} disabled={pending}>
        {pending ? "Prüfe …" : "Anmelden"}
      </button>
    </form>
  )
}
