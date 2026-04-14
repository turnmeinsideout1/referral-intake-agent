import type {
  ExtractedReferral,
  MissingItem,
  MissingItemState,
  ReadinessAssessment,
  ReadinessStatus,
} from "@/types/referral"

// Keywords that indicate an orthopaedic complaint requiring radiographs
const ORTHO_KEYWORDS = [
  "lame", "lameness", "fracture", "ortho", "orthopedic", "orthopaedic",
  "joint", "ligament", "ccl", "acl", "tplo", "tta", "luxat", "subluxat",
  "stifle", "elbow", "hip", "shoulder", "carpus", "tarsus", "patella",
  "tendon", "bone", "limb", "leg", "paw", "dysplasia", "ocd",
]

// Keywords that indicate a surgical procedure is being requested
const SURGERY_KEYWORDS = [
  "surgery", "surgical", "tplo", "tta", "repair", "resect", "excision",
  "splenectomy", "mass removal", "remove", "operate", "operation",
  "procedure", "anastomosis", "amputation", "biopsy", "explore",
]

// Keywords in chiefComplaint that suggest a lateralisable/unilateral complaint
const UNILATERAL_KEYWORDS = [
  "lame", "lameness", "limb", "leg", "paw", "forelimb", "hindlimb",
  "foreleg", "hind leg", "stifle", "elbow", "hip", "shoulder",
  "carpus", "tarsus", "knee", "wrist", "joint",
]

function containsAny(text: string, keywords: string[]): boolean {
  const lower = text.toLowerCase()
  return keywords.some((kw) => lower.includes(kw))
}

// ─── Rule Type ────────────────────────────────────────────────────────────────

type Rule = {
  id: string
  check: (e: ExtractedReferral) => boolean
  severity: ReadinessStatus
  field: string
  // state may be dynamic for rules 4 and 5 (depends on extracted value)
  resolveState: (e: ExtractedReferral) => MissingItemState
  flag: string
  question: string
}

// ─── Rules ────────────────────────────────────────────────────────────────────

const rules: Rule[] = [
  {
    id: "missing_chief_complaint",
    check: (e) => e.clinicalProblem.chiefComplaint === null,
    severity: "incomplete",
    field: "clinicalProblem.chiefComplaint",
    resolveState: () => "not_found",
    flag: "Chief complaint not found",
    question: "Please describe the primary presenting complaint.",
  },
  {
    id: "missing_weight",
    check: (e) => e.patient.weight === null,
    severity: "needs_clarification",
    field: "patient.weight",
    resolveState: () => "not_found",
    flag: "Patient weight not confirmed",
    question: "Please confirm the patient's current body weight.",
  },
  {
    id: "missing_signalment",
    check: (e) =>
      e.patient.species === null ||
      e.patient.breed === null ||
      e.patient.age === null,
    severity: "incomplete",
    field: "patient.signalment",
    resolveState: () => "not_found",
    flag: "Basic patient signalment incomplete",
    question: "Please confirm species, breed, and age.",
  },
  {
    id: "ortho_no_rads",
    check: (e) => {
      const complaint = e.clinicalProblem.chiefComplaint ?? ""
      const site = e.clinicalProblem.site ?? ""
      const isOrtho = containsAny(complaint, ORTHO_KEYWORDS) || containsAny(site, ORTHO_KEYWORDS)
      return isOrtho && e.diagnostics.radiographsPresent !== true
    },
    severity: "needs_clarification",
    field: "diagnostics.radiographsPresent",
    resolveState: (e) =>
      e.diagnostics.radiographsPresent === "unclear" ? "mentioned_unclear" : "not_found",
    flag: "Orthopedic case — radiographs absent or unconfirmed",
    question: "Please send orthogonal radiographs of the affected site.",
  },
  {
    id: "surgery_no_labs",
    check: (e) => {
      const requestType = e.referralRequest.requestType ?? ""
      const procedure = e.referralRequest.requestedProcedure ?? ""
      const isSurgical =
        containsAny(requestType, SURGERY_KEYWORDS) ||
        containsAny(procedure, SURGERY_KEYWORDS)
      return isSurgical && e.diagnostics.labworkPresent !== true
    },
    severity: "needs_clarification",
    field: "diagnostics.labworkPresent",
    resolveState: (e) =>
      e.diagnostics.labworkPresent === "unclear" ? "mentioned_unclear" : "not_found",
    flag: "Surgery requested — recent labs not found",
    question: "Please provide recent CBC and chemistry results.",
  },
  {
    id: "unclear_laterality",
    check: (e) => {
      const complaint = e.clinicalProblem.chiefComplaint ?? ""
      const suggestsUnilateral = containsAny(complaint, UNILATERAL_KEYWORDS)
      return suggestsUnilateral && e.clinicalProblem.laterality === null
    },
    severity: "needs_clarification",
    field: "clinicalProblem.laterality",
    resolveState: () => "not_found",
    flag: "Laterality unclear for unilateral complaint",
    question: "Please confirm which limb or side is affected.",
  },
  {
    id: "missing_referral_intent",
    check: (e) => e.referralRequest.requestType === null,
    severity: "needs_clarification",
    field: "referralRequest.requestType",
    resolveState: () => "not_found",
    flag: "Referral intent not clearly stated",
    question:
      "Please confirm whether you are requesting a consult or direct surgical scheduling.",
  },
  {
    id: "prior_surgery_no_detail",
    check: (e) => {
      const ps = e.history.priorSurgery
      if (ps === null) return false
      if (ps === "unclear") return true
      // Catches vague mentions like "had surgery before" with no operative detail
      const lower = ps.toLowerCase()
      return (
        lower.includes("surgery") ||
        lower.includes("procedure") ||
        lower.includes("operated")
      ) && ps.length < 60
    },
    severity: "needs_clarification",
    field: "history.priorSurgery",
    resolveState: () => "mentioned_unclear",
    flag: "Prior surgery mentioned without detail",
    question:
      "Please provide prior operative history and implant details if applicable.",
  },
]

