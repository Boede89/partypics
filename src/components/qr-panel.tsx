"use client"

import { useState } from "react"
import { QrImage } from "@/components/qr-image"
import { primaryButton, secondaryButton } from "@/lib/ui"

export function QrPanel({
  title,
  dateLabel,
  welcome,
  url,
  slug,
  qrSrc,
}: {
  title: string
  dateLabel: string
  welcome: string
  url: string
  slug: string
  qrSrc: string
}) {
  const [copied, setCopied] = useState(false)

  async function copyLink() {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  function downloadPng() {
    const link = document.createElement("a")
    link.href = qrSrc
    link.download = `${slug}-qr.png`
    link.click()
  }

  return (
    <section className="print-area rounded-[2rem] border border-line bg-paper p-6 sm:p-8">
      <p className="text-xs uppercase tracking-[0.22em] text-wine">{dateLabel}</p>
      <h2 className="mt-2 font-serif text-4xl leading-tight tracking-tight">{title}</h2>
      <p className="mt-3 max-w-md whitespace-pre-wrap text-muted">
        {welcome || "Mit der Kamera scannen und Fotos hochladen."}
      </p>
      <div className="qr-print mt-6 inline-flex rounded-3xl bg-white p-4">
        <QrImage src={qrSrc} alt={`QR-Code für ${title}`} className="h-64 w-64" />
      </div>
      <p className="mt-4 break-all text-sm text-ink">{url}</p>
      <p className="mt-2 text-sm text-muted">Zum Drucken auf die Tische, an die Bar oder neben die Torte.</p>
      <div className="no-print mt-5 flex flex-wrap gap-2">
        <button type="button" className={primaryButton} onClick={() => window.print()}>
          Drucken
        </button>
        <button type="button" className={secondaryButton} onClick={downloadPng}>
          QR als PNG
        </button>
        <button type="button" className={secondaryButton} onClick={() => void copyLink()}>
          {copied ? "Kopiert" : "Link kopieren"}
        </button>
      </div>
    </section>
  )
}
