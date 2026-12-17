import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound, redirect } from "next/navigation";
import { AdminHeader } from "@/components/admin-header";
import { DeleteAlbumButton } from "@/components/delete-album-button";
import { PanelFallback } from "@/components/panel-fallback";
import { BillingForm } from "@/components/billing-form";
import { QrPanel } from "@/components/qr-panel";
import { isAdmin } from "@/lib/auth";
import { contributionLabel, formatEventDate } from "@/lib/format";
import { dateInputValue, retentionDate } from "@/lib/pricing";
import { prisma } from "@/lib/prisma";
import { secondaryButton } from "@/lib/ui";
import { qrPngDataUrl } from "@/lib/qr";
import { appBaseUrl } from "@/lib/urls";

export default function AlbumAdminPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <>
      <div className="no-print">
        <AdminHeader />
      </div>
      <main className="mx-auto w-full max-w-6xl px-5 pb-20">
        <Suspense fallback={<PanelFallback label="Album wird geladen …" />}>
          <AlbumDetail params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function AlbumDetail({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  if (!(await isAdmin())) redirect("/admin/login");

  const { id } = await params;
  const album = await prisma.album.findUnique({ where: { id } });
  if (!album) notFound();

  const [photos, videos] = await Promise.all([
    prisma.media.count({ where: { albumId: album.id, status: "ready", kind: "image" } }),
    prisma.media.count({ where: { albumId: album.id, status: "ready", kind: "video" } }),
  ]);
  const total = photos + videos;
  const shareUrl = `${await appBaseUrl()}/album/${album.slug}`;
  const qrSrc = await qrPngDataUrl(shareUrl);

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <QrPanel
        title={album.title}
        dateLabel={formatEventDate(album.eventDate)}
        welcome={album.welcomeText}
        url={shareUrl}
        slug={album.slug}
        qrSrc={qrSrc}
      />
      <section className="no-print space-y-6">
        <Link href="/admin" className="text-sm text-muted hover:text-ink">
          Alle Alben
        </Link>
        <div>
          <h1 className="font-serif text-5xl tracking-tight">{album.title}</h1>
          <p className="mt-2 text-muted">{contributionLabel(photos, videos)}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href={`/album/${album.slug}`} className={secondaryButton} target="_blank">
            Gastseite
          </Link>
          <Link href={`/album/${album.slug}/live`} className={secondaryButton} target="_blank">
            Diashow
          </Link>
          {total > 0 ? (
            <a href={`/api/admin/albums/${album.id}/zip`} className={secondaryButton}>
              Originale als ZIP
            </a>
          ) : (
            <span className={`${secondaryButton} opacity-50`}>ZIP, sobald Fotos da sind</span>
          )}
          <Link href={`/admin/albums/${album.id}/druck`} className={secondaryButton}>
            Druck und Fotospiel
          </Link>
        </div>
        <BillingForm
          albumId={album.id}
          planTier={album.planTier}
          planStatus={album.planStatus}
          paidCents={album.paidCents == null ? "" : (album.paidCents / 100).toFixed(2).replace(".", ",")}
          paidAt={dateInputValue(album.paidAt)}
          retentionUntil={dateInputValue(retentionDate(album.eventDate, album.retentionUntil))}
          paymentNote={album.paymentNote}
        />
        <p className="max-w-md text-sm leading-6 text-muted">
          Der Link im QR-Code ist der Schlüssel für die Gäste. Wer ihn hat, kann hochladen. Für Handys im selben WLAN
          muss APP_URL die Adresse dieses Rechners sein, nicht localhost.
        </p>
        <DeleteAlbumButton id={album.id} />
      </section>
    </div>
  );
}
