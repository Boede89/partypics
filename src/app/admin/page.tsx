import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin-header";
import { CreateAlbumForm } from "@/components/create-album-form";
import { PanelFallback } from "@/components/panel-fallback";
import { isAdmin } from "@/lib/auth";
import { formatEventDate } from "@/lib/format";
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
      _count: { select: { media: { where: { status: "ready" } } } },
    },
  });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
      <CreateAlbumForm />
      <section>
        <h1 className="font-serif text-4xl tracking-tight">Eure Alben</h1>
        {albums.length === 0 ? (
          <p className="mt-4 text-muted">Noch kein Album. Das Formular legt das erste an.</p>
        ) : (
          <ul className="mt-5 space-y-3">
            {albums.map((album) => (
              <li key={album.id}>
                <Link
                  href={`/admin/albums/${album.id}`}
                  className="flex items-center justify-between gap-4 rounded-3xl border border-line bg-paper px-5 py-4 transition hover:border-ink/25"
                >
                  <span>
                    <span className="block font-serif text-2xl">{album.title}</span>
                    <span className="text-sm text-muted">{formatEventDate(album.eventDate)}</span>
                  </span>
                  <span className="text-sm text-muted">
                    {album._count.media} {album._count.media === 1 ? "Datei" : "Dateien"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
