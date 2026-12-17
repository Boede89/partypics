import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Album",
  robots: { index: false, follow: false },
};

export default function AlbumLayout({ children }: { children: React.ReactNode }) {
  return children;
}
