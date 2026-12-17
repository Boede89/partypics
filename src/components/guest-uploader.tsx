"use client"

import { useRef, useState, useSyncExternalStore } from "react"
import { classifyUpload } from "@/lib/files"
import { primaryButton, secondaryButton, textField } from "@/lib/ui"

type QueueItem = {
  key: string
  name: string
  progress: number
  status: "uploading" | "processing" | "done" | "error"
  error?: string
}

function fileLabel(file: File) {
  return file.name.trim() || "Foto"
}

function readGuestName() {
  return window.localStorage.getItem("partypics-guest-name") ?? ""
}

function subscribeGuestName(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange)
  return () => window.removeEventListener("storage", onStoreChange)
}

async function readError(response: Response) {
  try {
    const data = (await response.json()) as { error?: string }
    if (data.error) return data.error
  } catch {
    // Die Antwort ist kein JSON.
  }
  return `Upload fehlgeschlagen (${response.status}).`
}

function putFile(url: string, file: File, contentType: string, onProgress: (value: number) => void) {
  return new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open("PUT", url)
    xhr.setRequestHeader("Content-Type", contentType)
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(event.loaded / event.total)
    }
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) resolve()
      else reject(new Error(storageError(xhr)))
    }
    xhr.onerror = () =>
      reject(
        new Error(
          "S3-Upload: Netzwerkfehler. Der Browser erreicht den Speicher nicht, oder CORS blockiert die Anfrage.",
        ),
      )
    xhr.send(file)
  })
}

function timeout<T>(ms: number) {
  return new Promise<T | null>((resolve) => {
    window.setTimeout(() => resolve(null), ms)
  })
}

function storageError(xhr: XMLHttpRequest) {
  const raw = xhr.responseText?.replace(/\s+/g, " ").trim() ?? ""
  const message = raw.match(/<Message>([^<]+)<\/Message>/)?.[1]?.trim()
  const code = raw.match(/<Code>([^<]+)<\/Code>/)?.[1]?.trim()
  if (message) return `S3-Upload: ${code ? `${code}: ` : ""}${message}`
  if (raw) return `S3-Upload: abgelehnt (${xhr.status}). ${raw.slice(0, 240)}`
  return `S3-Upload: abgelehnt (${xhr.status}).`
}

async function previewImage(file: File) {
  if (!file.type.startsWith("image/") || file.type.includes("heic") || file.type.includes("heif")) {
    return null
  }
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" })
    const maxEdge = 1600
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(1, Math.round(bitmap.width * scale))
    const height = Math.max(1, Math.round(bitmap.height * scale))
    const canvas = document.createElement("canvas")
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext("2d")
    if (!context) return null
    context.drawImage(bitmap, 0, 0, width, height)
    bitmap.close()
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.82))
    return blob
  } catch {
    return null
  }
}

