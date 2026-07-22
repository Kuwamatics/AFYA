/**
 * Provider type definitions and service offerings for AFYA
 */

// ─── Provider Types ───────────────────────────────────────────────────────────
export const PROVIDER_TYPES = [
  // Mental Health
  { value: "psychiatrist", label: "Psychiatrist", description: "Medical doctor specialising in mental health diagnosis, treatment, and medication management.", icon: "🧠", category: "mental_health" },
  { value: "psychologist", label: "Psychologist", description: "PhD/PsyD specialist in psychological assessment, therapy, and behavioural health.", icon: "💡", category: "mental_health" },
  { value: "therapist", label: "Therapist / Counsellor", description: "Licensed professional providing talk therapy, CBT, DBT, and evidence-based interventions.", icon: "💬", category: "mental_health" },
  
  // General Practice
  { value: "general_practitioner", label: "General Practitioner (GP)", description: "Primary care physician providing general medical services and health management.", icon: "🩺", category: "general" },
  { value: "pediatrician", label: "Pediatrician", description: "Specialist in child and adolescent health, development, and medical care.", icon: "👶", category: "general" },
  { value: "clinical_officer", label: "Clinical Officer", description: "Licensed clinical officer providing primary care and health support.", icon: "🏥", category: "general" },
  
  // Specialists
  { value: "cardiologist", label: "Cardiologist", description: "Heart and cardiovascular system specialist.", icon: "❤️", category: "specialist" },
  { value: "dermatologist", label: "Dermatologist", description: "Skin, hair, and nail specialist.", icon: "🧴", category: "specialist" },
  { value: "orthopedic_surgeon", label: "Orthopedic Surgeon", description: "Bone, joint, and musculoskeletal specialist.", icon: "🦴", category: "specialist" },
  { value: "neurologist", label: "Neurologist", description: "Nervous system and brain disorder specialist.", icon: "🧬", category: "specialist" },
  { value: "gastroenterologist", label: "Gastroenterologist", description: "Digestive system specialist.", icon: "🍽️", category: "specialist" },
  { value: "pulmonologist", label: "Pulmonologist", description: "Respiratory and lung specialist.", icon: "💨", category: "specialist" },
  { value: "endocrinologist", label: "Endocrinologist", description: "Hormones and metabolic disorder specialist.", icon: "⚗️", category: "specialist" },
  { value: "nephrologist", label: "Nephrologist", description: "Kidney and urinary system specialist.", icon: "💧", category: "specialist" },
  { value: "rheumatologist", label: "Rheumatologist", description: "Joint and autoimmune disease specialist.", icon: "🔄", category: "specialist" },
  { value: "oncologist", label: "Oncologist", description: "Cancer treatment and management specialist.", icon: "🛡️", category: "specialist" },
  { value: "urologist", label: "Urologist", description: "Urinary and reproductive system specialist.", icon: "🚽", category: "specialist" },
  { value: "obgyn", label: "Obstetrician & Gynecologist", description: "Women's health, pregnancy, and childbirth specialist.", icon: "👩‍⚕️", category: "specialist" },
  { value: "infectious_disease_specialist", label: "Infectious Disease Specialist", description: "Infection and disease prevention specialist.", icon: "🦠", category: "specialist" },
  { value: "immunologist", label: "Immunologist & Allergist", description: "Immune system and allergy specialist.", icon: "🧪", category: "specialist" },
  { value: "ent_specialist", label: "ENT Specialist", description: "Ear, nose, and throat specialist.", icon: "👂", category: "specialist" },
  { value: "ophthalmologist", label: "Ophthalmologist", description: "Eye and vision specialist.", icon: "👁️", category: "specialist" },
  { value: "dentist", label: "Dentist", description: "Dental health and oral care specialist.", icon: "🦷", category: "specialist" },
  { value: "geriatrician", label: "Geriatrician", description: "Elderly and aging health specialist.", icon: "👴", category: "specialist" },
  { value: "sports_medicine_specialist", label: "Sports Medicine Specialist", description: "Athletic injury and performance specialist.", icon: "⚽", category: "specialist" },
  { value: "occupational_health_specialist", label: "Occupational Health Specialist", description: "Workplace health and safety specialist.", icon: "🏢", category: "specialist" },
  
  // Nursing & Clinical
  { value: "nurse", label: "Registered Nurse (RN)", description: "Registered nurse providing clinical care, medication support, and health management.", icon: "👩‍⚕️", category: "nursing" },
  { value: "cna", label: "Certified Nursing Assistant (CNA)", description: "Certified assistant providing daily personal care and patient support under RN supervision.", icon: "🤝", category: "nursing" },
  { value: "nurse_aid", label: "Nurse Aid", description: "Provides basic care and support under the supervision of a registered nurse.", icon: "💊", category: "nursing" },
  
  // Therapeutic
  { value: "physical_therapist", label: "Physical Therapist (PT)", description: "Specialist in physical rehabilitation, movement therapy, and pain management.", icon: "🏃", category: "therapeutic" },
  { value: "occupational_therapist", label: "Occupational Therapist (OT)", description: "Helps patients develop, recover, and improve daily living and working skills.", icon: "🖐️", category: "therapeutic" },
  { value: "speech_therapist", label: "Speech Therapist", description: "Communication and swallowing disorder specialist.", icon: "🗣️", category: "therapeutic" },
  { value: "nutritionist", label: "Nutritionist / Dietitian", description: "Nutrition and dietary specialist.", icon: "🥗", category: "therapeutic" },
] as const;

