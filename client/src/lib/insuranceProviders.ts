/**
 * Kenyan insurance providers list for AFYA
 * Includes NHIF, private insurers, and managed care organisations operating in Kenya
 */
export const KENYA_INSURANCE_PROVIDERS = [
  // Government / National
  "NHIF (National Hospital Insurance Fund)",
  "SHA (Social Health Authority)",

  // Major Private Insurers
  "Jubilee Health Insurance",
  "AAR Insurance Kenya",
  "CIC Insurance Group",
  "Britam Insurance",
  "Madison Insurance",
  "Resolution Insurance",
  "APA Insurance",
  "Sanlam Kenya",
  "Old Mutual Kenya",
  "Liberty Life Assurance Kenya",
  "Kenindia Assurance",
  "Geminia Insurance",
  "Trident Insurance",
  "Cannon Assurance",
  "Heritage Insurance",
  "Takaful Insurance of Africa",
  "First Assurance Kenya",
  "Xplico Insurance",
  "Occidental Insurance",
  "Pacis Insurance",
  "Invesco Assurance",
  "Pioneer General Insurance",
  "Saham Assurance",
  "UAP Old Mutual Insurance",

  // Managed Care / HMO
  "AAR Healthcare",
  "Jubilee Healthcare",
  "Minet Kenya",
  "AON Kenya",
  "Willis Towers Watson Kenya",
  "Alexander Forbes Kenya",
  "Marsh Kenya",
  "Glenwood Insurance Brokers",
  "Lipa Later Health",

  // Microinsurance & Emerging
  "M-TIBA (PharmAccess)",
  "Turaco Health Insurance",
  "Pula Advisors",
  "Changamka MicroHealth",

  // International / Expat
  "Cigna Global Health",
  "Allianz Care",
  "Aetna International",
  "Bupa Global",
  "AXA Mansard",

  "Other (not listed)",
] as const;

export type KenyaInsuranceProvider = (typeof KENYA_INSURANCE_PROVIDERS)[number];
