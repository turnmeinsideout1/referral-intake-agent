"use client"

import type { ReadinessAssessment, ReadinessStatus as TReadinessStatus } from "@/types/referral"

type ReadinessStatusProps = {
  readiness: ReadinessAssessment
  totalRules: number
}

const STATUS_CONFIG: Record<
  TReadinessStatus,
  { colour: string; bgColour: string; borderColour: string; label: string }
> = {
  incomplete: {
    colour: "#C62828",
    bgColour: "bg-[#FFEBEE]",
    borderColour: "border-[#C62828]",
    label: "Incomplete",
  },
  needs_clarification: {
    colour: "#F57C00",
    bgColour: "bg-[#FFF3E0]",
    borderColour: "border-[#F57C00]",
    label: "Needs Clarification",
  },
  ready_for_review: {
    colour: "#1565C0",
    bgColour: "bg-[#E3F2FD]",
    borderColour: "border-[#1565C0]",
    label: "Ready for Review",
  },
  ready_for_scheduling_review: {
    colour: "#2E7D32",
    bgColour: "bg-[#E8F5E9]",
    borderColour: "border-[#2E7D32]",
    label: "Ready for Scheduling Review",
  },
  consult_first_likely: {
    colour: "#6A1B9A",
    bgColour: "bg-[#F3E5F5]",
    borderColour: "border-[#6A1B9A]",
    label: "Consult First Likely",
  },
}

export default function ReadinessStatus({ readiness, totalRules }: ReadinessStatusProps) {
  const config = STATUS_CONFIG[readiness.status]
  const triggered = readiness.missingItems.length
  const completeness = Math.round(((totalRules - triggered) / totalRules) * 100)

  return (
    <div className="rounded-lg border border-[#E0E0E0] bg-white shadow-sm p-6">
      <h2 className="text-base font-semibold text-[#1A1A1A] mb-5">Readiness Status</h2>

      {/* Status badge */}
      <div
        className={`inline-flex items-center rounded-full border px-4 py-1.5 mb-3 ${config.bgColour} ${config.borderColour}`}
      >
        <span
          className="text-sm font-bold tracking-wide"
          style={{ color: config.colour }}
        >
          {config.label}
        </span>
      </div>

      {/* Next step */}
      <p className="text-sm text-[#1A1A1A] mb-6">{readiness.nextStep}</p>

      {/* Completeness progress bar */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
            Intake completeness
          </span>
          <span className="text-sm font-semibold" style={{ color: config.colour }}>
            {completeness}%
          </span>
        </div>
        <div className="h-2.5 w-full rounded-full bg-[#E0E0E0] overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${completeness}%`,
              backgroundColor: config.colour,
            }}
          />
        </div>
        <p className="text-xs text-[#6B7280] mt-1.5">
          {totalRules - triggered} of {totalRules} intake checks passed
        </p>
      </div>
    </div>
  )
}
