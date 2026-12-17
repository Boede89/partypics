import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AlbumDesk } from "@/components/album-desk";
import { PanelFallback } from "@/components/panel-fallback";
import { Wordmark } from "@/components/wordmark";
import { formatEventDate } from "@/lib/format";
import { loadGallery } from "@/lib/gallery";
import { maxUploadMb } from "@/lib/env";
import { albumIsOpen } from "@/lib/album-access";
import { DEMO_FILE_LIMIT, isLiveDemo } from "@/lib/demo";
import { resolveChallengeTexts } from "@/lib/photo-challenges";
import { prisma } from "@/lib/prisma";

export default function GuestPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<PanelFallback label="Album wird geladen …" />}>
      <GuestAlbum params={params} />
    </Suspense>
  );
}

async function GuestAlbum({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const gallery = await loadGallery(slug);
  if (!gallery) notFound();
  const album = await prisma.album.findUnique({
    where: { slug },
    select: {
      ownerId: true,
      planStatus: true,
      demoUntil: true,
      challengeEnabled: true,
      challengeIntro: true,
      selectedChallengeIds: true,
      customChallenges: true,
    },
  });
  if (album && !albumIsOpen(album)) {
    return (
      <main className="mx-auto flex min-h-full w-full max-w-xl flex-col justify-center px-5 py-16">
        <Wordmark />
        <h1 className="mt-8 font-serif text-5xl tracking-tight">{gallery.album.title}</h1>
        <p className="mt-4 text-lg leading-8 text-muted">
          {album.planStatus === "demo"
            ? "Die Demo ist abgelaufen. Neue Fotos sind nicht mehr möglich."
            : "Dieses Album ist noch nicht freigeschaltet. Gäste können hier noch keine Fotos hochladen."}
        </p>
      </main>
    );
  }
  const challenges =
    album?.challengeEnabled === false
      ? []
      : resolveChallengeTexts(album?.selectedChallengeIds ?? "[]", album?.customChallenges ?? "[]");
  const eventDate = new Date(gallery.album.eventDate);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-20 pt-5 sm:px-6">
      <Wordmark />
      <header className="mt-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-wine">
          {formatEventDate(eventDate)}
        </p>
        <h1 className="mt-3 font-serif text-5xl leading-[1.05] tracking-tight sm:text-6xl">
          {gallery.album.title}
        </h1>
        {album && isLiveDemo(album) ? (
          <p className="mt-4 rounded-2xl border border-wine/40 bg-wine/10 px-4 py-3 text-sm leading-6">
            Demo. Höchstens {DEMO_FILE_LIMIT} Dateien, kein ZIP-Download
            {album.demoUntil ? `, offen bis ${formatEventDate(album.demoUntil)}` : ""}.
          </p>
        ) : null}
        <p className="mt-4 whitespace-pre-wrap text-lg leading-8 text-muted">
          {gallery.album.welcomeText || "Ladet die Momente hoch, die ihr festhalten wollt. Ein Name ist freiwillig."}
        </p>
      </header>
      <AlbumDesk
        initial={gallery}
        maxMb={maxUploadMb()}
        challenges={challenges}
        challengeIntro={album?.challengeIntro || "Foto machen und ins Album laden."}
      />
    </main>
  );
}
