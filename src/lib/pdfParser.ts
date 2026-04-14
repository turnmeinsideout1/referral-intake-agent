// pdf-parse v1 is a CJS module; require avoids ESM/CJS interop issues
// eslint-disable-next-line @typescript-eslint/no-require-imports
const pdfParse = require("pdf-parse") as (
  buffer: Buffer
) => Promise<{ text: string }>

export async function parsePdf(buffer: Buffer): Promise<string> {
  try {
    const result = await pdfParse(buffer)
    return result.text.trim()
  } catch (error) {
    console.error("[pdfParser] Failed to parse PDF:", error)
    return ""
  }
}
