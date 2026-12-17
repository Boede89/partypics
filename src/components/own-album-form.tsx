"use client"

import { useActionState, useState } from "react"
import { createOwnAlbum } from "@/app/actions/account"
import type { ActionState } from "@/app/actions/admin"
import { primaryButton, textField } from "@/lib/ui"

const initial: ActionState = { error: "" }

function today() {
  const date = new Date()
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function OwnAlbumForm({ complimentary }: { complimentary: boolean }) {
  const [state, action, pending] = useActionState(createOwnAlbum, initial)
  const [date, setDate] = useState(today)

  return (
    <form action={action} className="space-y-4 rounded-[1.6rem] border border-line bg-paper p-6">
      <h2 className="font-serif text-3xl tracking-tight">Album anlegen</h2>
      <p className="text-sm leading-6 text-muted">
        {complimentary
          ? "Dieses Konto ist kostenlos. Das Album wird als Geschenk geführt."
          : "Dieses Konto ist noch nicht als kostenlos markiert. Das Album startet als Probe."}
      </p>
      <label className="block text-sm font-medium">
        Titel
        <input name="title" required minLength={2} maxLength={80} className={`${textField} mt-2`} />
      </label>
      <label className="block text-sm font-medium">
        Datum
        <input name="eventDate" type="date" required value={date} onChange={(event) => setDate(event.target.value)} className={`${textField} mt-2`} />
      </label>
      <label className="block text-sm font-medium">
        Begrüßung
        <textarea name="welcomeText" maxLength={500} rows={4} className={`${textField} mt-2 resize-y`} />
      </label>
      {state.error && <p className="text-sm text-wine">{state.error}</p>}
      <button type="submit" className={primaryButton} disabled={pending}>
        {pending ? "Legt an …" : "Album anlegen"}
      </button>
    </form>
  )
}
