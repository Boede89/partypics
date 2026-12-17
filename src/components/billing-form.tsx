"use client"

import { useActionState } from "react"
import { saveBilling, type ActionState } from "@/app/actions/admin"
import { primaryButton, textField } from "@/lib/ui"
import { formatEuro } from "@/lib/pricing"

const initial: ActionState = { error: "" }

export function BillingForm({
  albumId,
  planTier,
  planStatus,
  paidCents,
  paidAt,
  retentionUntil,
  paymentNote,
}: {
  albumId: string
  planTier: string
  planStatus: string
  paidCents: string
  paidAt: string
  retentionUntil: string
  paymentNote: string
}) {
  const [state, action, pending] = useActionState(saveBilling, initial)

  return (
    <form action={action} className="space-y-4 rounded-[1.6rem] border border-line bg-paper p-6">
      <input type="hidden" name="id" value={albumId} />
      <div>
        <h2 className="font-serif text-3xl tracking-tight">Zahlung und Speicher</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Kartenzahlung folgt später. Bis dahin trägst du den Eingang hier ein. Bezahlt oder Geschenkt beendet eine Demo: das Limit von 15 Dateien fällt weg, der ZIP-Download geht, und der Speicher gilt 12 Monate ab dem Festtag. Die Fest-Karte kostet {formatEuro(4900)}.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Paket
          <select name="planTier" defaultValue={planTier === "fest" ? "fest" : "probe"} className={`${textField} mt-2`}>
            <option value="probe">Probe, 0 €</option>
            <option value="fest">Fest, 49 €</option>
          </select>
        </label>
        <label className="text-sm font-medium">
          Stand
          <select name="planStatus" defaultValue={planStatus} className={`${textField} mt-2`}>
            <option value="offen">Offen</option>
            <option value="demo">Demo</option>
            <option value="geschenkt">Geschenkt</option>
            <option value="bezahlt">Bezahlt</option>
            <option value="beendet">Beendet</option>
          </select>
        </label>
        <label className="text-sm font-medium">
          Betrag in Euro
          <input name="paidEuro" defaultValue={paidCents} inputMode="decimal" className={`${textField} mt-2`} />
        </label>
        <label className="text-sm font-medium">
          Bezahlt am
          <input name="paidAt" type="date" defaultValue={paidAt} className={`${textField} mt-2`} />
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          Speicher bis
          <input name="retentionUntil" type="date" defaultValue={retentionUntil} className={`${textField} mt-2`} />
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          Notiz zur Zahlung
          <textarea name="paymentNote" defaultValue={paymentNote} maxLength={300} rows={3} className={`${textField} mt-2 resize-y`} />
        </label>
      </div>
      {state.error && <p className="text-sm text-wine">{state.error}</p>}
      {state.notice && <p className="text-sm text-sage">{state.notice}</p>}
      <button type="submit" className={primaryButton} disabled={pending}>
        {pending ? "Speichert …" : "Angaben sichern"}
      </button>
    </form>
  )
}
