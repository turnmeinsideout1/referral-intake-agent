"use client"

import FileUpload, { type FileEntry } from "./FileUpload"
import QuickEntry, { type QuickEntryValues } from "./QuickEntry"

export type { FileEntry }
export type { QuickEntryValues }

type InputPanelProps = {
  pastedText: string
  onPastedTextChange: (text: string) => void
  files: FileEntry[]
  onFilesChange: (files: FileEntry[]) => void
  quickEntry: QuickEntryValues
  onQuickEntryChange: (values: QuickEntryValues) => void
  onAnalyse: () => void
  onLoadSample: () => void
  isLoading: boolean
}

export default function InputPanel({
  pastedText,
  onPastedTextChange,
  files,
  onFilesChange,
  quickEntry,
  onQuickEntryChange,
  onAnalyse,
  onLoadSample,
  isLoading,
}: InputPanelProps) {
  return (
    <div className="flex flex-col gap-5">

      {/* ── Section 1: Paste Referral Text ─────────────────────────────────── */}
      <div className="rounded-lg border border-[#E0E0E0] bg-white shadow-sm p-6">
        <label
          htmlFor="referral-textarea"
          className="block text-xs font-semibold uppercase tracking-wide text-[#6B7280] mb-2"
        >
          Paste Referral Text
        </label>
        <textarea
          id="referral-textarea"
          value={pastedText}
          onChange={(e) => onPastedTextChange(e.target.value)}
          placeholder="Paste referral email, clinical notes, or lab summary here..."
          rows={8}
          className="w-full min-h-[200px] resize-y rounded-md border border-[#E0E0E0] bg-[#F8F9FA] px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-[#6B7280] focus:border-[#1A6B72] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1A6B72] transition-colors"
        />
      </div>

      {/* ── Section 2: Upload Files ─────────────────────────────────────────── */}
      <div className="rounded-lg border border-[#E0E0E0] bg-white shadow-sm p-6">
        <FileUpload files={files} onChange={onFilesChange} />
      </div>

      {/* ── Section 3: Quick Entry ──────────────────────────────────────────── */}
      <QuickEntry values={quickEntry} onChange={onQuickEntryChange} />

      {/* ── Section 4: Actions ─────────────────────────────────────────────── */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onLoadSample}
          className="border border-[#1A6B72] text-[#1A6B72] rounded-md px-4 py-2 text-sm font-medium hover:bg-teal-50 transition-colors"
        >
          Load Sample Referral
        </button>

        <button
          type="button"
          onClick={onAnalyse}
          disabled={isLoading}
          className="flex items-center gap-2 bg-[#1A6B72] text-white rounded-md px-4 py-2 text-sm font-medium hover:bg-[#145A60] transition-colors disabled:opacity-70 disabled:cursor-not-allowed"
        >
          {isLoading ? (
            <>
              {/* Spinner */}
              <svg
                className="w-4 h-4 animate-spin"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12" cy="12" r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                />
              </svg>
              Analysing referral...
            </>
          ) : (
            "Analyse Referral"
          )}
        </button>
      </div>
    </div>
  )
}
