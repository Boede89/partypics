"use client"

import { useActionState } from "react"
import { savePrintSettings, type ActionState } from "@/app/actions/admin"
import { PRINT_THEMES } from "@/lib/print-themes"
import { primaryButton, textField } from "@/lib/ui"

const initial: ActionState = { error: "" }

export function PrintForm({
  albumId,
  themeId,
  headline,
  text,
}: {
  albumId: string
  themeId: string
  headline: string
  text: string
}) {
  const [state, action, pending] = useActionState(savePrintSettings, initial)

  return (
    <form action={action} className="space-y-4 rounded-[1.6rem] border border-line bg-paper p-6">
      <input type="hidden" name="id" value={albumId} />
      <h2 className="font-serif text-3xl tracking-tight">Tischkarte</h2>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Aussehen</legend>
        {PRINT_THEMES.map((theme) => (
          <label key={theme.id} className="flex gap-3 rounded-2xl border border-line px-4 py-3 text-sm">
            <input type="radio" name="themeId" value={theme.id} defaultChecked={theme.id === themeId} className="mt-1" />
            <span>
              <span className="block font-semibold">{theme.name}</span>
              <span className="text-muted">{theme.blurb}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <label className="block text-sm font-medium">
        Überschrift auf der Karte
        <input name="headline" defaultValue={headline} maxLength={80} required className={`${textField} mt-2`} />
      </label>
      <label className="block text-sm font-medium">
        Text
        <textarea name="text" defaultValue={text} maxLength={280} rows={4} className={`${textField} mt-2 resize-y`} />
      </label>
      {state.error && <p className="text-sm text-wine">{state.error}</p>}
      {state.notice && <p className="text-sm text-sage">{state.notice}</p>}
      <button type="submit" className={primaryButton} disabled={pending}>
        {pending ? "Speichert …" : "Kartentext sichern"}
      </button>
    </form>
  )
}
