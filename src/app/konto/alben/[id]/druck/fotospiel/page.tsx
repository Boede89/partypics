import Link from "next/link"
import { Suspense } from "react"
import { connection } from "next/server"
import { notFound, redirect } from "next/navigation"
import { PrintButton } from "@/components/print-button"
import { resolveChallengeTexts } from "@/lib/photo-challenges"
import { prisma } from "@/lib/prisma"
import { currentUser } from "@/lib/user-session"

export default function OwnChallengePrintPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ mischung?: string }>
}) {
  return (
    <Suspense>
      <OwnChallengePrint params={params} searchParams={searchParams} />
    </Suspense>
  )
}

function mix(tasks: string[]) {
  const copy = [...tasks]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const current = copy[index]
    copy[index] = copy[swap] ?? current
    copy[swap] = current
  }
  return copy
}

async function OwnChallengePrint({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ mischung?: string }>
}) {
  await connection()
  const user = await currentUser()
  if (!user) redirect("/konto/login")
  const { id } = await params
  const query = await searchParams
  const album = await prisma.album.findFirst({ where: { id, ownerId: user.id } })
  if (!album) notFound()
  const resolved = resolveChallengeTexts(album.selectedChallengeIds, album.customChallenges)
  const tasks = query.mischung === "1" ? mix(resolved) : resolved
  const intro = album.challengeIntro || "Foto machen und ins Album laden."

  return (
    <main className="print-sheet mx-auto max-w-[210mm] px-4 py-6 text-[#14180a]">
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-4 text-sm">
          <Link href={`/konto/alben/${album.id}/druck`} className="underline">
            Zurück
          </Link>
          <Link href={`/konto/alben/${album.id}/druck/fotospiel?mischung=1`} className="underline">
            Mischen
          </Link>
        </div>
        <PrintButton />
      </div>
      {tasks.length === 0 ? (
        <p>Noch keine Aufgaben ausgewählt.</p>
      ) : (
        <div className="task-grid">
          {tasks.map((task, index) => (
            <article key={`${task}-${index}`} className="task-card">
              <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#5c584f]">
                {album.planStatus === "demo" ? "Demo · " : ""}
                {album.title}
              </p>
              <p className="mt-3 font-serif text-[1.35rem] leading-snug">{task}</p>
              <p className="mt-auto pt-3 text-[11px] leading-4 text-[#5c584f]">{intro}</p>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