export type ProviderTypeValue = (typeof PROVIDER_TYPES)[number]["value"];

export const PROVIDER_TYPE_LABELS: Record<string, string> = Object.fromEntries(
  PROVIDER_TYPES.map((p) => [p.value, p.label])
);

export const PROVIDER_TYPE_COLORS: Record<string, string> = {
  // Mental Health
  psychiatrist: "bg-violet-100 text-violet-700 border-violet-200",
  psychologist: "bg-indigo-100 text-indigo-700 border-indigo-200",
  therapist: "bg-blue-100 text-blue-700 border-blue-200",
  
  // General
  general_practitioner: "bg-cyan-100 text-cyan-700 border-cyan-200",
  pediatrician: "bg-pink-100 text-pink-700 border-pink-200",
  clinical_officer: "bg-teal-100 text-teal-700 border-teal-200",
  
  // Specialists
  cardiologist: "bg-red-100 text-red-700 border-red-200",
  dermatologist: "bg-orange-100 text-orange-700 border-orange-200",
  orthopedic_surgeon: "bg-amber-100 text-amber-700 border-amber-200",
  neurologist: "bg-yellow-100 text-yellow-700 border-yellow-200",
  gastroenterologist: "bg-lime-100 text-lime-700 border-lime-200",
  pulmonologist: "bg-green-100 text-green-700 border-green-200",
  endocrinologist: "bg-emerald-100 text-emerald-700 border-emerald-200",
  nephrologist: "bg-teal-100 text-teal-700 border-teal-200",
  rheumatologist: "bg-cyan-100 text-cyan-700 border-cyan-200",
  oncologist: "bg-blue-100 text-blue-700 border-blue-200",
  urologist: "bg-indigo-100 text-indigo-700 border-indigo-200",
  obgyn: "bg-purple-100 text-purple-700 border-purple-200",
  infectious_disease_specialist: "bg-rose-100 text-rose-700 border-rose-200",
  immunologist: "bg-pink-100 text-pink-700 border-pink-200",
  ent_specialist: "bg-fuchsia-100 text-fuchsia-700 border-fuchsia-200",
  ophthalmologist: "bg-violet-100 text-violet-700 border-violet-200",
  dentist: "bg-slate-100 text-slate-700 border-slate-200",
  geriatrician: "bg-stone-100 text-stone-700 border-stone-200",
  sports_medicine_specialist: "bg-orange-100 text-orange-700 border-orange-200",
  occupational_health_specialist: "bg-amber-100 text-amber-700 border-amber-200",
  
  // Nursing
  nurse: "bg-emerald-100 text-emerald-700 border-emerald-200",
  cna: "bg-green-100 text-green-700 border-green-200",
  nurse_aid: "bg-lime-100 text-lime-700 border-lime-200",
  
  // Therapeutic
  physical_therapist: "bg-orange-100 text-orange-700 border-orange-200",
  occupational_therapist: "bg-amber-100 text-amber-700 border-amber-200",
  speech_therapist: "bg-yellow-100 text-yellow-700 border-yellow-200",
  nutritionist: "bg-green-100 text-green-700 border-green-200",
};

// ─── Patient Age Groups ───────────────────────────────────────────────────────
export const AGE_GROUPS = [
  { value: "adults", label: "Adults only (18+)" },
  { value: "children", label: "Children & Adolescents only (under 18)" },
  { value: "both", label: "Adults & Children (all ages)" },
] as const;

export type AgeGroupValue = (typeof AGE_GROUPS)[number]["value"];

// ─── Visit Modes ──────────────────────────────────────────────────────────────
export const VISIT_MODES = [
  { value: "telehealth_only", label: "Telehealth Only", description: "Video consultations only" },
  { value: "in_person_only", label: "In-Person Only", description: "In-person visits only" },
  { value: "both", label: "Both Telehealth & In-Person", description: "Flexible - either option available" },
] as const;

export type VisitModeValue = (typeof VISIT_MODES)[number]["value"];

// ─── Service Offerings ────────────────────────────────────────────────────────
// Providers check which services they offer; patients check what they need
export const SERVICE_CATEGORIES = [
  "Mental Health & Therapy",
  "Psychiatric & Medical",
  "Nursing & Clinical",
  "Daily & Personal Care",
  "Rehabilitation",
  "Virtual & Home",
] as const;