// ─── Next Step Messages ───────────────────────────────────────────────────────

const NEXT_STEP: Record<ReadinessStatus, string> = {
  incomplete:
    "This referral is missing essential information and cannot be reviewed until the gaps above are addressed.",
  needs_clarification:
    "This referral has been received but requires clarification before the surgeon can review it. Please send the requested information.",
  ready_for_review:
    "This referral has enough information for initial surgeon review. Minor items can be followed up if needed.",
  ready_for_scheduling_review:
    "This referral appears complete. It is ready for the surgeon to review for scheduling.",
  consult_first_likely:
    "A suspected diagnosis is present but referral intent is unclear. A phone or telemedicine consult may be appropriate before scheduling.",
}

// ─── Readiness Status Logic ───────────────────────────────────────────────────

function resolveStatus(
  firedRules: Rule[],
  extracted: ExtractedReferral
): ReadinessStatus {
  const hasIncomplete = firedRules.some((r) => r.severity === "incomplete")
  if (hasIncomplete) return "incomplete"

  const clarificationCount = firedRules.filter(
    (r) => r.severity === "needs_clarification"
  ).length

  if (clarificationCount >= 3) return "needs_clarification"
  if (clarificationCount >= 1) return "ready_for_review"

  // No rules fired — check for consult_first_likely signal
  const hasSuspectedDiagnosis =
    extracted.clinicalProblem.suspectedDiagnosis !== null
  const missingRequestType = extracted.referralRequest.requestType === null
  if (hasSuspectedDiagnosis && missingRequestType) return "consult_first_likely"

  return "ready_for_scheduling_review"
}

// ─── Public API ───────────────────────────────────────────────────────────────

export function assessReadiness(extracted: ExtractedReferral): ReadinessAssessment {
  const firedRules = rules.filter((rule) => rule.check(extracted))

  const missingItems: MissingItem[] = firedRules.map((rule) => ({
    field: rule.field,
    state: rule.resolveState(extracted),
    flag: rule.flag,
    question: rule.question,
  }))

  const followUpQuestions = firedRules.map((rule) => rule.question)

  const status = resolveStatus(firedRules, extracted)

  return {
    status,
    missingItems,
    followUpQuestions,
    nextStep: NEXT_STEP[status],
  }
}

// Exposed for UI completeness score calculation: total number of rules
export const TOTAL_RULES = rules.length
