"use client"

import { useFormStatus } from "react-dom"
import { deleteAlbum } from "@/app/actions/admin"

function Submit() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" className="text-sm text-wine underline-offset-4 hover:underline" disabled={pending}>
      {pending ? "Lösche …" : "Album löschen"}
    </button>
  )
}

export function DeleteAlbumButton({ id }: { id: string }) {
  return (
    <form
      action={deleteAlbum}
      className="no-print"
      onSubmit={(event) => {
        if (!window.confirm("Album und alle Einträge löschen? Die Dateien im Speicher werden mit entfernt.")) {
          event.preventDefault()
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Submit />
    </form>
  )
}
