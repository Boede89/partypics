"use client"

import { useActionState, useState } from "react"
import { createAlbum, type ActionState } from "@/app/actions/admin"
import { primaryButton, textField } from "@/lib/ui"

const initial: ActionState = { error: "" }

function today() {
  const date = new Date()
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000)
  return local.toISOString().slice(0, 10)
}

export function CreateAlbumForm() {
  const [state, action, pending] = useActionState(createAlbum, initial)
  const [date, setDate] = useState(today)

  return (
    <form action={action} className="rounded-[2rem] border border-line bg-paper p-6 shadow-[0_24px_70px_-42px_rgba(28,25,21,0.6)]">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">Neues Album</p>
      <h2 className="mt-2 font-serif text-4xl tracking-tight">Die Feier anlegen</h2>
      <div className="mt-6 space-y-4">
        <div>
          <label className="text-sm font-medium" htmlFor="title">
            Titel
          </label>
          <input id="title" name="title" required minLength={2} maxLength={80} placeholder="Anna & Jonas" className={`${textField} mt-2`} />
        </div>
        <div>
          <label className="text-sm font-medium" htmlFor="eventDate">
            Datum
          </label>
          <input
            id="eventDate"
            name="eventDate"
            type="date"
            required
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className={`${textField} mt-2`}
          />
        </div>
        <div>
          <label className="text-sm font-medium" htmlFor="welcomeText">
            Begrüßungstext
          </label>
          <textarea
            id="welcomeText"
            name="welcomeText"
            maxLength={500}
            rows={4}
            placeholder="Schön, dass ihr da seid. Teilt die Momente, die wir selbst verpassen."
            className={`${textField} mt-2 resize-y`}
          />
        </div>
        <label className="flex items-start gap-3 text-sm leading-6">
          <input type="checkbox" name="gift" className="mt-1" />
          <span>Als Geschenk anlegen. QR-Code, Druck, Fotospiel, Diashow und ZIP bleiben kostenlos.</span>
        </label>
        {state.error && <p className="text-sm text-wine">{state.error}</p>}
        <button type="submit" className={primaryButton} disabled={pending}>
          {pending ? "Legt an …" : "Album anlegen"}
        </button>
      </div>
    </form>
  )
}
