import { NextRequest, NextResponse } from "next/server"
import { anthropic, MODEL } from "@/lib/anthropic"
import { extractionPrompt } from "@/lib/prompts/extractionPrompt"
import { outputPrompt } from "@/lib/prompts/outputPrompt"
import { assessReadiness } from "@/lib/rulesEngine"
import { parsePdf } from "@/lib/pdfParser"
import type {
  ExtractedReferral,
  GeneratedOutputs,
  ReferralPacket,
  SourceDocument,
} from "@/types/referral"

// ─── Request Shape ────────────────────────────────────────────────────────────

type QuickEntry = {
  patientName?: string
  species?: string
  breed?: string
  age?: string
  sex?: string
  weight?: string
  clinicName?: string
  vetName?: string
  complaint?: string
}

type IncomingFile = {
  name: string
  type: string          // MIME type from the browser
  content: string       // base64-encoded file content
}

type AnalyseRequestBody = {
  pastedText?: string
  quickEntry?: QuickEntry
  files?: IncomingFile[]
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Convert quick-entry fields into a readable text block. */
function quickEntryToText(q: QuickEntry): string {
  const lines: string[] = ["[Quick Entry Fields]"]
  if (q.patientName) lines.push(`Patient name: ${q.patientName}`)
  if (q.species)     lines.push(`Species: ${q.species}`)
  if (q.breed)       lines.push(`Breed: ${q.breed}`)
  if (q.age)         lines.push(`Age: ${q.age}`)
  if (q.sex)         lines.push(`Sex: ${q.sex}`)
  if (q.weight)      lines.push(`Weight: ${q.weight}`)
  if (q.clinicName)  lines.push(`Referring clinic: ${q.clinicName}`)
  if (q.vetName)     lines.push(`Referring vet: ${q.vetName}`)
  if (q.complaint)   lines.push(`Presenting complaint: ${q.complaint}`)
  return lines.join("\n")
}

/** Derive a SourceDocument type tag from a MIME type or file extension. */
function resolveDocType(name: string, mimeType: string): SourceDocument["type"] {
  if (mimeType === "application/pdf" || name.endsWith(".pdf")) return "pdf"
  if (mimeType.startsWith("text/")) return "text"
  if (mimeType.startsWith("image/")) return "other"
  const lower = name.toLowerCase()
  if (lower.includes("lab") || lower.includes("blood") || lower.includes("cbc"))
    return "lab"
  if (
    lower.includes("xray") ||
    lower.includes("x-ray") ||
    lower.includes("radiograph") ||
    lower.includes("ultrasound") ||
    lower.includes("ct") ||
    lower.includes("mri")
  )
    return "imaging_report"
  return "other"
}

// ─── POST Handler ─────────────────────────────────────────────────────────────

export async function POST(req: NextRequest): Promise<NextResponse> {
  // ── Parse request body ───────────────────────────────────────────────────
  let body: AnalyseRequestBody
  try {
    body = (await req.json()) as AnalyseRequestBody
  } catch {
    return NextResponse.json(
      { error: "Invalid request body — expected JSON." },
      { status: 400 }
    )
  }

  const { pastedText = "", quickEntry = {}, files = [] } = body

  // ── Build source documents from uploaded files ───────────────────────────
  const sourceDocuments: SourceDocument[] = []

  for (const file of files) {
    const docType = resolveDocType(file.name, file.type)
    let extractedText = ""

    if (docType === "pdf") {
      // ── PDF: base64 → Buffer → text via pdf-parse ──────────────────────
      try {
        const buffer = Buffer.from(file.content, "base64")
        extractedText = await parsePdf(buffer)
      } catch (err) {
        console.error(`[analyse] PDF parsing failed for "${file.name}":`, err)
        extractedText = ""
      }
    } else if (file.type.startsWith("text/")) {
      // ── Plain text: base64 → UTF-8 string ─────────────────────────────
      extractedText = Buffer.from(file.content, "base64").toString("utf-8")
    } else {
      // ── Images and other binary types: note presence only ─────────────
      extractedText = `[Binary file "${file.name}" uploaded — content not extractable as text]`
    }

    sourceDocuments.push({
      id: crypto.randomUUID(),
      name: file.name,
      type: docType,
      extractedText,
    })
  }

  // ── Assemble rawText from all sources ────────────────────────────────────
  const sections: string[] = []

  if (pastedText.trim()) {
    sections.push(`[Pasted Referral Text]\n${pastedText.trim()}`)
  }

  if (Object.values(quickEntry).some(Boolean)) {
    sections.push(quickEntryToText(quickEntry))
  }

  for (const doc of sourceDocuments) {
    if (doc.extractedText) {
      sections.push(`[Document: ${doc.name}]\n${doc.extractedText}`)
    }
  }

  const rawText = sections.join("\n\n---\n\n")

  if (!rawText.trim()) {
    return NextResponse.json(
      { error: "No input provided. Please paste referral text or upload a file." },
      { status: 400 }
    )
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PASS 1 — LLM Extraction
  // Claude reads rawText and returns a structured ExtractedReferral JSON object.
  // ════════════════════════════════════════════════════════════════════════════
  let extracted: ExtractedReferral
  try {
    const extractionResponse = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: extractionPrompt,
      messages: [{ role: "user", content: rawText }],
    })

    const extractionText =
      extractionResponse.content[0].type === "text"
        ? extractionResponse.content[0].text.trim()
        : ""

    // Strip any accidental markdown fences before parsing
    const cleanedExtraction = extractionText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim()

    try {
      extracted = JSON.parse(cleanedExtraction) as ExtractedReferral
    } catch {
      console.error("[analyse] Pass 1 — JSON parse failed. Raw response:", extractionText)
      return NextResponse.json(
        {
          error:
            "Pass 1 failed: Claude returned a response that could not be parsed as valid JSON. " +
            "This may be a temporary issue — please try again.",
        },
        { status: 500 }
      )
    }
  } catch (err) {
    console.error("[analyse] Pass 1 — Anthropic API call failed:", err)
    return NextResponse.json(
      {
        error:
          "Pass 1 failed: Could not reach the Claude API for extraction. " +
          "Check your ANTHROPIC_API_KEY and network connection.",
      },
      { status: 500 }
    )
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PASS 2 — Deterministic Rules Engine
  // No LLM call. ExtractedReferral → ReadinessAssessment.
  // ════════════════════════════════════════════════════════════════════════════
  let readiness
  try {
    readiness = assessReadiness(extracted)
  } catch (err) {
    console.error("[analyse] Pass 2 — Rules engine threw an unexpected error:", err)
    return NextResponse.json(
      {
        error:
          "Pass 2 failed: The readiness rules engine encountered an unexpected error. " +
          "Please report this issue.",
      },
      { status: 500 }
    )
  }

  // ════════════════════════════════════════════════════════════════════════════
  // PASS 3 — LLM Output Generation
  // Claude receives the structured data and generates the surgeon summary + email.
  // ════════════════════════════════════════════════════════════════════════════
  let outputs: GeneratedOutputs
  try {
    const outputContext = JSON.stringify({ extracted, readiness, rawText }, null, 2)

    const outputResponse = await anthropic.messages.create({
      model: MODEL,
      max_tokens: 2048,
      system: outputPrompt,
      messages: [{ role: "user", content: outputContext }],
    })

    const outputText =
      outputResponse.content[0].type === "text"
        ? outputResponse.content[0].text.trim()
        : ""

    const cleanedOutput = outputText
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim()

    try {
      outputs = JSON.parse(cleanedOutput) as GeneratedOutputs
    } catch {
      console.error("[analyse] Pass 3 — JSON parse failed. Raw response:", outputText)
      return NextResponse.json(
        {
          error:
            "Pass 3 failed: Claude returned a response that could not be parsed as valid JSON. " +
            "This may be a temporary issue — please try again.",
        },
        { status: 500 }
      )
    }
  } catch (err) {
    console.error("[analyse] Pass 3 — Anthropic API call failed:", err)
    return NextResponse.json(
      {
        error:
          "Pass 3 failed: Could not reach the Claude API for output generation. " +
          "Check your ANTHROPIC_API_KEY and network connection.",
      },
      { status: 500 }
    )
  }

  // ── Assemble and return the complete ReferralPacket ──────────────────────
  const packet: ReferralPacket = {
    rawText,
    sourceDocuments,
    extracted,
    readiness,
    outputs,
  }

  return NextResponse.json(packet)
}
