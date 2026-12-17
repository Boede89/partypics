import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin-header";
import { CreateAlbumForm } from "@/components/create-album-form";
import { PanelFallback } from "@/components/panel-fallback";
import { isAdmin } from "@/lib/auth";
import { formatEventDate } from "@/lib/format";
import { formatEuro, planLabel, retentionDate, statusLabel } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";

export default function AdminPage() {
  return (
    <>
      <AdminHeader />
      <main className="mx-auto w-full max-w-6xl px-5 pb-20">
        <Suspense fallback={<PanelFallback label="Alben werden geladen …" />}>
          <AdminHome />
        </Suspense>
      </main>
    </>
  );
}

async function AdminHome() {
  await connection();
  if (!(await isAdmin())) redirect("/admin/login");

  const albums = await prisma.album.findMany({
    orderBy: [{ eventDate: "desc" }, { createdAt: "desc" }],
    include: {
      owner: { select: { email: true, name: true } },
      _count: { select: { media: { where: { status: "ready" } } } },
    },
  });

  const paid = albums.filter((album) => album.planStatus === "bezahlt");
  const gifted = albums.filter((album) => album.planStatus === "geschenkt");
  const revenue = paid.reduce((sum, album) => sum + (album.paidCents ?? 0), 0);
  const today = new Date();

  return (
    <div className="space-y-8">
      <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <article className="rounded-3xl border border-line bg-paper px-5 py-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Alben</p>
          <p className="mt-2 font-serif text-4xl">{albums.length}</p>
        </article>
        <article className="rounded-3xl border border-line bg-paper px-5 py-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Bezahlte Feste</p>
          <p className="mt-2 font-serif text-4xl">{paid.length}</p>
        </article>
        <article className="rounded-3xl border border-line bg-paper px-5 py-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Geschenkt</p>
          <p className="mt-2 font-serif text-4xl">{gifted.length}</p>
        </article>
        <article className="rounded-3xl border border-line bg-paper px-5 py-4">
          <p className="text-xs uppercase tracking-[0.16em] text-muted">Eingegangen</p>
          <p className="mt-2 font-serif text-4xl">{formatEuro(revenue)}</p>
        </article>
      </section>

      <div className="grid items-start gap-8 lg:grid-cols-[0.85fr_1.15fr]">
        <CreateAlbumForm />
        <section>
          <h1 className="font-serif text-4xl tracking-tight">Alben</h1>
          {albums.length === 0 ? (
            <p className="mt-4 text-muted">Noch kein Album. Das Formular legt das erste an.</p>
          ) : (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[40rem] text-left text-sm">
                <thead className="text-muted">
                  <tr>
                    <th className="py-2 font-medium">Album</th>
                    <th className="py-2 font-medium">Dateien</th>
                    <th className="py-2 font-medium">Konto</th>
                    <th className="py-2 font-medium">Paket</th>
                    <th className="py-2 font-medium">Zahlung</th>
                    <th className="py-2 font-medium">Speicher bis</th>
                  </tr>
                </thead>
                <tbody>
                  {albums.map((album) => {
                    const until = retentionDate(album.eventDate, album.retentionUntil);
                    const ended = until < today;
                    return (
                      <tr key={album.id} className="border-t border-line">
                        <td className="py-3 pr-3">
                          <Link href={`/admin/albums/${album.id}`} className="font-serif text-xl hover:text-wine">
                            {album.title}
                          </Link>
                          <span className="mt-1 block text-muted">{formatEventDate(album.eventDate)}</span>
                        </td>
                        <td className="py-3 pr-3">{album._count.media}</td>
                        <td className="py-3 pr-3">{album.owner ? album.owner.name || album.owner.email : "Admin"}</td>
                        <td className="py-3 pr-3">{planLabel(album.planTier)}</td>
                        <td className="py-3 pr-3">
                          {statusLabel(album.planStatus)}
                          {album.paidCents ? <span className="mt-1 block text-muted">{formatEuro(album.paidCents)}</span> : null}
                        </td>
                        <td className="py-3">
                          {formatEventDate(until)}
                          {ended ? <span className="mt-1 block text-wine">Frist vorbei</span> : null}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
