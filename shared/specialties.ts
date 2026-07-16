/**
 * Medical specialties with associated conditions
 * This data structure defines all available medical specialties
 * and the conditions that specialists in each field treat
 */

export interface Condition {
  id: string;
  name: string;
  description?: string;
}

export interface Specialty {
  id: string;
  name: string;
  description: string;
  conditions: Condition[];
}

export const SPECIALTIES: Specialty[] = [
  {
    id: "psychiatry",
    name: "Psychiatry",
    description: "Mental health and behavioral disorders",
    conditions: [
      { id: "depression", name: "Depression" },
      { id: "anxiety", name: "Anxiety Disorders" },
      { id: "ptsd", name: "PTSD" },
      { id: "bipolar", name: "Bipolar Disorder" },
      { id: "schizophrenia", name: "Schizophrenia" },
      { id: "ocd", name: "OCD" },
      { id: "eating_disorder", name: "Eating Disorders" },
      { id: "substance_abuse", name: "Substance Abuse" },
      { id: "adhd", name: "ADHD" },
      { id: "autism", name: "Autism Spectrum Disorder" },
    ],
  },
  {
    id: "cardiology",
    name: "Cardiology",
    description: "Heart and cardiovascular diseases",
    conditions: [
      { id: "hypertension", name: "Hypertension" },
      { id: "heart_disease", name: "Coronary Heart Disease" },
      { id: "arrhythmia", name: "Arrhythmia" },
      { id: "heart_failure", name: "Heart Failure" },
      { id: "stroke", name: "Stroke Prevention" },
      { id: "cholesterol", name: "High Cholesterol" },
      { id: "angina", name: "Angina" },
      { id: "myocardial_infarction", name: "Myocardial Infarction" },
    ],
  },
  {
    id: "dermatology",
    name: "Dermatology",
    description: "Skin, hair, and nail disorders",
    conditions: [
      { id: "acne", name: "Acne" },
      { id: "eczema", name: "Eczema" },
      { id: "psoriasis", name: "Psoriasis" },
      { id: "melanoma", name: "Melanoma" },
      { id: "rosacea", name: "Rosacea" },
      { id: "warts", name: "Warts" },
      { id: "hair_loss", name: "Hair Loss" },
      { id: "fungal_infection", name: "Fungal Infections" },
    ],
  },
  {
    id: "neurology",
    name: "Neurology",
    description: "Nervous system disorders",
    conditions: [
      { id: "migraine", name: "Migraine" },
      { id: "epilepsy", name: "Epilepsy" },
      { id: "parkinson", name: "Parkinson's Disease" },
      { id: "alzheimer", name: "Alzheimer's Disease" },
      { id: "ms", name: "Multiple Sclerosis" },
      { id: "neuropathy", name: "Neuropathy" },
      { id: "stroke_recovery", name: "Stroke Recovery" },
      { id: "sleep_disorder", name: "Sleep Disorders" },
    ],
  },
  {
    id: "orthopedics",
    name: "Orthopedics",
    description: "Bones, joints, and musculoskeletal system",
    conditions: [
      { id: "arthritis", name: "Arthritis" },
      { id: "back_pain", name: "Back Pain" },
      { id: "fracture", name: "Fractures" },
      { id: "sports_injury", name: "Sports Injuries" },
      { id: "osteoporosis", name: "Osteoporosis" },
      { id: "knee_pain", name: "Knee Pain" },
      { id: "shoulder_pain", name: "Shoulder Pain" },
      { id: "joint_replacement", name: "Joint Replacement" },
    ],
  },
  {
    id: "gastroenterology",
    name: "Gastroenterology",
    description: "Digestive system disorders",
    conditions: [
      { id: "ibs", name: "Irritable Bowel Syndrome" },
      { id: "crohns", name: "Crohn's Disease" },
      { id: "ulcerative_colitis", name: "Ulcerative Colitis" },
      { id: "gerd", name: "GERD" },
      { id: "celiac", name: "Celiac Disease" },
      { id: "pancreatitis", name: "Pancreatitis" },
      { id: "liver_disease", name: "Liver Disease" },
      { id: "hemorrhoids", name: "Hemorrhoids" },
    ],
  },
  {
    id: "pulmonology",
    name: "Pulmonology",
    description: "Respiratory system disorders",
    conditions: [
      { id: "asthma", name: "Asthma" },
      { id: "copd", name: "COPD" },
      { id: "pneumonia", name: "Pneumonia" },
      { id: "bronchitis", name: "Bronchitis" },
      { id: "sleep_apnea", name: "Sleep Apnea" },
      { id: "lung_cancer", name: "Lung Cancer" },
      { id: "pulmonary_fibrosis", name: "Pulmonary Fibrosis" },
      { id: "tuberculosis", name: "Tuberculosis" },
    ],
  },
  {
    id: "endocrinology",
    name: "Endocrinology",
    description: "Hormonal and metabolic disorders",
    conditions: [
      { id: "diabetes_type1", name: "Type 1 Diabetes" },
      { id: "diabetes_type2", name: "Type 2 Diabetes" },
      { id: "thyroid", name: "Thyroid Disorders" },
      { id: "obesity", name: "Obesity" },
      { id: "hormonal_imbalance", name: "Hormonal Imbalance" },
      { id: "pcos", name: "PCOS" },
      { id: "adrenal_disorder", name: "Adrenal Disorders" },
      { id: "menopause", name: "Menopause" },
    ],
  },
  {
    id: "urology",
    name: "Urology",
    description: "Urinary and male reproductive system",
    conditions: [
      { id: "urinary_incontinence", name: "Urinary Incontinence" },
      { id: "kidney_stones", name: "Kidney Stones" },
      { id: "prostate", name: "Prostate Disease" },
      { id: "erectile_dysfunction", name: "Erectile Dysfunction" },
      { id: "uti", name: "Urinary Tract Infection" },
      { id: "bladder_cancer", name: "Bladder Cancer" },
      { id: "infertility", name: "Infertility" },
      { id: "kidney_disease", name: "Kidney Disease" },
    ],
  },
  {
    id: "gynecology",
    name: "Gynecology",
    description: "Women's reproductive health",
    conditions: [
      { id: "pcos", name: "PCOS" },
      { id: "endometriosis", name: "Endometriosis" },
      { id: "fibroids", name: "Uterine Fibroids" },
      { id: "menstrual_disorder", name: "Menstrual Disorders" },
      { id: "infertility_female", name: "Infertility" },
      { id: "cervical_cancer", name: "Cervical Cancer" },
      { id: "ovarian_cancer", name: "Ovarian Cancer" },
      { id: "pregnancy_complications", name: "Pregnancy Complications" },
    ],
  },
  {
    id: "oncology",
    name: "Oncology",
    description: "Cancer treatment and management",
    conditions: [
      { id: "breast_cancer", name: "Breast Cancer" },
      { id: "lung_cancer_onc", name: "Lung Cancer" },
      { id: "colon_cancer", name: "Colon Cancer" },
      { id: "prostate_cancer", name: "Prostate Cancer" },
      { id: "lymphoma", name: "Lymphoma" },
      { id: "leukemia", name: "Leukemia" },
      { id: "melanoma_onc", name: "Melanoma" },
      { id: "pancreatic_cancer", name: "Pancreatic Cancer" },
    ],
  },
  {
    id: "immunology",
    name: "Immunology",
    description: "Immune system disorders",
    conditions: [
      { id: "hiv_aids", name: "HIV/AIDS" },
      { id: "lupus", name: "Lupus" },
      { id: "rheumatoid_arthritis", name: "Rheumatoid Arthritis" },
      { id: "allergies", name: "Allergies" },
      { id: "asthma_immune", name: "Asthma" },
      { id: "immunodeficiency", name: "Immunodeficiency" },
      { id: "autoimmune", name: "Autoimmune Diseases" },
      { id: "vasculitis", name: "Vasculitis" },
    ],
  },
  {
    id: "ophthalmology",
    name: "Ophthalmology",
    description: "Eye and vision disorders",
    conditions: [
      { id: "myopia", name: "Myopia (Nearsightedness)" },
      { id: "hyperopia", name: "Hyperopia (Farsightedness)" },
      { id: "astigmatism", name: "Astigmatism" },
      { id: "cataracts", name: "Cataracts" },
      { id: "glaucoma", name: "Glaucoma" },
      { id: "macular_degeneration", name: "Macular Degeneration" },
      { id: "diabetic_retinopathy", name: "Diabetic Retinopathy" },
      { id: "dry_eye", name: "Dry Eye Syndrome" },
    ],
  },
  {
    id: "otolaryngology",
    name: "Otolaryngology (ENT)",
    description: "Ear, nose, and throat disorders",
    conditions: [
      { id: "hearing_loss", name: "Hearing Loss" },
      { id: "tinnitus", name: "Tinnitus" },
      { id: "sinusitis", name: "Sinusitis" },
      { id: "allergic_rhinitis", name: "Allergic Rhinitis" },
      { id: "vertigo", name: "Vertigo" },
      { id: "sleep_apnea_ent", name: "Sleep Apnea" },
      { id: "voice_disorder", name: "Voice Disorders" },
      { id: "ear_infection", name: "Ear Infections" },
    ],
  },
];

/**
 * Get specialty by ID
 */
export function getSpecialty(id: string): Specialty | undefined {
  return SPECIALTIES.find((s) => s.id === id);
}

/**
 * Get all specialty IDs
 */
export function getSpecialtyIds(): string[] {
  return SPECIALTIES.map((s) => s.id);
}

/**
 * Get all specialty names
 */
export function getSpecialtyNames(): string[] {
  return SPECIALTIES.map((s) => s.name);
}

/**
 * Get conditions for a specialty
 */
export function getConditionsForSpecialty(specialtyId: string): Condition[] {
  const specialty = getSpecialty(specialtyId);
  return specialty?.conditions || [];
}

/**
 * Search specialties by name
 */
export function searchSpecialties(query: string): Specialty[] {
  const lowerQuery = query.toLowerCase();
  return SPECIALTIES.filter(
    (s) =>
      s.name.toLowerCase().includes(lowerQuery) ||
      s.description.toLowerCase().includes(lowerQuery) ||
      s.conditions.some((c) => c.name.toLowerCase().includes(lowerQuery))
  );
}
