import Link from "next/link"
import { Suspense } from "react"
import { connection } from "next/server"
import { redirect } from "next/navigation"
import { KontoHeader } from "@/components/konto-header"
import { OwnAlbumForm } from "@/components/own-album-form"
import { PanelFallback } from "@/components/panel-fallback"
import { formatEventDate } from "@/lib/format"
import { prisma } from "@/lib/prisma"
import { statusLabel } from "@/lib/pricing"
import { currentUser } from "@/lib/user-session"

export default function KontoPage() {
  return (
    <>
      <KontoHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-20">
        <Suspense fallback={<PanelFallback label="Alben werden geladen …" />}>
          <KontoHome />
        </Suspense>
      </main>
    </>
  )
}

async function KontoHome() {
  await connection()
  const user = await currentUser()
  if (!user) redirect("/konto/login")
  const albums = await prisma.album.findMany({
    where: { ownerId: user.id },
    orderBy: { eventDate: "desc" },
  })

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <OwnAlbumForm complimentary={user.complimentary} />
      <section>
        <h1 className="font-serif text-4xl tracking-tight">{user.name || "Deine Alben"}</h1>
        <p className="mt-2 text-sm text-muted">{user.email}</p>
        {albums.length === 0 ? (
          <p className="mt-4 text-muted">Noch kein Album.</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {albums.map((album) => (
              <li key={album.id}>
                <Link href={`/konto/alben/${album.id}`} className="block rounded-3xl border border-line bg-paper px-5 py-4">
                  <span className="block font-serif text-2xl">{album.title}</span>
                  <span className="text-sm text-muted">
                    {formatEventDate(album.eventDate)} · {statusLabel(album.planStatus)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
