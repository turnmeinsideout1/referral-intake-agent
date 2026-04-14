import { PDFParse } from "pdf-parse"

export async function parsePdf(buffer: Buffer): Promise<string> {
  try {
    const parser = new PDFParse({ data: buffer })
    const result = await parser.getText()
    return result.text.trim()
  } catch (error) {
    console.error("[pdfParser] Failed to parse PDF:", error)
    return ""
  }
}
