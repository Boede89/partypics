"use client"

import { useActionState } from "react"
import { saveChallenges, type ActionState } from "@/app/actions/admin"
import { PHOTO_CHALLENGES, categories } from "@/lib/photo-challenges"
import { primaryButton, textField } from "@/lib/ui"

const initial: ActionState = { error: "" }

export function ChallengeForm({
  albumId,
  enabled,
  intro,
  selected,
  customText,
}: {
  albumId: string
  enabled: boolean
  intro: string
  selected: string[]
  customText: string
}) {
  const [state, action, pending] = useActionState(saveChallenges, initial)
  const chosen = new Set(selected)

  return (
    <form action={action} className="space-y-4 rounded-[1.6rem] border border-line bg-paper p-6">
      <input type="hidden" name="id" value={albumId} />
      <h2 className="font-serif text-3xl tracking-tight">Fotospiel</h2>
      <label className="flex items-center gap-3 text-sm font-medium">
        <input type="checkbox" name="enabled" defaultChecked={enabled} />
        Aufgaben auf der Gästeseite zeigen
      </label>
      <label className="block text-sm font-medium">
        Satz unter der Aufgabe
        <input name="intro" defaultValue={intro} maxLength={200} className={`${textField} mt-2`} />
      </label>
      <div className="space-y-5">
        {categories().map((category) => (
          <fieldset key={category}>
            <legend className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">{category}</legend>
            <div className="mt-2 space-y-2">
              {PHOTO_CHALLENGES.filter((task) => task.category === category).map((task) => (
                <label key={task.id} className="flex gap-3 text-sm leading-6">
                  <input type="checkbox" name="task" value={task.id} defaultChecked={chosen.has(task.id)} className="mt-1" />
                  <span>{task.text}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
      <label className="block text-sm font-medium">
        Eigene Aufgaben, eine pro Zeile
        <textarea name="custom" defaultValue={customText} rows={5} maxLength={2000} className={`${textField} mt-2 resize-y`} />
      </label>
      {state.error && <p className="text-sm text-wine">{state.error}</p>}
      {state.notice && <p className="text-sm text-sage">{state.notice}</p>}
      <button type="submit" className={primaryButton} disabled={pending}>
        {pending ? "Speichert …" : "Aufgaben sichern"}
      </button>
    </form>
  )
}