export function GuestUploader({
  slug,
  maxMb,
  onUploaded,
}: {
  slug: string
  maxMb: number
  onUploaded: () => Promise<void> | void
}) {
  const storedName = useSyncExternalStore(subscribeGuestName, readGuestName, () => "")
  const [draftName, setDraftName] = useState<string | null>(null)
  const name = draftName ?? storedName
  const [items, setItems] = useState<QueueItem[]>([])
  const [notice, setNotice] = useState<string | null>(null)
  const [dragging, setDragging] = useState(false)
  const queueRef = useRef<File[]>([])
  const draining = useRef(false)
  const lastPick = useRef({ signature: "", at: 0 })
  const onPickRef = useRef<(event: { currentTarget: EventTarget | null }) => void>(() => undefined)
  const filesInputId = `guest-files-${slug}`
  const cameraInputId = `guest-camera-${slug}`

  function rememberName(value: string) {
    setDraftName(value)
    window.localStorage.setItem("partypics-guest-name", value)
  }

  function patch(key: string, update: Partial<QueueItem>) {
    setItems((current) => current.map((item) => (item.key === key ? { ...item, ...update } : item)))
  }

  async function uploadOne(file: File, guestName: string) {
    const key = `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`
    const name = fileLabel(file)
    setItems((current) => [
      { key, name, progress: 0, status: "uploading" as const },
      ...current,
    ].slice(0, 12))

    const classified = classifyUpload(file.name, file.type)
    if (!classified) {
      const detail = "Dieser Dateityp wird nicht unterstützt."
      patch(key, { status: "error", error: detail })
      setNotice(detail)
      return
    }
    if (file.size > maxMb * 1024 * 1024) {
      const detail = `Höchstens ${maxMb} MB pro Datei.`
      patch(key, { status: "error", error: detail })
      setNotice(detail)
      return
    }

    try {
      const presign = await fetch("/api/uploads/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          fileName: file.name,
          mimeType: classified.mimeType,
          sizeBytes: file.size,
          guestName,
        }),
      })
      if (!presign.ok) throw new Error(await readError(presign))
      const signed = (await presign.json()) as {
        mediaId: string
        uploadUrl: string
        contentType: string
      }

      await putFile(signed.uploadUrl, file, signed.contentType, (progress) => {
        patch(key, { progress: progress * 0.9 })
      })

      patch(key, { status: "processing", progress: 0.94 })
      const preview =
        classified.kind === "image" ? await Promise.race([previewImage(file), timeout<Blob | null>(6000)]) : null
      const complete = new FormData()
      complete.set("mediaId", signed.mediaId)
      if (preview) complete.set("preview", preview, "preview.jpg")
      const done = await fetch("/api/uploads/complete", { method: "POST", body: complete })
      const payload = (await done.json().catch(() => null)) as { error?: string; warning?: string } | null
      if (!done.ok) throw new Error(payload?.error || `Upload fehlgeschlagen (${done.status}).`)

      patch(key, { status: "done", progress: 1, error: payload?.warning })
      if (payload?.warning) setNotice(payload.warning)
      try {
        await onUploaded()
      } catch (error) {
        const detail = error instanceof Error ? error.message : "Galerie konnte nicht aktualisiert werden."
        setNotice(detail)
      }
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Upload fehlgeschlagen."
      patch(key, { status: "error", error: detail })
      setNotice(detail)
    }
  }

  function onPick(event: { currentTarget: EventTarget | null }) {
    const input = event.currentTarget
    if (!(input instanceof HTMLInputElement)) return
    const selected = Array.from(input.files ?? [])
    if (selected.length === 0) {
      if (Date.now() - lastPick.current.at > 800) {
        setNotice("Keine Datei erkannt. Bitte die Auswahl erneut bestätigen.")
      }
      return
    }
    const signature = selected.map((file) => `${file.name}:${file.size}:${file.lastModified}`).join("|")
    const now = Date.now()
    if (signature === lastPick.current.signature && now - lastPick.current.at < 1200) {
      input.value = ""
      return
    }
    lastPick.current = { signature, at: now }
    input.value = ""
    const label = selected.length === 1 ? fileLabel(selected[0]!) : `${selected.length} Dateien`
    setNotice(`Wird hochgeladen: ${label}`)
    void takeFiles(selected)
  }

  onPickRef.current = onPick

  function bindPicker(node: HTMLInputElement | null) {
    if (!node || node.dataset.picker === "1") return
    node.dataset.picker = "1"
    node.addEventListener("change", (event) => onPickRef.current(event))
  }

  async function takeFiles(incoming: File[]) {
    if (incoming.length === 0) return
    queueRef.current.push(...incoming)
    if (draining.current) return
    draining.current = true
    const guestName = name.trim()
    try {
      const workers = Array.from({ length: Math.min(2, queueRef.current.length) }, async () => {
        while (queueRef.current.length > 0) {
          const file = queueRef.current.shift()
          if (file) await uploadOne(file, guestName)
        }
      })
      await Promise.all(workers)
    } finally {
      draining.current = false
      if (queueRef.current.length > 0) {
        const rest = queueRef.current.splice(0)
        void takeFiles(rest)
      } else {
        setNotice((current) => (current?.startsWith("Wird hochgeladen") ? null : current))
      }
    }
  }

  return (
    <section className="rounded-[2rem] border border-line bg-paper/90 p-4 shadow-[0_24px_70px_-40px_rgba(28,25,21,0.55)] sm:p-6">
      <label className="block text-sm font-medium text-ink" htmlFor="guest-name">
        Euer Name <span className="font-normal text-muted">optional</span>
      </label>
      <input
        id="guest-name"
        value={name}
        onChange={(event) => rememberName(event.target.value)}
        maxLength={60}
        placeholder="Wie dürfen wir euch nennen?"
        className={`${textField} mt-2`}
        autoComplete="name"
      />

      <div
        onDragOver={(event) => {
          event.preventDefault()
          setDragging(true)
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault()
          setDragging(false)
          void takeFiles(Array.from(event.dataTransfer.files))
        }}
        className={`relative mt-5 rounded-[1.5rem] border border-dashed px-4 py-10 text-center transition ${
          dragging ? "border-wine bg-wine/5" : "border-gold/70 bg-white/50"
        }`}
      >
        <p className="font-serif text-3xl text-ink">Fotos und Videos hier ablegen</p>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted">
          Mehrere Dateien auf einmal. JPEG, PNG, HEIC, WebP, GIF, MP4 und MOV, bis {maxMb} MB pro Datei.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <label htmlFor={filesInputId} className={`${primaryButton} relative cursor-pointer`}>
            Dateien wählen
            <input
              ref={bindPicker}
              id={filesInputId}
              type="file"
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
              accept="image/*,video/*,.heic,.heif"
              multiple
              onChange={onPick}
            />
          </label>
          <label htmlFor={cameraInputId} className={`${secondaryButton} relative cursor-pointer`}>
            Kamera
            <input
              ref={bindPicker}
              id={cameraInputId}
              type="file"
              accept="image/*"
              capture="environment"
              className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
              onChange={onPick}
            />
          </label>
        </div>
      </div>

      {notice && (
        <p
          role="alert"
          className={`mt-5 rounded-2xl px-4 py-3 text-sm ${
            notice.startsWith("Wird hochgeladen")
              ? "bg-sage/10 text-ink"
              : "border border-wine/30 bg-wine/10 text-wine"
          }`}
        >
          {notice}
        </p>
      )}

      {items.length > 0 && (
        <ul className="mt-4 space-y-3" aria-live="polite">
          {items.map((item) => {
            const percent = Math.round(item.progress * 100)
            const statusText =
              item.status === "done"
                ? item.error ?? "Im Album gespeichert"
                : item.status === "uploading"
                  ? `Wird hochgeladen… ${percent}%`
                  : item.status === "processing"
                    ? "Vorschaubild wird erstellt…"
                    : (item.error ?? "Upload fehlgeschlagen.")
            return (
              <li key={item.key} className="rounded-2xl bg-white/70 px-3 py-3">
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate font-medium">{item.name}</span>
                  <span className={item.status === "error" || (item.status === "done" && item.error) ? "text-right text-wine" : "text-muted"}>
                    {statusText}
                  </span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <div
                    className={`h-full rounded-full transition-[width] ${item.status === "error" ? "bg-wine" : "bg-sage"}`}
                    style={{ width: `${item.status === "error" ? 100 : percent}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
