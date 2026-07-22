/**
 * Comprehensive list of mental health conditions / specialization areas
 * used across the AFYA platform for dropdowns and filters.
 */
export const MENTAL_HEALTH_CONDITIONS = [
  // Mood Disorders
  "Depression",
  "Bipolar Disorder",
  "Cyclothymia",
  "Persistent Depressive Disorder (Dysthymia)",
  "Seasonal Affective Disorder (SAD)",
  "Premenstrual Dysphoric Disorder (PMDD)",

  // Anxiety Disorders
  "Generalized Anxiety Disorder (GAD)",
  "Panic Disorder",
  "Social Anxiety Disorder",
  "Specific Phobias",
  "Agoraphobia",
  "Separation Anxiety Disorder",

  // Trauma & Stress-Related
  "Post-Traumatic Stress Disorder (PTSD)",
  "Acute Stress Disorder",
  "Adjustment Disorder",
  "Complex PTSD (C-PTSD)",
  "Childhood Trauma",
  "Grief & Bereavement",

  // Obsessive-Compulsive & Related
  "Obsessive-Compulsive Disorder (OCD)",
  "Body Dysmorphic Disorder",
  "Hoarding Disorder",
  "Trichotillomania",
  "Excoriation Disorder",

  // Psychotic Disorders
  "Schizophrenia",
  "Schizoaffective Disorder",
  "Delusional Disorder",
  "Brief Psychotic Disorder",
  "Psychosis",

  // Neurodevelopmental
  "ADHD (Attention-Deficit/Hyperactivity Disorder)",
  "Autism Spectrum Disorder (ASD)",
  "Learning Disabilities",
  "Intellectual Disability",
  "Tourette Syndrome",

  // Personality Disorders
  "Borderline Personality Disorder (BPD)",
  "Narcissistic Personality Disorder",
  "Antisocial Personality Disorder",
  "Avoidant Personality Disorder",
  "Dependent Personality Disorder",
  "Obsessive-Compulsive Personality Disorder (OCPD)",
  "Histrionic Personality Disorder",
  "Paranoid Personality Disorder",
  "Schizoid Personality Disorder",

  // Eating Disorders
  "Anorexia Nervosa",
  "Bulimia Nervosa",
  "Binge Eating Disorder",
  "Avoidant/Restrictive Food Intake Disorder (ARFID)",
  "Orthorexia",

  // Substance Use & Addiction
  "Alcohol Use Disorder",
  "Drug Addiction & Substance Abuse",
  "Gambling Disorder",
  "Internet & Gaming Addiction",
  "Nicotine Dependence",

  // Sleep Disorders
  "Insomnia",
  "Sleep Apnea",
  "Narcolepsy",
  "Nightmare Disorder",
  "Restless Leg Syndrome",

  // Somatic & Dissociative
  "Somatic Symptom Disorder",
  "Illness Anxiety Disorder (Hypochondria)",
  "Dissociative Identity Disorder (DID)",
  "Depersonalization/Derealization Disorder",
  "Conversion Disorder",

  // Relationship & Life Issues
  "Relationship & Couples Issues",
  "Family Conflict",
  "Divorce & Separation",
  "Parenting Challenges",
  "Work-Related Stress & Burnout",
  "Career & Life Transitions",
  "Self-Esteem & Confidence",
  "Loneliness & Social Isolation",
  "Anger Management",
  "Emotional Regulation",

  // Child & Adolescent
  "Child & Adolescent Mental Health",
  "School Refusal",
  "Conduct Disorder",
  "Oppositional Defiant Disorder (ODD)",

  // Geriatric
  "Dementia & Cognitive Decline",
  "Late-Life Depression",
  "Caregiver Burnout",

  // Other
  "Chronic Pain & Mental Health",
  "Chronic Illness & Mental Health",
  "LGBTQ+ Mental Health",
  "Cultural & Identity Issues",
  "Spiritual & Existential Concerns",
  "Men's Mental Health",
  "Women's Mental Health",
  "Perinatal & Postpartum Mental Health",
] as const;

export type MentalHealthCondition = (typeof MENTAL_HEALTH_CONDITIONS)[number];
