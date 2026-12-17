import {
  DeleteObjectsCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3"
import { getSignedUrl } from "@aws-sdk/s3-request-presigner"
import { requireEnv, env } from "@/lib/env"

let client: S3Client | null = null

function relaxChecksums() {
  if (!process.env.AWS_REQUEST_CHECKSUM_CALCULATION) {
    process.env.AWS_REQUEST_CHECKSUM_CALCULATION = "WHEN_REQUIRED"
  }
  if (!process.env.AWS_RESPONSE_CHECKSUM_VALIDATION) {
    process.env.AWS_RESPONSE_CHECKSUM_VALIDATION = "WHEN_REQUIRED"
  }
}

export function bucketName() {
  return requireEnv("S3_BUCKET")
}

export function s3() {
  if (client) return client
  relaxChecksums()
  const endpoint = env("S3_ENDPOINT") || undefined
  // MinIO and Silo on port 9000 need path-style URLs (host:9000/bucket/key).
  // Only an explicit S3_FORCE_PATH_STYLE=false switches to virtual-host style.
  const forcePathStyle = env("S3_FORCE_PATH_STYLE")?.toLowerCase() === "false" ? false : true
  client = new S3Client({
    region: env("S3_REGION") || "us-east-1",
    endpoint,
    forcePathStyle,
    credentials: {
      accessKeyId: requireEnv("S3_ACCESS_KEY"),
      secretAccessKey: requireEnv("S3_SECRET_KEY"),
    },
    requestChecksumCalculation: "WHEN_REQUIRED",
    responseChecksumValidation: "WHEN_REQUIRED",
  })
  return client
}

export function presignUpload(key: string, contentType: string) {
  return getSignedUrl(
    s3(),
    new PutObjectCommand({
      Bucket: bucketName(),
      Key: key,
      ContentType: contentType,
    }),
    {
      expiresIn: 60 * 15,
      signableHeaders: new Set(["content-type"]),
    },
  )
}

export function presignDownload(key: string) {
  return getSignedUrl(
    s3(),
    new GetObjectCommand({
      Bucket: bucketName(),
      Key: key,
    }),
    { expiresIn: 60 * 20 },
  )
}

export async function putObject(key: string, body: Buffer, contentType: string) {
  await s3().send(
    new PutObjectCommand({
      Bucket: bucketName(),
      Key: key,
      Body: body,
      ContentType: contentType,
      CacheControl: "private, max-age=86400",
    }),
  )
}

export async function deleteStoredObjects(keys: string[]) {
  const unique = [...new Set(keys.filter(Boolean))]
  for (let offset = 0; offset < unique.length; offset += 1000) {
    const chunk = unique.slice(offset, offset + 1000)
    if (chunk.length === 0) continue
    await s3().send(
      new DeleteObjectsCommand({
        Bucket: bucketName(),
        Delete: {
          Objects: chunk.map((Key) => ({ Key })),
          Quiet: true,
        },
      }),
    )
  }
}
