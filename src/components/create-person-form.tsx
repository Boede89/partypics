"use client"

import { useActionState } from "react"
import { createPerson } from "@/app/actions/people"
import type { ActionState } from "@/app/actions/admin"
import { primaryButton, textField } from "@/lib/ui"

const initial: ActionState = { error: "" }

export function CreatePersonForm() {
  const [state, action, pending] = useActionState(createPerson, initial)

  return (
    <form action={action} className="space-y-4 rounded-[1.6rem] border border-line bg-paper p-6">
      <h2 className="font-serif text-3xl tracking-tight">Konto anlegen</h2>
      <p className="text-sm leading-6 text-muted">
        Ein kostenloses Konto legt Alben als Geschenk an. Das Passwort sagst du der Person selbst, eine Mail verschickt die App noch nicht.
      </p>
      <label className="block text-sm font-medium">
        Name
        <input name="name" maxLength={80} className={`${textField} mt-2`} />
      </label>
      <label className="block text-sm font-medium">
        E-Mail
        <input name="email" type="email" required className={`${textField} mt-2`} />
      </label>
      <label className="block text-sm font-medium">
        Passwort
        <input name="password" type="password" required minLength={8} maxLength={80} autoComplete="new-password" className={`${textField} mt-2`} />
      </label>
      <label className="flex items-start gap-3 text-sm leading-6">
        <input type="checkbox" name="complimentary" defaultChecked className="mt-1" />
        <span>Kostenlos. Neue Alben dieses Kontos sind Geschenke.</span>
      </label>
      {state.error && <p className="text-sm text-wine">{state.error}</p>}
      {state.notice && <p className="text-sm text-sage">{state.notice}</p>}
      <button type="submit" className={primaryButton} disabled={pending}>
        {pending ? "Legt an …" : "Konto anlegen"}
      </button>
    </form>
  )
}
