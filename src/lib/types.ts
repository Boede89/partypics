export type MediaKind = "image" | "video"

export type GalleryMedia = {
  id: string
  kind: MediaKind
  guestName: string | null
  fileName: string
  mimeType: string
  createdAt: string
  thumbUrl: string | null
  viewUrl: string
  width: number | null
  height: number | null
}

export type GalleryPayload = {
  album: {
    title: string
    slug: string
    welcomeText: string
    eventDate: string
  }
  media: GalleryMedia[]
}
