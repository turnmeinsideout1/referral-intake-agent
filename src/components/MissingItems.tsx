"use client"

import type { MissingItem, MissingItemState } from "@/types/referral"

type MissingItemsProps = {
  items: MissingItem[]
}

const STATE_CONFIG: Record<
  MissingItemState,
  { icon: string; label: string }
> = {
  not_found:          { icon: "🔴", label: "Not found" },
  mentioned_unclear:  { icon: "🟡", label: "Mentioned — attachment unconfirmed" },
  confirmed_absent:   { icon: "⚫", label: "Confirmed absent" },
}

export default function MissingItems({ items }: MissingItemsProps) {
  return (
    <div className="rounded-lg border border-[#E0E0E0] bg-white shadow-sm p-6">
      <h2 className="text-base font-semibold text-[#1A1A1A] mb-5">Missing Items</h2>

      {items.length === 0 ? (
        <div className="flex items-center gap-3 rounded-md border border-[#2E7D32] bg-[#E8F5E9] px-4 py-3">
          <svg
            className="w-5 h-5 shrink-0 text-[#2E7D32]"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2.5}
              d="M5 13l4 4L19 7"
            />
          </svg>
          <span className="text-sm font-medium text-[#2E7D32]">
            No missing items detected
          </span>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item, i) => {
            const cfg = STATE_CONFIG[item.state]
            return (
              <li
                key={i}
                className="flex items-start gap-3 rounded-md border border-[#E0E0E0] bg-[#F8F9FA] px-4 py-3"
              >
                <span className="text-base leading-5 shrink-0" aria-hidden="true">
                  {cfg.icon}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#1A1A1A]">{item.flag}</p>
                  <p className="text-xs text-[#6B7280] mt-0.5">{cfg.label}</p>
                  <p className="text-xs text-[#6B7280] mt-1 italic">{item.question}</p>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
