import { Suspense } from "react"
import { connection } from "next/server"
import { redirect } from "next/navigation"
import { deletePerson, setComplimentary, setPersonPassword } from "@/app/actions/people"
import { AdminHeader } from "@/components/admin-header"
import { CreatePersonForm } from "@/components/create-person-form"
import { PanelFallback } from "@/components/panel-fallback"
import { isAdmin } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { secondaryButton, textField } from "@/lib/ui"

export default function PeoplePage() {
  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-20">
        <Suspense fallback={<PanelFallback label="Konten werden geladen …" />}>
          <People />
        </Suspense>
      </main>
    </>
  )
}

async function People() {
  await connection()
  if (!(await isAdmin())) redirect("/admin/login")
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    include: { _count: { select: { albums: true } } },
  })

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">
      <CreatePersonForm />
      <section className="space-y-4">
        <h1 className="font-serif text-4xl tracking-tight">Konten</h1>
        <p className="text-sm leading-6 text-muted">
          Kostenlose Konten legen neue Alben als Geschenk an. Deine eigenen Alben bleiben davon unabhängig und können ebenfalls Geschenke sein.
        </p>
        {users.length === 0 ? (
          <p className="text-muted">Noch kein Konto.</p>
        ) : (
          <ul className="space-y-4">
            {users.map((user) => (
              <li key={user.id} className="space-y-3 rounded-[1.6rem] border border-line bg-paper p-5">
                <div>
                  <p className="font-serif text-2xl">{user.name || user.email}</p>
                  <p className="text-sm text-muted">
                    {user.email} · {user._count.albums} {user._count.albums === 1 ? "Album" : "Alben"} ·{" "}
                    {user.complimentary ? "Kostenlos" : "Regulär"}
                  </p>
                </div>
                <form action={setPersonPassword} className="flex flex-wrap items-center gap-2">
                  <input type="hidden" name="id" value={user.id} />
                  <input name="password" type="password" required minLength={8} maxLength={80} placeholder="Neues Passwort" className={`${textField} max-w-xs`} />
                  <button type="submit" className={secondaryButton}>
                    Passwort setzen
                  </button>
                </form>
                <div className="flex flex-wrap gap-3">
                  <form action={setComplimentary}>
                    <input type="hidden" name="id" value={user.id} />
                    <input type="hidden" name="complimentary" value={user.complimentary ? "0" : "1"} />
                    <button type="submit" className={secondaryButton}>
                      {user.complimentary ? "Kostenlos beenden" : "Kostenlos stellen"}
                    </button>
                  </form>
                  <form action={deletePerson}>
                    <input type="hidden" name="id" value={user.id} />
                    <button type="submit" className="text-sm text-wine">
                      Konto löschen
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
