"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { QrImage } from "@/components/qr-image"
import { useGallery } from "@/components/use-gallery"
import type { GalleryPayload } from "@/lib/types"

const SLIDE_MS = 7000

export function LiveShow({
  initial,
  qrSrc,
  demo = false,
}: {
  initial: GalleryPayload
  qrSrc: string
  demo?: boolean
}) {
  const { data } = useGallery(initial.album.slug, initial, 4000)
  const slides = useMemo(
    () =>
      data.media
        .filter((item) => item.kind === "image" && (item.thumbUrl || item.viewUrl))
        .slice()
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [data.media],
  )
  const slideIds = slides.map((item) => item.id).join("\n")
  const [index, setIndex] = useState(() => Math.max(0, slides.length - 1))
  const [knownIds, setKnownIds] = useState(slideIds)
  const [paused, setPaused] = useState(false)
  const [fullReady, setFullReady] = useState(false)
  const [seenSlide, setSeenSlide] = useState(
    () => slides[Math.max(0, slides.length - 1)]?.id ?? "",
  )
  const [isFull, setIsFull] = useState(false)
  const stageRef = useRef<HTMLDivElement>(null)

  if (slideIds !== knownIds) {
    const previous = new Set(knownIds.split("\n").filter(Boolean))
    const nextIds = slides.map((item) => item.id)
    const fresh = nextIds.filter((id) => !previous.has(id))
    setKnownIds(slideIds)
    if (nextIds.length === 0) setIndex(0)
    else if (fresh.length > 0 && !paused) {
      const newest = fresh[fresh.length - 1]
      if (newest) setIndex(Math.max(0, nextIds.lastIndexOf(newest)))
    } else if (index >= nextIds.length) setIndex(0)
  }

  const slide = slides[index] ?? slides[0]
  const slideId = slide?.id ?? ""
  if (slideId !== seenSlide) {
    setSeenSlide(slideId)
    setFullReady(false)
  }

  useEffect(() => {
    document.title = `${data.album.title} · Diashow`
  }, [data.album.title])

  useEffect(() => {
    if (paused || slides.length < 2) return
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % slides.length)
    }, SLIDE_MS)
    return () => window.clearTimeout(timer)
  }, [index, paused, slides.length])

  useEffect(() => {
    const onFull = () => setIsFull(Boolean(document.fullscreenElement))
    document.addEventListener("fullscreenchange", onFull)
    return () => document.removeEventListener("fullscreenchange", onFull)
  }, [])

  function step(direction: number) {
    if (slides.length === 0) return
    setIndex((current) => (current + direction + slides.length) % slides.length)
  }

  function toggleFull() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void stageRef.current?.requestFullscreen()
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") step(1)
      if (event.key === "ArrowLeft") step(-1)
      if (event.key === " ") {
        event.preventDefault()
        setPaused((current) => !current)
      }
      if (event.key === "f" || event.key === "F") toggleFull()
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  })

  return (
    <div ref={stageRef} className="fixed inset-0 overflow-hidden bg-[#0c0b0a] text-[#f6f1e8]">
      {slide ? (
        <div className="absolute inset-0">
          {slide.thumbUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={slide.thumbUrl}
              alt=""
              className={`absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${fullReady ? "opacity-0" : "opacity-100"}`}
            />
          )}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={slide.viewUrl}
            src={slide.viewUrl}
            alt={slide.guestName ? `Foto von ${slide.guestName}` : data.album.title}
            onLoad={() => setFullReady(true)}
            className={`kenburns absolute inset-0 h-full w-full object-contain transition-opacity duration-700 ${
              fullReady || !slide.thumbUrl ? "opacity-100" : "opacity-0"
            }`}
          />
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center px-6 text-center">
          <p className="text-xs uppercase tracking-[0.28em] text-[#d7b48a]">Live</p>
          <h1 className="mt-4 max-w-3xl font-serif text-5xl leading-tight sm:text-7xl">{data.album.title}</h1>
          <p className="mt-4 max-w-xl text-lg text-white/70">
            {data.album.welcomeText || "Scannt den Code und ladet das erste Foto hoch."}
          </p>
        </div>
      )}

      <div className="absolute left-0 right-0 top-0 flex items-start justify-between gap-4 bg-gradient-to-b from-black/70 to-transparent p-5 sm:p-7">
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-[#d7b48a]">
            {demo ? "Demo · Partypics" : "Partypics"}
          </p>
          <h1 className="mt-1 max-w-[70vw] truncate font-serif text-2xl sm:text-4xl">{data.album.title}</h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => step(-1)} className="rounded-full bg-white/10 px-3 py-2 text-sm backdrop-blur">
            Zurück
          </button>
          <button type="button" onClick={() => setPaused((current) => !current)} className="rounded-full bg-white/10 px-3 py-2 text-sm backdrop-blur">
            {paused ? "Weiter" : "Pause"}
          </button>
          <button type="button" onClick={() => step(1)} className="rounded-full bg-white/10 px-3 py-2 text-sm backdrop-blur">
            Vor
          </button>
          <button type="button" onClick={toggleFull} className="rounded-full bg-white px-3 py-2 text-sm font-semibold text-[#14180a]">
            {isFull ? "Fenster" : "Vollbild"}
          </button>
        </div>
      </div>

      {slide?.guestName && (
        <p className="absolute bottom-24 left-5 text-lg text-white/90 sm:bottom-28 sm:left-7">{slide.guestName}</p>
      )}

      <div className="absolute bottom-6 right-5 rounded-3xl bg-white p-3 text-[#1c1915] shadow-2xl sm:bottom-8 sm:right-7">
        <QrImage src={qrSrc} alt={`QR-Code für ${data.album.title}`} className="h-[132px] w-[132px]" />
        <p className="mt-1 text-center text-[11px] font-semibold uppercase tracking-[0.14em]">Fotos hochladen</p>
      </div>

      {slides.length > 1 && !paused && (
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
          <div key={`${slide?.id ?? "leer"}-${index}`} className="slide-progress h-full bg-[#d7b48a]" />
        </div>
      )}
    </div>
  )
}
