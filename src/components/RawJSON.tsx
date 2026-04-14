"use client"

import { useEffect, useRef, useState } from "react"
import type { ReferralPacket } from "@/types/referral"

type RawJSONProps = {
  packet: ReferralPacket
}

type CopyState = "idle" | "copied"

export default function RawJSON({ packet }: RawJSONProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copyState, setCopyState] = useState<CopyState>("idle")
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current) }, [])

  const formatted = JSON.stringify(packet, null, 2)

  function handleCopy() {
    void navigator.clipboard.writeText(formatted).then(() => {
      setCopyState("copied")
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setCopyState("idle"), 2000)
    })
  }

  return (
    <div className="rounded-lg border border-[#E0E0E0] bg-white shadow-sm overflow-hidden">
      {/* Toggle header */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="flex w-full items-center justify-between px-6 py-4 text-left hover:bg-[#F8F9FA] transition-colors"
        aria-expanded={isOpen}
      >
        <span className="text-base font-semibold text-[#1A1A1A]">
          {isOpen ? "Hide Raw JSON" : "Show Raw JSON"}
        </span>
        <svg
          className={`w-4 h-4 text-[#6B7280] transition-transform ${isOpen ? "rotate-180" : ""}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="border-t border-[#E0E0E0]">
          {/* Copy button */}
          <div className="flex justify-end px-6 pt-3 pb-2">
            <button
              type="button"
              onClick={handleCopy}
              className="border border-[#1A6B72] text-[#1A6B72] rounded-md px-3 py-1.5 text-xs font-medium hover:bg-teal-50 transition-colors min-w-[100px]"
            >
              {copyState === "copied" ? "Copied!" : "Copy JSON"}
            </button>
          </div>

          {/* JSON block */}
          <div className="px-6 pb-6 overflow-x-auto">
            <pre className="rounded-md border border-[#E0E0E0] bg-[#F8F9FA] p-4 text-xs font-mono text-[#1A1A1A] leading-relaxed whitespace-pre">
              {formatted}
            </pre>
          </div>
        </div>
      )}
    </div>
  )
}
