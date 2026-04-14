"use client"

import { useState } from "react"

export type QuickEntryValues = {
  patientName: string
  species: string
  breed: string
  age: string
  sex: string
  weight: string
  clinicName: string
  vetName: string
  complaint: string
}

export const EMPTY_QUICK_ENTRY: QuickEntryValues = {
  patientName: "",
  species: "",
  breed: "",
  age: "",
  sex: "",
  weight: "",
  clinicName: "",
  vetName: "",
  complaint: "",
}

type QuickEntryProps = {
  values: QuickEntryValues
  onChange: (values: QuickEntryValues) => void
}

type Field = {
  key: keyof QuickEntryValues
  label: string
  placeholder?: string
  span?: "full"
}

const FIELDS: Field[] = [
  { key: "patientName", label: "Patient Name", placeholder: "e.g. Bella" },
  { key: "species",     label: "Species",      placeholder: "e.g. Canine" },
  { key: "breed",       label: "Breed",        placeholder: "e.g. Labrador Retriever" },
  { key: "age",         label: "Age",          placeholder: "e.g. 5 years" },
  { key: "sex",         label: "Sex",          placeholder: "e.g. Female spayed" },
  { key: "weight",      label: "Weight (kg)",  placeholder: "e.g. 32" },
  { key: "clinicName",  label: "Referring Clinic", placeholder: "e.g. Greenfield Animal Hospital" },
  { key: "vetName",     label: "Referring Vet",    placeholder: "e.g. Dr. Sarah Mitchell" },
  { key: "complaint",   label: "Presenting Complaint", placeholder: "e.g. Left hind lameness — query CCL", span: "full" },
]

export default function QuickEntry({ values, onChange }: QuickEntryProps) {
  const [isOpen, setIsOpen] = useState(true)

  function handleChange(key: keyof QuickEntryValues, value: string) {
    onChange({ ...values, [key]: value })
  }

  return (
    <div className="rounded-lg border border-[#E0E0E0] bg-white shadow-sm overflow-hidden">
      {/* Collapsible header */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-[#F8F9FA] transition-colors"
        aria-expanded={isOpen}
      >
        <span className="text-sm font-semibold text-[#1A1A1A]">Quick Entry</span>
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

      {/* Fields */}
      {isOpen && (
        <div className="px-4 pb-4 pt-1">
          <p className="text-xs text-[#6B7280] mb-3">
            Optional — supplements any pasted text or uploaded files.
          </p>
          <div className="grid grid-cols-2 gap-x-4 gap-y-3">
            {FIELDS.map((field) => (
              <div
                key={field.key}
                className={field.span === "full" ? "col-span-2" : "col-span-1"}
              >
                <label
                  htmlFor={`qe-${field.key}`}
                  className="block text-xs font-semibold uppercase tracking-wide text-[#6B7280] mb-1"
                >
                  {field.label}
                </label>
                <input
                  id={`qe-${field.key}`}
                  type="text"
                  value={values[field.key]}
                  onChange={(e) => handleChange(field.key, e.target.value)}
                  placeholder={field.placeholder}
                  className="w-full rounded-md border border-[#E0E0E0] bg-[#F8F9FA] px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-[#6B7280] focus:border-[#1A6B72] focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#1A6B72] transition-colors"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
