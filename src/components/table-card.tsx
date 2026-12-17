import { QrImage } from "@/components/qr-image"
import type { PrintThemeId } from "@/lib/print-themes"

const frames: Record<PrintThemeId, string> = {
  raster: "border-[3px] border-[#14180a] bg-white text-[#14180a]",
  bogen: "border border-[#14180a] bg-[#f7f4ee] text-[#14180a]",
  konfetti: "border-[3px] border-[#ff6b4a] bg-white text-[#14180a]",
  fluss: "border-[3px] border-[#1d4a3e] bg-white text-[#14211c]",
}

const bars: Record<PrintThemeId, string> = {
  raster: "bg-[#d6f25c] text-[#14180a]",
  bogen: "bg-[#14180a] text-white",
  konfetti: "bg-[#ff6b4a] text-white",
  fluss: "bg-[#1d4a3e] text-[#e7fff6]",
}

export function TableCard({
  theme,
  title,
  dateLabel,
  headline,
  text,
  qrSrc,
  demo = false,
}: {
  theme: PrintThemeId
  title: string
  dateLabel: string
  headline: string
  text: string
  qrSrc: string
  demo?: boolean
}) {
  return (
    <article className={`print-card flex min-h-[118mm] flex-col ${frames[theme]}`}>
      <div className={`flex items-center justify-between px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] ${bars[theme]}`}>
        <span>{demo ? "Demo · Partypics" : "Partypics"}</span>
        <span>{dateLabel}</span>
      </div>
      <div className="flex flex-1 flex-col px-5 py-4">
        <h2 className="font-serif text-4xl leading-none tracking-tight">{title}</h2>
        <p className="mt-3 text-sm font-semibold uppercase tracking-[0.16em]">{headline}</p>
        <p className="mt-2 max-w-sm text-sm leading-6">{text}</p>
        <div className="mt-auto flex items-end justify-between gap-4 pt-4">
          <QrImage src={qrSrc} alt={`QR-Code für ${title}`} className="h-28 w-28" />
          <p className="max-w-[34mm] text-right text-[11px] leading-4">Scannen und Foto ins Album legen.</p>
        </div>
      </div>
    </article>
  )
}
