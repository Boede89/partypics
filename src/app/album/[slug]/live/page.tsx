import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { LiveShow } from "@/components/live-show";
import { loadGallery } from "@/lib/gallery";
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
  const gallery = await loadGallery(slug);
  if (!gallery) notFound();
  const shareUrl = `${await appBaseUrl()}/album/${gallery.album.slug}`;
  const qrSrc = await qrPngDataUrl(shareUrl, 396);
  return <LiveShow initial={gallery} qrSrc={qrSrc} />;
}
