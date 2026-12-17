import Link from "next/link"
import { Suspense } from "react"
import { connection } from "next/server"
import { notFound, redirect } from "next/navigation"
import { PrintButton } from "@/components/print-button"
import { TableCard } from "@/components/table-card"
import { formatEventDate } from "@/lib/format"
import { qrPngDataUrl } from "@/lib/qr"
import { isPrintTheme } from "@/lib/print-themes"
import { prisma } from "@/lib/prisma"
import { appBaseUrl } from "@/lib/urls"
import { currentUser } from "@/lib/user-session"

export default function OwnTableCardsPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense>
      <OwnTableCards params={params} />
    </Suspense>
  )
}

async function OwnTableCards({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  const user = await currentUser()
  if (!user) redirect("/konto/login")
  const { id } = await params
  const album = await prisma.album.findFirst({ where: { id, ownerId: user.id } })
  if (!album) notFound()

  const shareUrl = `${await appBaseUrl()}/album/${album.slug}`
  const qrSrc = await qrPngDataUrl(shareUrl, 480)
  const theme = isPrintTheme(album.printThemeId) ? album.printThemeId : "raster"
  const text = album.tableCardText || album.welcomeText || "Scannen und die eigenen Bilder ins Album legen."

  return (
    <main className="print-sheet mx-auto max-w-[210mm] px-4 py-6">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3 text-[#14180a]">
        <Link href={`/konto/alben/${album.id}/druck`} className="text-sm underline">
          Zurück
        </Link>
        <PrintButton />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <TableCard
            key={index}
            theme={theme}
            title={album.title}
            dateLabel={formatEventDate(album.eventDate)}
            headline={album.cardHeadline}
            text={text}
            qrSrc={qrSrc}
            demo={album.planStatus === "demo"}
          />
        ))}
      </div>
    </main>
  )
}
