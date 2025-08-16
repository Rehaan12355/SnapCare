export const TRIAGE = {
  concerning_mole: { level: "urgent", tips: [
    "Irregular borders / multiple colors / rapid change need clinician assessment.",
    "Protect from sun; do not attempt removal."
  ]},
  diabetic_foot_ulcer: { level: "non-urgent", tips: [
    "Keep clean and protected; monitor for odor, fever, or spreading redness.",
    "Seek care promptly if worsening."
  ]},
  default: { level: "self-care", tips: [
    "Gentle cleansing; avoid harsh scrubs.",
    "Watch for red flags: fever, streaking, severe pain, rapid spread."
  ]},
};
export const triageFor = (label) => TRIAGE[label] || TRIAGE.default;