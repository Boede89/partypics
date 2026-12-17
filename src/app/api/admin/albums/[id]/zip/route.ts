import { GetObjectCommand } from "@aws-sdk/client-s3"
import { ZipArchive } from "archiver"
import { PassThrough, Readable } from "node:stream"
import { isAdmin } from "@/lib/auth"
import { safeFileName } from "@/lib/files"
import { prisma } from "@/lib/prisma"
import { bucketName, s3 } from "@/lib/s3"

function asNodeStream(body: unknown) {
  if (body instanceof Readable) return body
  if (body && typeof body === "object" && Symbol.asyncIterator in body) {
    return Readable.from(body as AsyncIterable<Uint8Array>)
  }
  throw new Error("Unbekannter Datenstrom")
}

function appendEntry(archive: ZipArchive, source: Readable | Buffer, name: string) {
  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      archive.off("entry", onEntry)
      archive.off("error", onError)
    }
    const onEntry = () => {
      cleanup()
      resolve()
    }
    const onError = (error: Error) => {
      cleanup()
      reject(error)
    }
    archive.once("entry", onEntry)
    archive.once("error", onError)
    archive.append(source, { name })
  })
}

function missingObject(error: unknown) {
  if (!error || typeof error !== "object") return false
  const name = "name" in error ? String(error.name) : ""
  const status =
    "$metadata" in error &&
    error.$metadata &&
    typeof error.$metadata === "object" &&
    "httpStatusCode" in error.$metadata
      ? Number(error.$metadata.httpStatusCode)
      : 0
  return status === 404 || name === "NotFound" || name === "NoSuchKey"
}

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return Response.json({ error: "Nicht angemeldet." }, { status: 401 })
  }

  const { id } = await context.params
  const album = await prisma.album.findUnique({
    where: { id },
    include: {
      media: {
        where: { status: "ready" },
        orderBy: { createdAt: "asc" },
      },
    },
  })
  if (!album) {
    return new Response("Album nicht gefunden.", { status: 404 })
  }

  const archive = new ZipArchive({ zlib: { level: 1 } })
  const pass = new PassThrough()
  archive.pipe(pass)
  archive.on("error", (error) => pass.destroy(error))

  const usedNames = new Set<string>()
  const body = (async () => {
    let added = 0
    for (const [index, item] of album.media.entries()) {
      try {
        const object = await s3().send(
          new GetObjectCommand({
            Bucket: bucketName(),
            Key: item.originalKey,
          }),
        )
        if (!object.Body) continue
        let name = `${String(index + 1).padStart(3, "0")}-${safeFileName(item.fileName)}`
        while (usedNames.has(name)) name = `${item.id.slice(0, 8)}-${name}`
        usedNames.add(name)
        await appendEntry(archive, asNodeStream(object.Body), name)
        added += 1
      } catch (error) {
        if (missingObject(error)) continue
        throw error
      }
    }

    if (added === 0) {
      archive.append("Im Speicher wurden keine Dateien gefunden.\n", { name: "hinweis.txt" })
    }
    await archive.finalize()
  })().catch((error: unknown) => {
    console.error("ZIP fehlgeschlagen", error)
    archive.abort()
    pass.destroy(error instanceof Error ? error : new Error("ZIP fehlgeschlagen"))
  })

  void body

  return new Response(Readable.toWeb(pass) as unknown as ReadableStream, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${album.slug}.zip"`,
      "Cache-Control": "no-store",
    },
  })
}
