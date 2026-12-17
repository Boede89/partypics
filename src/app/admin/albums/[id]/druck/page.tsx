import Link from "next/link"
import { Suspense } from "react"
import { connection } from "next/server"
import { notFound, redirect } from "next/navigation"
import { AdminHeader } from "@/components/admin-header"
import { ChallengeForm } from "@/components/challenge-form"
import { PanelFallback } from "@/components/panel-fallback"
import { PrintForm } from "@/components/print-form"
import { isAdmin } from "@/lib/auth"
import { DEFAULT_CHALLENGE_IDS, parseStringList } from "@/lib/photo-challenges"
import { isPrintTheme } from "@/lib/print-themes"
import { prisma } from "@/lib/prisma"
import { secondaryButton } from "@/lib/ui"

export default function PrintHubPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <div className="no-print">
        <AdminHeader />
      </div>
      <main className="mx-auto w-full max-w-6xl px-5 pb-20">
        <Suspense fallback={<PanelFallback label="Druckvorlagen werden geladen …" />}>
          <PrintHub params={params} />
        </Suspense>
      </main>
    </>
  )
}

async function PrintHub({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  if (!(await isAdmin())) redirect("/admin/login")
  const { id } = await params
  const album = await prisma.album.findUnique({ where: { id } })
  if (!album) notFound()

  const storedSelection = parseStringList(album.selectedChallengeIds)
  const selected = storedSelection.length > 0 ? storedSelection : DEFAULT_CHALLENGE_IDS
  const custom = parseStringList(album.customChallenges)

  return (
    <div className="space-y-8">
      <div>
        <Link href={`/admin/albums/${album.id}`} className="text-sm text-muted hover:text-ink">
          Zurück zum Album
        </Link>
        <h1 className="mt-3 font-serif text-5xl tracking-tight">{album.title}</h1>
        <p className="mt-2 max-w-2xl text-muted">
          Der Albumname steht auf jeder Karte. Überschrift und Aufgaben lassen sich an die Feier anpassen.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link href={`/admin/albums/${album.id}/druck/tischkarten`} className={secondaryButton}>
            Tischkarten ansehen
          </Link>
          <Link href={`/admin/albums/${album.id}/druck/fotospiel`} className={secondaryButton}>
            Aufgabenkarten ansehen
          </Link>
        </div>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <PrintForm
          albumId={album.id}
          themeId={isPrintTheme(album.printThemeId) ? album.printThemeId : "raster"}
          headline={album.cardHeadline}
          text={album.tableCardText}
        />
        <ChallengeForm
          albumId={album.id}
          enabled={album.challengeEnabled}
          intro={album.challengeIntro}
          selected={selected}
          customText={custom.join("\n")}
        />
      </div>
    </div>
  )
}
