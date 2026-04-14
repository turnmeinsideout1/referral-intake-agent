"use client"

import { useState } from "react"
import InputPanel from "@/components/InputPanel"
import CaseSummary from "@/components/CaseSummary"
import ReadinessStatus from "@/components/ReadinessStatus"
import MissingItems from "@/components/MissingItems"
import DraftEmail from "@/components/DraftEmail"
import RawJSON from "@/components/RawJSON"
import { EMPTY_QUICK_ENTRY } from "@/components/QuickEntry"
import { TOTAL_RULES } from "@/lib/rulesEngine"
import type { FileEntry, QuickEntryValues } from "@/components/InputPanel"
import type { ReferralPacket } from "@/types/referral"

// ─── Sample referral from spec ────────────────────────────────────────────────

const SAMPLE_REFERRAL = `From: reception@greenfieldanimalhospital.com
To: surgery@mobilevetsurgery.com
Subject: Referral – Bella – CCL query

Hi,

Please see below referral for Bella, a Labrador we have been
seeing for left hind lameness.

She has been lame on and off for about 3 months, worsening
over the past few weeks. We have trialled Metacam for 6 weeks
with some improvement but she is still significantly lame.
Owner has been restricting exercise.

We took some X-rays last week — I think there may be some
joint effusion and possibly some early DJD changes but I am
not certain. We suspect CCL disease and would like her
assessed for possible TPLO.

Patient details:
Name: Bella
Breed: Labrador Retriever
Sex: Female, spayed
DOB: approx 5 years old

Please let us know what information you need from us.

Thanks,
Dr. Sarah Mitchell
Greenfield Animal Hospital`

// ─── Helpers ──────────────────────────────────────────────────────────────────

function hasInput(
  pastedText: string,
  files: FileEntry[],
  quickEntry: QuickEntryValues
): boolean {
  if (pastedText.trim()) return true
  if (files.length > 0) return true
  return Object.values(quickEntry).some((v) => v.trim() !== "")
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Home() {
  const [pastedText, setPastedText] = useState("")
  const [files, setFiles] = useState<FileEntry[]>([])
  const [quickEntry, setQuickEntry] = useState<QuickEntryValues>(EMPTY_QUICK_ENTRY)
  const [packet, setPacket] = useState<ReferralPacket | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // ── Load sample ─────────────────────────────────────────────────────────
  function handleLoadSample() {
    setPastedText(SAMPLE_REFERRAL)
    setFiles([])
    setQuickEntry(EMPTY_QUICK_ENTRY)
    setPacket(null)
    setError(null)
  }

  // ── Analyse ─────────────────────────────────────────────────────────────
  async function handleAnalyse() {
    if (!hasInput(pastedText, files, quickEntry)) {
      setError(
        "Please paste referral text, upload a file, or fill in at least one Quick Entry field before analysing."
      )
      return
    }

    setIsLoading(true)
    setError(null)

    let res: Response
    try {
      res = await fetch("/api/analyse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pastedText, quickEntry, files }),
      })
    } catch {
      // fetch() itself threw — network unreachable, DNS failure, etc.
      setError("Network error — please check your connection and try again.")
      setIsLoading(false)
      return
    }

    try {
      if (!res.ok) {
        const data = (await res.json()) as { error?: string }
        if (res.status === 400) {
          // Server says no usable input was provided
          setError("Please add some referral content before analysing.")
        } else {
          // 500: pass the message through so pass number is visible
          setError(
            data.error ?? `Server returned ${res.status}. Please try again.`
          )
        }
        return
      }

      const data = (await res.json()) as ReferralPacket
      setPacket(data)
    } catch {
      setError("An unexpected error occurred while reading the server response. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">

      {/* Page header */}
      <header className="border-b border-[#E0E0E0] bg-white shadow-sm">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-baseline gap-3">
            <h1 className="text-lg font-bold text-[#1A1A1A]">Referral Intake Agent</h1>
            <span className="text-sm text-[#6B7280]">Mobile Veterinary Surgery</span>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">

          {/* ── Left column: Input ──────────────────────────────────────────── */}
          <div className="flex flex-col gap-3">
            <InputPanel
              pastedText={pastedText}
              onPastedTextChange={setPastedText}
              files={files}
              onFilesChange={setFiles}
              quickEntry={quickEntry}
              onQuickEntryChange={setQuickEntry}
              onAnalyse={() => void handleAnalyse()}
              onLoadSample={handleLoadSample}
              isLoading={isLoading}
            />

            {/* Inline error */}
            {error && (
              <div
                role="alert"
                className="rounded-md border border-[#C62828] bg-red-50 px-4 py-3"
              >
                <p className="text-sm font-medium text-[#C62828]">{error}</p>
              </div>
            )}
          </div>

          {/* ── Right column: Results ───────────────────────────────────────── */}
          {packet && (
            <div className="flex flex-col gap-5">

              {/* Disclaimer — always visible once results appear */}
              <div className="rounded-md border border-amber-300 bg-amber-50 px-4 py-3">
                <p className="text-xs text-[#1A1A1A] leading-relaxed">
                  <span className="font-semibold">Disclaimer: </span>
                  This tool supports referral intake and case organisation only. It does
                  not replace surgeon judgment, establish a diagnosis, or autonomously
                  approve cases. Veterinarian review is required.
                </p>
              </div>

              {/* 1. Case Summary */}
              {packet.extracted && (
                <CaseSummary extracted={packet.extracted} />
              )}

              {/* 2. Readiness Status */}
              {packet.readiness && (
                <ReadinessStatus
                  readiness={packet.readiness}
                  totalRules={TOTAL_RULES}
                />
              )}

              {/* 3. Missing Items */}
              {packet.readiness && (
                <MissingItems items={packet.readiness.missingItems} />
              )}

              {/* 4. Draft Email */}
              {packet.outputs && (
                <DraftEmail
                  subject={packet.outputs.clinicEmailSubject}
                  body={packet.outputs.clinicEmailBody}
                />
              )}

              {/* 5. Raw JSON */}
              <RawJSON packet={packet} />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
