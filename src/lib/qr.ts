import { toBuffer } from "qrcode"

export async function qrPngDataUrl(value: string, size = 720) {
  const buffer = await toBuffer(value, {
    width: size,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: "#1c1915", light: "#ffffff" },
  })
  return `data:image/png;base64,${buffer.toString("base64")}`
}
