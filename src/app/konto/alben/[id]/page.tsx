import Link from "next/link"
import { Suspense } from "react"
import { connection } from "next/server"
import { notFound, redirect } from "next/navigation"
import { KontoHeader } from "@/components/konto-header"
import { PanelFallback } from "@/components/panel-fallback"
import { QrPanel } from "@/components/qr-panel"
import { formatEventDate } from "@/lib/format"
import { prisma } from "@/lib/prisma"
import { qrPngDataUrl } from "@/lib/qr"
import { albumIsOpen } from "@/lib/album-access"
import { DEMO_DAYS, DEMO_FILE_LIMIT, isLiveDemo } from "@/lib/demo"
import { statusLabel } from "@/lib/pricing"
import { appBaseUrl } from "@/lib/urls"
import { secondaryButton } from "@/lib/ui"
import { currentUser } from "@/lib/user-session"

export default function OwnAlbumPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <KontoHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-20">
        <Suspense fallback={<PanelFallback label="Album wird geladen …" />}>
          <OwnAlbum params={params} />
        </Suspense>
      </main>
    </>
  )
}

async function OwnAlbum({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  const user = await currentUser()
  if (!user) redirect("/konto/login")
  const { id } = await params
  const album = await prisma.album.findFirst({ where: { id, ownerId: user.id } })
  if (!album) notFound()
  const shareUrl = `${await appBaseUrl()}/album/${album.slug}`
  const qrSrc = await qrPngDataUrl(shareUrl)

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <QrPanel
        title={album.title}
        dateLabel={formatEventDate(album.eventDate)}
        welcome={album.welcomeText}
        url={shareUrl}
        slug={album.slug}
        qrSrc={qrSrc}
      />
      <section className="space-y-6">
        <Link href="/konto" className="text-sm text-muted hover:text-ink">
          Alle Alben
        </Link>
        <div>
          <h1 className="font-serif text-5xl tracking-tight">{album.title}</h1>
          <p className="mt-2 text-muted">{statusLabel(album.planStatus)}</p>
          {isLiveDemo(album) ? (
            <p className="mt-3 max-w-md text-sm leading-6 text-muted">
              Demo für {DEMO_DAYS} Tage und höchstens {DEMO_FILE_LIMIT} Dateien. Kein ZIP. Die Zahlung hebt das Limit auf und speichert die Bilder 12 Monate.
            </p>
          ) : albumIsOpen(album) ? null : (
            <p className="mt-3 max-w-md text-sm leading-6 text-muted">
              {album.planStatus === "demo"
                ? "Die Demo ist abgelaufen. Eine Zahlung macht daraus das echte Album."
                : "Gäste können den Link noch nicht benutzen. Das Album öffnet sich, sobald es bezahlt ist."}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`/album/${album.slug}`} className={secondaryButton} target="_blank">
            Gastseite
          </Link>
          <Link href={`/album/${album.slug}/live`} className={secondaryButton} target="_blank">
            Diashow
          </Link>
          {album.planStatus === "demo" ? (
            <span className={`${secondaryButton} opacity-50`}>ZIP nach der Zahlung</span>
          ) : (
            <a href={`/api/konto/alben/${album.id}/zip`} className={secondaryButton}>
              Originale als ZIP
            </a>
          )}
          <Link href={`/konto/alben/${album.id}/druck`} className={secondaryButton}>
            Druck und Fotospiel
          </Link>
        </div>
      </section>
    </div>
  )
}