export const SERVICE_OFFERINGS = [
  // Mental Health & Therapy
  { value: "individual_therapy", label: "Individual Therapy", category: "Mental Health & Therapy" },
  { value: "group_therapy", label: "Group Therapy", category: "Mental Health & Therapy" },
  { value: "couples_therapy", label: "Couples / Family Therapy", category: "Mental Health & Therapy" },
  { value: "cbt", label: "Cognitive Behavioral Therapy (CBT)", category: "Mental Health & Therapy" },
  { value: "trauma_therapy", label: "Trauma & PTSD Therapy", category: "Mental Health & Therapy" },
  { value: "grief_counselling", label: "Grief & Loss Counselling", category: "Mental Health & Therapy" },
  { value: "child_therapy", label: "Child & Adolescent Therapy", category: "Mental Health & Therapy" },
  { value: "addiction_counselling", label: "Addiction & Substance Counselling", category: "Mental Health & Therapy" },
  { value: "stress_management", label: "Stress & Anxiety Management", category: "Mental Health & Therapy" },
  // Psychiatric & Medical
  { value: "medication_management", label: "Medication Management", category: "Psychiatric & Medical" },
  { value: "psychiatric_evaluation", label: "Psychiatric Evaluation & Diagnosis", category: "Psychiatric & Medical" },
  { value: "mental_health_assessment", label: "Mental Health Assessment", category: "Psychiatric & Medical" },
  { value: "crisis_intervention", label: "Crisis Intervention", category: "Psychiatric & Medical" },
  { value: "prescription_review", label: "Prescription Review & Monitoring", category: "Psychiatric & Medical" },
  // Nursing & Clinical
  { value: "general_nursing", label: "General Nursing Care", category: "Nursing & Clinical" },
  { value: "wound_care", label: "Wound Care & Dressing", category: "Nursing & Clinical" },
  { value: "iv_therapy", label: "IV Therapy & Infusions", category: "Nursing & Clinical" },
  { value: "medication_administration", label: "Medication Administration", category: "Nursing & Clinical" },
  { value: "vital_signs_monitoring", label: "Vital Signs Monitoring", category: "Nursing & Clinical" },
  { value: "post_surgical_care", label: "Post-Surgical Care", category: "Nursing & Clinical" },
  { value: "palliative_care", label: "Palliative & End-of-Life Care", category: "Nursing & Clinical" },
  { value: "maternal_care", label: "Maternal & Newborn Care", category: "Nursing & Clinical" },
  { value: "chronic_disease_management", label: "Chronic Disease Management", category: "Nursing & Clinical" },
  // Daily & Personal Care
  { value: "cna_services", label: "CNA Services", category: "Daily & Personal Care" },
  { value: "personal_hygiene", label: "Personal Hygiene & Grooming", category: "Daily & Personal Care" },
  { value: "mobility_assistance", label: "Mobility & Transfer Assistance", category: "Daily & Personal Care" },
  { value: "feeding_assistance", label: "Feeding & Nutrition Assistance", category: "Daily & Personal Care" },
  { value: "companionship", label: "Companionship & Emotional Support", category: "Daily & Personal Care" },
  { value: "dementia_care", label: "Dementia & Alzheimer's Care", category: "Daily & Personal Care" },
  { value: "elderly_care", label: "Elderly / Senior Care", category: "Daily & Personal Care" },
  { value: "disability_support", label: "Disability Support", category: "Daily & Personal Care" },
  // Rehabilitation
  { value: "physiotherapy", label: "Physiotherapy / Physical Therapy", category: "Rehabilitation" },
  { value: "occupational_therapy", label: "Occupational Therapy", category: "Rehabilitation" },
  { value: "speech_therapy", label: "Speech & Language Therapy", category: "Rehabilitation" },
  { value: "pain_management", label: "Pain Management", category: "Rehabilitation" },
  { value: "sports_rehabilitation", label: "Sports & Injury Rehabilitation", category: "Rehabilitation" },
  { value: "neurological_rehab", label: "Neurological Rehabilitation", category: "Rehabilitation" },
  { value: "cardiac_rehab", label: "Cardiac Rehabilitation", category: "Rehabilitation" },
  // Virtual & Home
  { value: "telehealth", label: "Telehealth / Video Consultations", category: "Virtual & Home" },
  { value: "home_visits", label: "Home Visits", category: "Virtual & Home" },
  { value: "remote_monitoring", label: "Remote Health Monitoring", category: "Virtual & Home" },
] as const;

export type ServiceOfferingValue = (typeof SERVICE_OFFERINGS)[number]["value"];

export const SERVICE_OFFERINGS_BY_CATEGORY = SERVICE_CATEGORIES.map((cat) => ({
  category: cat,
  services: SERVICE_OFFERINGS.filter((s) => s.category === cat),
}));
