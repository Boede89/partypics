import { Suspense } from "react"
import { connection } from "next/server"
import { notFound, redirect } from "next/navigation"
import { KontoHeader } from "@/components/konto-header"
import { PanelFallback } from "@/components/panel-fallback"
import { PrintStudio } from "@/components/print-studio"
import { prisma } from "@/lib/prisma"
import { currentUser } from "@/lib/user-session"

export default function OwnPrintPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <KontoHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-20">
        <Suspense fallback={<PanelFallback label="Druckvorlagen werden geladen …" />}>
          <OwnPrint params={params} />
        </Suspense>
      </main>
    </>
  )
}

async function OwnPrint({ params }: { params: Promise<{ id: string }> }) {
  await connection()
  const user = await currentUser()
  if (!user) redirect("/konto/login")
  const { id } = await params
  const album = await prisma.album.findFirst({ where: { id, ownerId: user.id } })
  if (!album) notFound()

  return (
    <PrintStudio
      album={album}
      backHref={`/konto/alben/${album.id}`}
      cardsHref={`/konto/alben/${album.id}/druck/tischkarten`}
      tasksHref={`/konto/alben/${album.id}/druck/fotospiel`}
    />
  )
}
