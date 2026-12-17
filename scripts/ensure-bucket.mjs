import { existsSync, readFileSync } from "node:fs"
import {
  CreateBucketCommand,
  HeadBucketCommand,
  PutBucketCorsCommand,
  S3Client,
} from "@aws-sdk/client-s3"

function loadEnv(file) {
  if (!existsSync(file)) return
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eq = trimmed.indexOf("=")
    if (eq === -1) continue
    const key = trimmed.slice(0, eq).trim()
    let value = trimmed.slice(eq + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (process.env[key] === undefined) process.env[key] = value
  }
}

loadEnv(".env")

function required(name) {
  const value = process.env[name]?.trim()
  if (!value) {
    console.error(`Umgebungsvariable ${name} fehlt. Kopiere .env.example nach .env.`)
    process.exit(1)
  }
  return value
}

process.env.AWS_REQUEST_CHECKSUM_CALCULATION ??= "WHEN_REQUIRED"
process.env.AWS_RESPONSE_CHECKSUM_VALIDATION ??= "WHEN_REQUIRED"

const Bucket = required("S3_BUCKET")
const region = process.env.S3_REGION?.trim() || "us-east-1"
const endpoint = process.env.S3_ENDPOINT?.trim() || undefined

const client = new S3Client({
  region,
  endpoint,
  forcePathStyle: (process.env.S3_FORCE_PATH_STYLE ?? "true") !== "false",
  credentials: {
    accessKeyId: required("S3_ACCESS_KEY"),
    secretAccessKey: required("S3_SECRET_KEY"),
  },
  requestChecksumCalculation: "WHEN_REQUIRED",
  responseChecksumValidation: "WHEN_REQUIRED",
})

async function bucketExists() {
  try {
    await client.send(new HeadBucketCommand({ Bucket }))
    return true
  } catch (error) {
    const status = error?.$metadata?.httpStatusCode
    if (status === 404 || error?.name === "NotFound" || error?.name === "NoSuchBucket") {
      return false
    }
    throw error
  }
}

if (!(await bucketExists())) {
  const input = { Bucket }
  if (region !== "us-east-1" && region !== "auto") {
    input.CreateBucketConfiguration = { LocationConstraint: region }
  }
  await client.send(new CreateBucketCommand(input))
  console.log(`Bucket "${Bucket}" angelegt.`)
} else {
  console.log(`Bucket "${Bucket}" existiert bereits.`)
}

try {
  await client.send(
    new PutBucketCorsCommand({
      Bucket,
      CORSConfiguration: {
        CORSRules: [
          {
            AllowedOrigins: ["*"],
            AllowedMethods: ["GET", "PUT", "HEAD"],
            AllowedHeaders: ["*"],
            ExposeHeaders: ["ETag"],
            MaxAgeSeconds: 3600,
          },
        ],
      },
    }),
  )
  console.log("CORS für Browser-Uploads gesetzt.")
} catch (error) {
  console.warn("CORS konnte nicht automatisch gesetzt werden.")
  console.warn(error instanceof Error ? error.message : error)
  console.warn("Bei Hetzner oder R2 die CORS-Regel in der Konsole des Anbieters setzen.")
}
