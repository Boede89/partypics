import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { LiveShow } from "@/components/live-show";
import { albumIsOpen } from "@/lib/album-access";
import { isLiveDemo } from "@/lib/demo";
import { loadGallery } from "@/lib/gallery";
import { prisma } from "@/lib/prisma";
import { qrPngDataUrl } from "@/lib/qr";
import { appBaseUrl } from "@/lib/urls";

export default function LivePage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<div className="fixed inset-0 bg-[#0c0b0a]" />}>
      <LiveAlbum params={params} />
    </Suspense>
  );
}

async function LiveAlbum({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const access = await prisma.album.findUnique({
    where: { slug },
    select: { ownerId: true, planStatus: true, demoUntil: true, title: true },
  });
  if (!access) notFound();
  if (!albumIsOpen(access)) {
    return (
      <main className="flex min-h-full items-center justify-center px-6 text-center">
        <div>
          <h1 className="font-serif text-4xl">{access.title}</h1>
          <p className="mt-3 text-muted">
            {access.planStatus === "demo"
              ? "Die Demo ist abgelaufen."
              : "Die Diashow startet, sobald das Album freigeschaltet ist."}
          </p>
        </div>
      </main>
    );
  }
  const gallery = await loadGallery(slug);
  if (!gallery) notFound();
  const shareUrl = `${await appBaseUrl()}/album/${gallery.album.slug}`;
  const qrSrc = await qrPngDataUrl(shareUrl, 396);
  return <LiveShow initial={gallery} qrSrc={qrSrc} demo={isLiveDemo(access)} />;
}
