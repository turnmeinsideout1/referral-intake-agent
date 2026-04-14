export type ReferralPacket = {
  rawText: string
  sourceDocuments: SourceDocument[]
  extracted: ExtractedReferral | null
  readiness: ReadinessAssessment | null
  outputs: GeneratedOutputs | null
}

export type SourceDocument = {
  id: string
  name: string
  type: "text" | "pdf" | "email" | "lab" | "imaging_report" | "other"
  extractedText: string
}

export type ExtractedReferral = {
  patient: {
    name: string | null
    species: string | null
    breed: string | null
    sex: string | null
    age: string | null
    weight: string | null
  }
  referralSource: {
    clinicName: string | null
    veterinarianName: string | null
    contactInfo: string | null
  }
  clinicalProblem: {
    chiefComplaint: string | null
    site: string | null
    laterality: string | null
    duration: string | null
    onset: string | null
    progression: string | null
    suspectedDiagnosis: string | null
  }
  history: {
    priorTreatments: string[]
    currentMedications: string[]
    priorSurgery: string | null
    comorbidities: string[]
  }
  diagnostics: {
    radiographsPresent: boolean | "unclear" | null
    radiographsComment: string | null
    labworkPresent: boolean | "unclear" | null
    labworkComment: string | null
    imagingSummary: string | null
  }
  referralRequest: {
    requestType: string | null
    requestedProcedure: string | null
    urgency: string | null
  }
  ambiguities: string[]
  confidenceNotes: string[]
}

export type ReadinessStatus =
  | "incomplete"
  | "needs_clarification"
  | "ready_for_review"
  | "ready_for_scheduling_review"
  | "consult_first_likely"

export type ReadinessAssessment = {
  status: ReadinessStatus
  missingItems: MissingItem[]
  followUpQuestions: string[]
  nextStep: string
}

export type MissingItemState = "not_found" | "mentioned_unclear" | "confirmed_absent"

export type MissingItem = {
  field: string
  state: MissingItemState
  flag: string
  question: string
}

export type GeneratedOutputs = {
  surgeonSummary: string
  clinicEmailSubject: string
  clinicEmailBody: string
}
