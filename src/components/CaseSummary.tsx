"use client"

import type { ExtractedReferral } from "@/types/referral"

type CaseSummaryProps = {
  extracted: ExtractedReferral
}

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
        {label}
      </span>
      <span className="text-sm text-[#1A1A1A]">{value ?? "—"}</span>
    </div>
  )
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#6B7280] border-b border-[#E0E0E0] pb-1 mb-3">
      {children}
    </h3>
  )
}

export default function CaseSummary({ extracted }: CaseSummaryProps) {
  const { patient, referralSource, clinicalProblem, referralRequest } = extracted

  const signalment = [
    patient.species,
    patient.breed,
    patient.sex,
    patient.age,
    patient.weight ? `${patient.weight}` : null,
  ]
    .filter(Boolean)
    .join(" · ") || "—"

  return (
    <div className="rounded-lg border border-[#E0E0E0] bg-white shadow-sm p-6">
      <h2 className="text-base font-semibold text-[#1A1A1A] mb-5">Case Summary</h2>

      <div className="space-y-6">

        {/* Patient */}
        <div>
          <SectionHeader>Patient</SectionHeader>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <Row label="Name" value={patient.name} />
            <div className="col-span-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                Signalment
              </span>
              <p className="text-sm text-[#1A1A1A] mt-0.5">{signalment}</p>
            </div>
          </div>
        </div>

        {/* Referring */}
        <div>
          <SectionHeader>Referring</SectionHeader>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <Row label="Clinic" value={referralSource.clinicName} />
            <Row label="Veterinarian" value={referralSource.veterinarianName} />
            {referralSource.contactInfo && (
              <div className="col-span-2">
                <Row label="Contact" value={referralSource.contactInfo} />
              </div>
            )}
          </div>
        </div>

        {/* Problem */}
        <div>
          <SectionHeader>Problem</SectionHeader>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <div className="col-span-2">
              <Row label="Chief Complaint" value={clinicalProblem.chiefComplaint} />
            </div>
            <Row label="Site" value={clinicalProblem.site} />
            <Row label="Laterality" value={clinicalProblem.laterality} />
            <Row label="Duration" value={clinicalProblem.duration} />
            <Row label="Progression" value={clinicalProblem.progression} />
          </div>
        </div>

        {/* Request */}
        <div>
          <SectionHeader>Request</SectionHeader>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3">
            <Row label="Referral Intent" value={referralRequest.requestType} />
            <Row label="Requested Procedure" value={referralRequest.requestedProcedure} />
            {referralRequest.urgency && (
              <Row label="Urgency" value={referralRequest.urgency} />
            )}
            {clinicalProblem.suspectedDiagnosis && (
              <div className="col-span-2">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#6B7280]">
                  Suspected Diagnosis
                </span>
                <div className="mt-1 rounded-md border border-amber-200 bg-amber-50 px-3 py-2">
                  <p className="text-sm text-[#1A1A1A]">
                    {clinicalProblem.suspectedDiagnosis}
                  </p>
                  <p className="text-xs text-[#F57C00] font-medium mt-0.5">
                    Suspected — requires surgeon review
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  )
}
