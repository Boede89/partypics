"use client"

import { useEffect, useRef, useState } from "react"
import type { GalleryMedia } from "@/lib/types"

function altText(item: GalleryMedia) {
  return item.guestName ? `Foto von ${item.guestName}` : item.fileName
}

function Tile({ item, onOpen }: { item: GalleryMedia; onOpen: () => void }) {
  const [failed, setFailed] = useState(false)
  const source = item.thumbUrl ?? (item.kind === "image" ? item.viewUrl : null)

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-line"
    >
      {item.kind === "video" ? (
        <video
          muted
          playsInline
          preload="metadata"
          src={item.viewUrl}
          className="aspect-[4/5] w-full object-cover"
        />
      ) : !failed && source ? (
        // Presigned URLs wechseln und lassen sich nicht sinnvoll über next/image bündeln.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={source}
          alt={altText(item)}
          className="aspect-[4/5] w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="flex aspect-[4/5] items-center justify-center px-3 text-center text-sm text-muted">
          Original gespeichert
        </span>
      )}
      {item.kind === "video" && (
        <span className="absolute left-2 top-2 rounded-full bg-ink/80 px-2 py-1 text-[11px] font-semibold uppercase tracking-wide text-white">
          Video
        </span>
      )}
      {item.guestName && (
        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/75 to-transparent px-3 pb-2 pt-8 text-sm text-white">
          {item.guestName}
        </span>
      )}
    </button>
  )
}

export function GalleryGrid({ media }: { media: GalleryMedia[] }) {
  const [openId, setOpenId] = useState<string | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const openIndex = media.findIndex((item) => item.id === openId)
  const open = openIndex >= 0 ? media[openIndex] : null

  const visible = Boolean(openId)
  useEffect(() => {
    const node = dialogRef.current
    if (!node || !visible) return
    if (!node.open) node.showModal()
    return () => {
      if (node.open) node.close()
    }
  }, [visible])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!open) return
      if (event.key === "ArrowRight") {
        setOpenId(media[(openIndex + 1) % media.length]?.id ?? null)
      }
      if (event.key === "ArrowLeft") {
        setOpenId(media[(openIndex - 1 + media.length) % media.length]?.id ?? null)
      }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [media, open, openIndex])

  if (media.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-dashed border-line px-6 py-16 text-center">
        <p className="font-serif text-3xl">Noch still hier</p>
        <p className="mt-2 text-muted">Das erste Foto eröffnet die Galerie.</p>
      </div>
    )
  }

  return (
    <>
      <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {media.map((item) => (
          <li key={item.id}>
            <Tile item={item} onOpen={() => setOpenId(item.id)} />
          </li>
        ))}
      </ul>

      {open && (
        <dialog
          ref={dialogRef}
          className="viewer m-0 h-full max-h-none w-full max-w-none items-center justify-center bg-transparent p-4 text-white"
          onClick={(event) => {
            if (event.target === event.currentTarget) setOpenId(null)
          }}
          onClose={() => setOpenId(null)}
        >
          <div className="relative flex max-h-full w-full max-w-5xl flex-col items-center">
            {open.kind === "video" ? (
              <video src={open.viewUrl} controls autoPlay playsInline className="max-h-[78vh] w-auto max-w-full rounded-xl" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={open.viewUrl} alt={altText(open)} className="max-h-[78vh] w-auto max-w-full rounded-xl object-contain" />
            )}
            <p className="mt-3 text-sm text-white/80">{open.guestName || open.fileName}</p>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                className="rounded-full bg-white/15 px-4 py-2 text-sm"
                onClick={() => setOpenId(media[(openIndex - 1 + media.length) % media.length]?.id ?? null)}
              >
                Zurück
              </button>
              <button type="button" className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#14180a]" onClick={() => setOpenId(null)}>
                Schließen
              </button>
              <button
                type="button"
                className="rounded-full bg-white/15 px-4 py-2 text-sm"
                onClick={() => setOpenId(media[(openIndex + 1) % media.length]?.id ?? null)}
              >
                Weiter
              </button>
            </div>
          </div>
        </dialog>
      )}
    </>
  )
}
