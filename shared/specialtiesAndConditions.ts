/**
 * Comprehensive Medical Specialties and Associated Conditions
 * Organized by specialty with telehealth and in-person support indicators
 */

export interface Condition {
  id: string;
  name: string;
  description?: string;
  supportsTelehealth: boolean;
  supportsInPerson: boolean;
}

export interface Specialty {
  id: string;
  name: string;
  description: string;
  category: "mental_health" | "general" | "specialist" | "surgical" | "diagnostic" | "therapeutic";
  supportsTelehealth: boolean;
  supportsInPerson: boolean;
  conditions: Condition[];
}

export const SPECIALTIES: Record<string, Specialty> = {
  // ── Mental Health ──────────────────────────────────────────────────────
  psychiatry: {
    id: "psychiatry",
    name: "Psychiatry",
    description: "Medical doctor specializing in mental health and psychiatric disorders",
    category: "mental_health",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "depression", name: "Depression", supportsTelehealth: true, supportsInPerson: true },
      { id: "anxiety", name: "Anxiety Disorders", supportsTelehealth: true, supportsInPerson: true },
      { id: "bipolar", name: "Bipolar Disorder", supportsTelehealth: true, supportsInPerson: true },
      { id: "schizophrenia", name: "Schizophrenia", supportsTelehealth: true, supportsInPerson: true },
      { id: "ptsd", name: "Post-Traumatic Stress Disorder (PTSD)", supportsTelehealth: true, supportsInPerson: true },
      { id: "ocd", name: "Obsessive-Compulsive Disorder (OCD)", supportsTelehealth: true, supportsInPerson: true },
      { id: "eating_disorder", name: "Eating Disorders", supportsTelehealth: true, supportsInPerson: true },
      { id: "substance_abuse", name: "Substance Use Disorders", supportsTelehealth: true, supportsInPerson: true },
      { id: "personality_disorder", name: "Personality Disorders", supportsTelehealth: true, supportsInPerson: true },
      { id: "adhd", name: "ADHD (Adult)", supportsTelehealth: true, supportsInPerson: true },
    ],
  },
  psychotherapy: {
    id: "psychotherapy",
    name: "Psychotherapy/Counseling",
    description: "Licensed therapist providing talk therapy and counseling services",
    category: "mental_health",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "anxiety_counseling", name: "Anxiety Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "depression_counseling", name: "Depression Support", supportsTelehealth: true, supportsInPerson: true },
      { id: "grief_counseling", name: "Grief Counseling", supportsTelehealth: true, supportsInPerson: true },
      { id: "relationship_therapy", name: "Relationship/Couples Therapy", supportsTelehealth: true, supportsInPerson: true },
      { id: "trauma_therapy", name: "Trauma Therapy", supportsTelehealth: true, supportsInPerson: true },
      { id: "cbt", name: "Cognitive Behavioral Therapy (CBT)", supportsTelehealth: true, supportsInPerson: true },
      { id: "family_therapy", name: "Family Therapy", supportsTelehealth: true, supportsInPerson: true },
      { id: "life_coaching", name: "Life Coaching", supportsTelehealth: true, supportsInPerson: true },
    ],
  },
  clinical_psychology: {
    id: "clinical_psychology",
    name: "Clinical Psychology",
    description: "Psychologist with clinical training in assessment and treatment",
    category: "mental_health",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "psychological_assessment", name: "Psychological Assessment", supportsTelehealth: false, supportsInPerson: true },
      { id: "behavioral_therapy", name: "Behavioral Therapy", supportsTelehealth: true, supportsInPerson: true },
      { id: "stress_management", name: "Stress Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "anger_management", name: "Anger Management", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── General Practice ───────────────────────────────────────────────────
  general_practice: {
    id: "general_practice",
    name: "General Practice / Family Medicine",
    description: "Primary care physician for general health and preventive care",
    category: "general",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "general_checkup", name: "General Health Checkup", supportsTelehealth: true, supportsInPerson: true },
      { id: "cold_flu", name: "Cold & Flu", supportsTelehealth: true, supportsInPerson: true },
      { id: "hypertension", name: "Hypertension Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "diabetes", name: "Diabetes Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "asthma", name: "Asthma Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "allergies", name: "Allergies", supportsTelehealth: true, supportsInPerson: true },
      { id: "preventive_care", name: "Preventive Care & Vaccinations", supportsTelehealth: true, supportsInPerson: true },
      { id: "chronic_disease", name: "Chronic Disease Management", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Cardiology ─────────────────────────────────────────────────────────
  cardiology: {
    id: "cardiology",
    name: "Cardiology",
    description: "Heart and cardiovascular system specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "heart_disease", name: "Heart Disease", supportsTelehealth: true, supportsInPerson: true },
      { id: "hypertension_cardio", name: "Hypertension", supportsTelehealth: true, supportsInPerson: true },
      { id: "arrhythmia", name: "Arrhythmia", supportsTelehealth: true, supportsInPerson: true },
      { id: "heart_failure", name: "Heart Failure", supportsTelehealth: true, supportsInPerson: true },
      { id: "coronary_artery", name: "Coronary Artery Disease", supportsTelehealth: true, supportsInPerson: true },
      { id: "valve_disease", name: "Valve Disease", supportsTelehealth: true, supportsInPerson: true },
      { id: "stroke_prevention", name: "Stroke Prevention", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Dermatology ────────────────────────────────────────────────────────
  dermatology: {
    id: "dermatology",
    name: "Dermatology",
    description: "Skin, hair, and nail specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "acne", name: "Acne", supportsTelehealth: true, supportsInPerson: true },
      { id: "eczema", name: "Eczema", supportsTelehealth: true, supportsInPerson: true },
      { id: "psoriasis", name: "Psoriasis", supportsTelehealth: true, supportsInPerson: true },
      { id: "skin_cancer", name: "Skin Cancer Screening", supportsTelehealth: false, supportsInPerson: true },
      { id: "warts", name: "Warts & Moles", supportsTelehealth: true, supportsInPerson: true },
      { id: "hair_loss", name: "Hair Loss", supportsTelehealth: true, supportsInPerson: true },
      { id: "fungal_infection", name: "Fungal Infections", supportsTelehealth: true, supportsInPerson: true },
      { id: "rosacea", name: "Rosacea", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Orthopedics ────────────────────────────────────────────────────────
  orthopedics: {
    id: "orthopedics",
    name: "Orthopedics",
    description: "Bone, joint, and muscle specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "back_pain", name: "Back Pain", supportsTelehealth: true, supportsInPerson: true },
      { id: "arthritis", name: "Arthritis", supportsTelehealth: true, supportsInPerson: true },
      { id: "knee_pain", name: "Knee Pain", supportsTelehealth: true, supportsInPerson: true },
      { id: "shoulder_pain", name: "Shoulder Pain", supportsTelehealth: true, supportsInPerson: true },
      { id: "fracture", name: "Fracture Care", supportsTelehealth: false, supportsInPerson: true },
      { id: "sports_injury", name: "Sports Injuries", supportsTelehealth: true, supportsInPerson: true },
      { id: "joint_replacement", name: "Joint Replacement Consultation", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Neurology ──────────────────────────────────────────────────────────
  neurology: {
    id: "neurology",
    name: "Neurology",
    description: "Brain and nervous system specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "headache", name: "Headache & Migraine", supportsTelehealth: true, supportsInPerson: true },
      { id: "epilepsy", name: "Epilepsy", supportsTelehealth: true, supportsInPerson: true },
      { id: "parkinson", name: "Parkinson's Disease", supportsTelehealth: true, supportsInPerson: true },
      { id: "alzheimer", name: "Alzheimer's Disease", supportsTelehealth: true, supportsInPerson: true },
      { id: "multiple_sclerosis", name: "Multiple Sclerosis", supportsTelehealth: true, supportsInPerson: true },
      { id: "stroke", name: "Stroke Recovery", supportsTelehealth: true, supportsInPerson: true },
      { id: "neuropathy", name: "Neuropathy", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Gastroenterology ───────────────────────────────────────────────────
  gastroenterology: {
    id: "gastroenterology",
    name: "Gastroenterology",
    description: "Digestive system specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "gerd", name: "GERD (Acid Reflux)", supportsTelehealth: true, supportsInPerson: true },
      { id: "ibs", name: "Irritable Bowel Syndrome (IBS)", supportsTelehealth: true, supportsInPerson: true },
      { id: "crohns", name: "Crohn's Disease", supportsTelehealth: true, supportsInPerson: true },
      { id: "ulcerative_colitis", name: "Ulcerative Colitis", supportsTelehealth: true, supportsInPerson: true },
      { id: "peptic_ulcer", name: "Peptic Ulcer", supportsTelehealth: true, supportsInPerson: true },
      { id: "hepatitis", name: "Hepatitis", supportsTelehealth: true, supportsInPerson: true },
      { id: "gallstones", name: "Gallstones", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Pulmonology ────────────────────────────────────────────────────────
  pulmonology: {
    id: "pulmonology",
    name: "Pulmonology",
    description: "Lung and respiratory system specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "asthma_pulm", name: "Asthma", supportsTelehealth: true, supportsInPerson: true },
      { id: "copd", name: "COPD (Chronic Obstructive Pulmonary Disease)", supportsTelehealth: true, supportsInPerson: true },
      { id: "pneumonia", name: "Pneumonia", supportsTelehealth: true, supportsInPerson: true },
      { id: "bronchitis", name: "Bronchitis", supportsTelehealth: true, supportsInPerson: true },
      { id: "sleep_apnea", name: "Sleep Apnea", supportsTelehealth: true, supportsInPerson: true },
      { id: "lung_cancer", name: "Lung Cancer Screening", supportsTelehealth: false, supportsInPerson: true },
      { id: "tuberculosis", name: "Tuberculosis", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Endocrinology ──────────────────────────────────────────────────────
  endocrinology: {
    id: "endocrinology",
    name: "Endocrinology",
    description: "Hormone and metabolic disorder specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "diabetes_endo", name: "Diabetes", supportsTelehealth: true, supportsInPerson: true },
      { id: "thyroid", name: "Thyroid Disorders", supportsTelehealth: true, supportsInPerson: true },
      { id: "obesity", name: "Obesity Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "hormonal_imbalance", name: "Hormonal Imbalance", supportsTelehealth: true, supportsInPerson: true },
      { id: "pcos", name: "PCOS (Polycystic Ovary Syndrome)", supportsTelehealth: true, supportsInPerson: true },
      { id: "menopause", name: "Menopause Management", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Nephrology ─────────────────────────────────────────────────────────
  nephrology: {
    id: "nephrology",
    name: "Nephrology",
    description: "Kidney and urinary system specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "kidney_disease", name: "Chronic Kidney Disease", supportsTelehealth: true, supportsInPerson: true },
      { id: "kidney_stones", name: "Kidney Stones", supportsTelehealth: true, supportsInPerson: true },
      { id: "uti", name: "Urinary Tract Infections", supportsTelehealth: true, supportsInPerson: true },
      { id: "dialysis", name: "Dialysis Management", supportsTelehealth: false, supportsInPerson: true },
      { id: "hypertension_kidney", name: "Hypertension (Kidney-Related)", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Rheumatology ───────────────────────────────────────────────────────
  rheumatology: {
    id: "rheumatology",
    name: "Rheumatology",
    description: "Autoimmune and inflammatory disease specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "rheumatoid_arthritis", name: "Rheumatoid Arthritis", supportsTelehealth: true, supportsInPerson: true },
      { id: "lupus", name: "Lupus", supportsTelehealth: true, supportsInPerson: true },
      { id: "gout", name: "Gout", supportsTelehealth: true, supportsInPerson: true },
      { id: "osteoporosis", name: "Osteoporosis", supportsTelehealth: true, supportsInPerson: true },
      { id: "scleroderma", name: "Scleroderma", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Oncology ───────────────────────────────────────────────────────────
  oncology: {
    id: "oncology",
    name: "Oncology",
    description: "Cancer specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "breast_cancer", name: "Breast Cancer", supportsTelehealth: true, supportsInPerson: true },
      { id: "lung_cancer_onc", name: "Lung Cancer", supportsTelehealth: true, supportsInPerson: true },
      { id: "colorectal_cancer", name: "Colorectal Cancer", supportsTelehealth: true, supportsInPerson: true },
      { id: "prostate_cancer", name: "Prostate Cancer", supportsTelehealth: true, supportsInPerson: true },
      { id: "leukemia", name: "Leukemia", supportsTelehealth: true, supportsInPerson: true },
      { id: "lymphoma", name: "Lymphoma", supportsTelehealth: true, supportsInPerson: true },
      { id: "cancer_screening", name: "Cancer Screening", supportsTelehealth: false, supportsInPerson: true },
    ],
  },

  // ── Urology ────────────────────────────────────────────────────────────
  urology: {
    id: "urology",
    name: "Urology",
    description: "Urinary and male reproductive system specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "erectile_dysfunction", name: "Erectile Dysfunction", supportsTelehealth: true, supportsInPerson: true },
      { id: "prostate_issues", name: "Prostate Issues", supportsTelehealth: true, supportsInPerson: true },
      { id: "urinary_incontinence", name: "Urinary Incontinence", supportsTelehealth: true, supportsInPerson: true },
      { id: "kidney_stones_urology", name: "Kidney Stones", supportsTelehealth: true, supportsInPerson: true },
      { id: "infertility", name: "Male Infertility", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Obstetrics & Gynecology ───────────────────────────────────────────
  obstetrics_gynecology: {
    id: "obstetrics_gynecology",
    name: "Obstetrics & Gynecology",
    description: "Women's reproductive health specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "pregnancy", name: "Pregnancy Care", supportsTelehealth: true, supportsInPerson: true },
      { id: "menstrual_disorder", name: "Menstrual Disorders", supportsTelehealth: true, supportsInPerson: true },
      { id: "endometriosis", name: "Endometriosis", supportsTelehealth: true, supportsInPerson: true },
      { id: "pcos_obgyn", name: "PCOS", supportsTelehealth: true, supportsInPerson: true },
      { id: "contraception", name: "Contraception Counseling", supportsTelehealth: true, supportsInPerson: true },
      { id: "infertility_female", name: "Female Infertility", supportsTelehealth: true, supportsInPerson: true },
      { id: "gynecological_cancer", name: "Gynecological Cancer Screening", supportsTelehealth: false, supportsInPerson: true },
    ],
  },

  // ── Pediatrics ─────────────────────────────────────────────────────────
  pediatrics: {
    id: "pediatrics",
    name: "Pediatrics",
    description: "Children's health specialist",
    category: "general",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "child_checkup", name: "Child Health Checkup", supportsTelehealth: true, supportsInPerson: true },
      { id: "vaccination", name: "Vaccination & Immunization", supportsTelehealth: true, supportsInPerson: true },
      { id: "childhood_asthma", name: "Childhood Asthma", supportsTelehealth: true, supportsInPerson: true },
      { id: "adhd_child", name: "ADHD (Children)", supportsTelehealth: true, supportsInPerson: true },
      { id: "developmental_delay", name: "Developmental Delay", supportsTelehealth: true, supportsInPerson: true },
      { id: "allergies_child", name: "Allergies (Children)", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Infectious Diseases ────────────────────────────────────────────────
  infectious_diseases: {
    id: "infectious_diseases",
    name: "Infectious Diseases",
    description: "Infection and disease specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "hiv_aids", name: "HIV/AIDS", supportsTelehealth: true, supportsInPerson: true },
      { id: "hepatitis_id", name: "Hepatitis", supportsTelehealth: true, supportsInPerson: true },
      { id: "tuberculosis_id", name: "Tuberculosis", supportsTelehealth: true, supportsInPerson: true },
      { id: "malaria", name: "Malaria", supportsTelehealth: true, supportsInPerson: true },
      { id: "covid19", name: "COVID-19", supportsTelehealth: true, supportsInPerson: true },
      { id: "std", name: "Sexually Transmitted Infections", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Immunology & Allergy ───────────────────────────────────────────────
  immunology_allergy: {
    id: "immunology_allergy",
    name: "Immunology & Allergy",
    description: "Immune system and allergy specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "allergic_rhinitis", name: "Allergic Rhinitis", supportsTelehealth: true, supportsInPerson: true },
      { id: "food_allergy", name: "Food Allergies", supportsTelehealth: true, supportsInPerson: true },
      { id: "anaphylaxis", name: "Anaphylaxis", supportsTelehealth: false, supportsInPerson: true },
      { id: "immunodeficiency", name: "Immunodeficiency", supportsTelehealth: true, supportsInPerson: true },
      { id: "autoimmune", name: "Autoimmune Disorders", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Otolaryngology ────────────────────────────────────────────────────
  otolaryngology: {
    id: "otolaryngology",
    name: "Otolaryngology (ENT)",
    description: "Ear, nose, and throat specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "hearing_loss", name: "Hearing Loss", supportsTelehealth: true, supportsInPerson: true },
      { id: "sinusitis", name: "Sinusitis", supportsTelehealth: true, supportsInPerson: true },
      { id: "vertigo", name: "Vertigo & Balance Disorders", supportsTelehealth: true, supportsInPerson: true },
      { id: "tinnitus", name: "Tinnitus", supportsTelehealth: true, supportsInPerson: true },
      { id: "voice_disorder", name: "Voice Disorders", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Ophthalmology ──────────────────────────────────────────────────────
  ophthalmology: {
    id: "ophthalmology",
    name: "Ophthalmology",
    description: "Eye and vision specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "myopia", name: "Myopia (Nearsightedness)", supportsTelehealth: true, supportsInPerson: true },
      { id: "hyperopia", name: "Hyperopia (Farsightedness)", supportsTelehealth: true, supportsInPerson: true },
      { id: "astigmatism", name: "Astigmatism", supportsTelehealth: true, supportsInPerson: true },
      { id: "cataracts", name: "Cataracts", supportsTelehealth: true, supportsInPerson: true },
      { id: "glaucoma", name: "Glaucoma", supportsTelehealth: true, supportsInPerson: true },
      { id: "diabetic_retinopathy", name: "Diabetic Retinopathy", supportsTelehealth: true, supportsInPerson: true },
      { id: "dry_eye", name: "Dry Eye Syndrome", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Dentistry ──────────────────────────────────────────────────────────
  dentistry: {
    id: "dentistry",
    name: "Dentistry",
    description: "Dental health specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "cavity", name: "Cavity & Decay", supportsTelehealth: false, supportsInPerson: true },
      { id: "gum_disease", name: "Gum Disease", supportsTelehealth: false, supportsInPerson: true },
      { id: "tooth_pain", name: "Tooth Pain", supportsTelehealth: true, supportsInPerson: true },
      { id: "teeth_cleaning", name: "Teeth Cleaning & Prophylaxis", supportsTelehealth: false, supportsInPerson: true },
      { id: "orthodontics", name: "Orthodontics", supportsTelehealth: false, supportsInPerson: true },
      { id: "dental_implants", name: "Dental Implants", supportsTelehealth: false, supportsInPerson: true },
    ],
  },

  // ── Physical Therapy & Rehabilitation ──────────────────────────────────
  physical_therapy: {
    id: "physical_therapy",
    name: "Physical Therapy & Rehabilitation",
    description: "Movement and rehabilitation specialist",
    category: "therapeutic",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "post_surgery_rehab", name: "Post-Surgery Rehabilitation", supportsTelehealth: true, supportsInPerson: true },
      { id: "sports_injury_pt", name: "Sports Injury Rehabilitation", supportsTelehealth: true, supportsInPerson: true },
      { id: "stroke_rehab", name: "Stroke Rehabilitation", supportsTelehealth: true, supportsInPerson: true },
      { id: "mobility_issues", name: "Mobility Issues", supportsTelehealth: true, supportsInPerson: true },
      { id: "pain_management_pt", name: "Pain Management", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Nutrition & Dietetics ──────────────────────────────────────────────
  nutrition: {
    id: "nutrition",
    name: "Nutrition & Dietetics",
    description: "Nutritionist and dietary specialist",
    category: "therapeutic",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "weight_management", name: "Weight Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "diabetes_nutrition", name: "Diabetes Nutrition", supportsTelehealth: true, supportsInPerson: true },
      { id: "heart_health_nutrition", name: "Heart Health Nutrition", supportsTelehealth: true, supportsInPerson: true },
      { id: "sports_nutrition", name: "Sports Nutrition", supportsTelehealth: true, supportsInPerson: true },
      { id: "food_allergy_nutrition", name: "Food Allergy Management", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Speech Therapy ────────────────────────────────────────────────────
  speech_therapy: {
    id: "speech_therapy",
    name: "Speech Therapy",
    description: "Speech and language specialist",
    category: "therapeutic",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "speech_delay", name: "Speech Delay", supportsTelehealth: true, supportsInPerson: true },
      { id: "stuttering", name: "Stuttering", supportsTelehealth: true, supportsInPerson: true },
      { id: "voice_therapy", name: "Voice Therapy", supportsTelehealth: true, supportsInPerson: true },
      { id: "swallowing_disorder", name: "Swallowing Disorders", supportsTelehealth: true, supportsInPerson: true },
      { id: "language_disorder", name: "Language Disorders", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Occupational Therapy ───────────────────────────────────────────────
  occupational_therapy: {
    id: "occupational_therapy",
    name: "Occupational Therapy",
    description: "Daily living and functional specialist",
    category: "therapeutic",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "ot_stroke", name: "Stroke Recovery", supportsTelehealth: true, supportsInPerson: true },
      { id: "ot_arthritis", name: "Arthritis Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "ot_autism", name: "Autism Support", supportsTelehealth: true, supportsInPerson: true },
      { id: "ot_injury", name: "Injury Recovery", supportsTelehealth: true, supportsInPerson: true },
      { id: "ot_elderly", name: "Elderly Care & Independence", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Nursing ────────────────────────────────────────────────────────────
  nursing: {
    id: "nursing",
    name: "Nursing Care",
    description: "Registered nurse providing clinical care",
    category: "general",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "wound_care", name: "Wound Care", supportsTelehealth: true, supportsInPerson: true },
      { id: "medication_management", name: "Medication Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "chronic_disease_nursing", name: "Chronic Disease Nursing", supportsTelehealth: true, supportsInPerson: true },
      { id: "post_op_care", name: "Post-Operative Care", supportsTelehealth: true, supportsInPerson: true },
      { id: "health_education", name: "Health Education", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Clinical Officer ───────────────────────────────────────────────────
  clinical_officer: {
    id: "clinical_officer",
    name: "Clinical Officer",
    description: "Mid-level healthcare provider",
    category: "general",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "basic_health", name: "Basic Health Services", supportsTelehealth: true, supportsInPerson: true },
      { id: "minor_injuries", name: "Minor Injuries", supportsTelehealth: true, supportsInPerson: true },
      { id: "basic_diagnostics", name: "Basic Diagnostics", supportsTelehealth: false, supportsInPerson: true },
      { id: "health_screening", name: "Health Screening", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Geriatrics ─────────────────────────────────────────────────────────
  geriatrics: {
    id: "geriatrics",
    name: "Geriatrics",
    description: "Elderly care specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "elderly_care", name: "Elderly Care Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "dementia_care", name: "Dementia Care", supportsTelehealth: true, supportsInPerson: true },
      { id: "fall_prevention", name: "Fall Prevention", supportsTelehealth: true, supportsInPerson: true },
      { id: "polypharmacy", name: "Polypharmacy Management", supportsTelehealth: true, supportsInPerson: true },
      { id: "elderly_depression", name: "Elderly Depression", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Sports Medicine ────────────────────────────────────────────────────
  sports_medicine: {
    id: "sports_medicine",
    name: "Sports Medicine",
    description: "Athletic injury and performance specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "sports_injury_sm", name: "Sports Injuries", supportsTelehealth: true, supportsInPerson: true },
      { id: "performance_enhancement", name: "Performance Enhancement", supportsTelehealth: true, supportsInPerson: true },
      { id: "injury_prevention", name: "Injury Prevention", supportsTelehealth: true, supportsInPerson: true },
      { id: "concussion", name: "Concussion Management", supportsTelehealth: true, supportsInPerson: true },
    ],
  },

  // ── Occupational Health ────────────────────────────────────────────────
  occupational_health: {
    id: "occupational_health",
    name: "Occupational Health",
    description: "Workplace health and safety specialist",
    category: "specialist",
    supportsTelehealth: true,
    supportsInPerson: true,
    conditions: [
      { id: "workplace_injury", name: "Workplace Injury", supportsTelehealth: true, supportsInPerson: true },
      { id: "occupational_disease", name: "Occupational Disease", supportsTelehealth: true, supportsInPerson: true },
      { id: "ergonomics", name: "Ergonomics Assessment", supportsTelehealth: true, supportsInPerson: true },
      { id: "occupational_health_screening", name: "Health Screening", supportsTelehealth: true, supportsInPerson: true },
    ],
  },
};

export const SPECIALTY_LIST = Object.values(SPECIALTIES);

export const SPECIALTY_CATEGORIES = {
  mental_health: "Mental Health",
  general: "General Practice",
  specialist: "Specialist",
  surgical: "Surgical",
  diagnostic: "Diagnostic",
  therapeutic: "Therapeutic",
};

/**
 * Get all conditions for a specialty
 */
export function getConditionsForSpecialty(specialtyId: string): Condition[] {
  const specialty = SPECIALTIES[specialtyId];
  return specialty?.conditions ?? [];
}

/**
 * Get all specialties in a category
 */
export function getSpecialtiesByCategory(category: string): Specialty[] {
  return SPECIALTY_LIST.filter((s) => s.category === category);
}

/**
 * Get specialties that support telehealth
 */
export function getTelehealthSpecialties(): Specialty[] {
  return SPECIALTY_LIST.filter((s) => s.supportsTelehealth);
}

/**
 * Get specialties that support in-person visits
 */
export function getInPersonSpecialties(): Specialty[] {
  return SPECIALTY_LIST.filter((s) => s.supportsInPerson);
}
