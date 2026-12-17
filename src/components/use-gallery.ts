"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { GalleryMedia, GalleryPayload } from "@/lib/types"

const URL_TTL_MS = 8 * 60 * 1000

function mergeMedia(previous: GalleryMedia[], next: GalleryMedia[], forceUrls: boolean) {
  if (forceUrls || previous.length === 0) return next
  const previousById = new Map(previous.map((item) => [item.id, item]))
  let changed = next.length !== previous.length
  const merged = next.map((item) => {
    const current = previousById.get(item.id)
    if (!current) {
      changed = true
      return item
    }
    if (current.guestName !== item.guestName) changed = true
    return { ...item, thumbUrl: current.thumbUrl, viewUrl: current.viewUrl }
  })
  if (!changed && next.every((item, index) => item.id === previous[index]?.id)) return previous
  return merged
}

export function useGallery(slug: string, initial: GalleryPayload, intervalMs: number) {
  const [data, setData] = useState(initial)
  const fetchedAt = useRef(0)
  const alive = useRef(true)

  const refresh = useCallback(
    async (forceUrls = false) => {
      const response = await fetch(`/api/gallery/${slug}`, { cache: "no-store" })
      if (!alive.current) return
      if (!response.ok) {
        let detail = `Galerie konnte nicht geladen werden (${response.status}).`
        try {
          const body = (await response.json()) as { error?: string }
          if (body.error) detail = body.error
        } catch {
          // Die Antwort ist kein JSON.
        }
        throw new Error(detail)
      }
      const next = (await response.json()) as GalleryPayload
      if (!alive.current) return
      const stale = fetchedAt.current > 0 && Date.now() - fetchedAt.current > URL_TTL_MS
      const replaceUrls = forceUrls || stale
      setData((current) => ({
        album: next.album,
        media: mergeMedia(current.media, next.media, replaceUrls),
      }))
      if (replaceUrls || fetchedAt.current === 0) fetchedAt.current = Date.now()
    },
    [slug],
  )

  useEffect(() => {
    alive.current = true
    const tick = () => {
      if (!document.hidden) void refresh(false).catch(() => undefined)
    }
    const id = window.setInterval(tick, intervalMs)
    const onVisible = () => {
      if (!document.hidden) void refresh(false).catch(() => undefined)
    }
    document.addEventListener("visibilitychange", onVisible)
    return () => {
      alive.current = false
      window.clearInterval(id)
      document.removeEventListener("visibilitychange", onVisible)
    }
  }, [intervalMs, refresh])

  return { data, refresh }
}
