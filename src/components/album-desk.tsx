"use client"

import { useEffect } from "react"
import Link from "next/link"
import { GalleryGrid } from "@/components/gallery-grid"
import { GuestChallenge } from "@/components/guest-challenge"
import { GuestUploader } from "@/components/guest-uploader"
import { useGallery } from "@/components/use-gallery"
import { contributionLabel } from "@/lib/format"
import { secondaryButton } from "@/lib/ui"
import type { GalleryPayload } from "@/lib/types"

export function AlbumDesk({
  initial,
  maxMb,
  challenges,
  challengeIntro,
}: {
  initial: GalleryPayload
  maxMb: number
  challenges: string[]
  challengeIntro: string
}) {
  const { data, refresh } = useGallery(initial.album.slug, initial, 8000)
  const photos = data.media.filter((item) => item.kind === "image").length
  const videos = data.media.filter((item) => item.kind === "video").length

  useEffect(() => {
    document.title = `${data.album.title} · Partypics`
  }, [data.album.title])

  return (
    <div className="mt-8 space-y-8">
      <GuestChallenge title={data.album.title} intro={challengeIntro} tasks={challenges} />
      <GuestUploader slug={initial.album.slug} maxMb={maxMb} onUploaded={() => refresh(true)} />
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-serif text-4xl tracking-tight">Galerie</h2>
        <p className="text-sm text-muted">{contributionLabel(photos, videos)}</p>
      </div>
      <GalleryGrid media={data.media} />
      <p className="text-center">
        <Link href={`/album/${initial.album.slug}/live`} target="_blank" className={secondaryButton}>
          Live-Diashow öffnen
        </Link>
      </p>
    </div>
  )
}
