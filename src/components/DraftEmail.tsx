"use client"

import { useEffect, useRef, useState } from "react"

type DraftEmailProps = {
  subject: string
  body: string
}

type CopyState = "idle" | "copied"

function useCopyButton(): [CopyState, (text: string) => void] {
  const [state, setState] = useState<CopyState>("idle")
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  function copy(text: string) {
    void navigator.clipboard.writeText(text).then(() => {
      setState("copied")
      if (timerRef.current) clearTimeout(timerRef.current)
      timerRef.current = setTimeout(() => setState("idle"), 2000)
    })
  }

  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current) }, [])

  return [state, copy]
}

export default function DraftEmail({ subject, body }: DraftEmailProps) {
  const [editableSubject, setEditableSubject] = useState(subject)
  const [editableBody, setEditableBody] = useState(body)

  const [subjectCopyState, copySubject] = useCopyButton()
  const [fullCopyState, copyFull] = useCopyButton()

  // Sync when props change (new analysis result)
  useEffect(() => { setEditableSubject(subject) }, [subject])
  useEffect(() => { setEditableBody(body) }, [body])

  function handleCopySubject() {
    copySubject(editableSubject)
  }

  function handleCopyFull() {
    copyFull(`Subject: ${editableSubject}\n\n${editableBody}`)
  }

  return (
    <div className="rounded-lg border border-[#E0E0E0] bg-white shadow-sm p-6">
      <h2 className="text-base font-semibold text-[#1A1A1A] mb-5">Draft Email</h2>

      {/* Subject line */}
      <div className="mb-4">
        <label
          htmlFor="email-subject"
          className="block text-xs font-semibold uppercase tracking-wide text-[#6B7280] mb-1.5"
        >
          Subject
        </label>
        <input
          id="email-subject"
          type="text"
          value={editableSubject}
          onChange={(e) => setEditableSubject(e.target.value)}
          className="w-full rounded-md border border-[#E0E0E0] bg-[#F8F9FA] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1A6B72] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1A6B72] transition-colors"
        />
      </div>

      {/* Body */}
      <div className="mb-4">
        <label
          htmlFor="email-body"
          className="block text-xs font-semibold uppercase tracking-wide text-[#6B7280] mb-1.5"
        >
          Body
        </label>
        <textarea
          id="email-body"
          value={editableBody}
          onChange={(e) => setEditableBody(e.target.value)}
          rows={10}
          className="w-full min-h-[200px] resize-y rounded-md border border-[#E0E0E0] bg-[#F8F9FA] px-3 py-2 text-sm text-[#1A1A1A] focus:border-[#1A6B72] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1A6B72] transition-colors"
        />
      </div>

      {/* Copy buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={handleCopySubject}
          className="border border-[#1A6B72] text-[#1A6B72] rounded-md px-4 py-2 text-sm font-medium hover:bg-teal-50 transition-colors min-w-[130px]"
        >
          {subjectCopyState === "copied" ? "Copied!" : "Copy Subject"}
        </button>
        <button
          type="button"
          onClick={handleCopyFull}
          className="bg-[#1A6B72] text-white rounded-md px-4 py-2 text-sm font-medium hover:bg-[#145A60] transition-colors min-w-[150px]"
        >
          {fullCopyState === "copied" ? "Copied!" : "Copy Full Email"}
        </button>
      </div>
    </div>
  )
}
