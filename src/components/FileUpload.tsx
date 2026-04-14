"use client"

import { useRef, useState } from "react"

export type FileEntry = {
  name: string
  type: string
  content: string // base64
}

type FileUploadProps = {
  files: FileEntry[]
  onChange: (files: FileEntry[]) => void
}

const ACCEPTED_TYPES = [
  "application/pdf",
  "text/plain",
  "image/jpeg",
  "image/png",
]

const ACCEPTED_EXTENSIONS = [".pdf", ".txt", ".jpg", ".jpeg", ".png"]

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // Strip the data URL prefix (e.g. "data:application/pdf;base64,")
      const base64 = result.split(",")[1] ?? ""
      resolve(base64)
    }
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(file)
  })
}

function isAccepted(file: File): boolean {
  if (ACCEPTED_TYPES.includes(file.type)) return true
  const lower = file.name.toLowerCase()
  return ACCEPTED_EXTENSIONS.some((ext) => lower.endsWith(ext))
}

export default function FileUpload({ files, onChange }: FileUploadProps) {
  const [isDragOver, setIsDragOver] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  async function processFiles(incoming: FileList | File[]) {
    const list = Array.from(incoming).filter(isAccepted)
    if (list.length === 0) return

    const entries: FileEntry[] = await Promise.all(
      list.map(async (file) => ({
        name: file.name,
        type: file.type || "application/octet-stream",
        content: await readFileAsBase64(file),
      }))
    )

    // Deduplicate by name — re-uploading the same file replaces the old entry
    const existing = files.filter((f) => !entries.some((e) => e.name === f.name))
    onChange([...existing, ...entries])
  }

  function handleDrop(e: React.DragEvent<HTMLDivElement>) {
    e.preventDefault()
    setIsDragOver(false)
    void processFiles(e.dataTransfer.files)
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) void processFiles(e.target.files)
    // Reset input so the same file can be re-selected if removed
    e.target.value = ""
  }

  function removeFile(name: string) {
    onChange(files.filter((f) => f.name !== name))
  }

  return (
    <div>
      {/* Label */}
      <p className="text-xs font-semibold uppercase tracking-wide text-[#6B7280] mb-2">
        Upload Files
      </p>

      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Drop referral documents here or click to browse"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setIsDragOver(true) }}
        onDragEnter={(e) => { e.preventDefault(); setIsDragOver(true) }}
        onDragLeave={() => setIsDragOver(false)}
        onDrop={handleDrop}
        className={[
          "flex flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 cursor-pointer transition-colors",
          isDragOver
            ? "border-[#1A6B72] bg-teal-50"
            : "border-[#E0E0E0] bg-[#F8F9FA] hover:border-[#1A6B72] hover:bg-teal-50",
        ].join(" ")}
      >
        {/* Upload icon */}
        <svg
          className={`w-8 h-8 ${isDragOver ? "text-[#1A6B72]" : "text-[#6B7280]"}`}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
          />
        </svg>

        <p className="text-sm text-[#1A1A1A] text-center">
          <span className="font-medium text-[#1A6B72]">Drop referral documents here</span>
          <br />
          <span className="text-[#6B7280]">or click to browse</span>
        </p>
        <p className="text-xs text-[#6B7280]">PDF, TXT, JPG, PNG</p>
      </div>

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        multiple
        accept={ACCEPTED_EXTENSIONS.join(",")}
        className="hidden"
        onChange={handleChange}
      />

      {/* File list */}
      {files.length > 0 && (
        <ul className="mt-3 space-y-2">
          {files.map((file) => (
            <li
              key={file.name}
              className="flex items-center justify-between rounded-md border border-[#E0E0E0] bg-white px-3 py-2"
            >
              <div className="flex items-center gap-2 min-w-0">
                <svg
                  className="w-4 h-4 shrink-0 text-[#6B7280]"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                  />
                </svg>
                <span className="text-sm text-[#1A1A1A] truncate">{file.name}</span>
              </div>
              <button
                type="button"
                aria-label={`Remove ${file.name}`}
                onClick={() => removeFile(file.name)}
                className="ml-2 shrink-0 rounded p-1 text-[#6B7280] hover:bg-red-50 hover:text-red-600 transition-colors"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
