import {
  boolean,
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

// ─── Users ────────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).unique(),
  passwordHash: varchar("passwordHash", { length: 255 }),
  name: text("name"),
  email: varchar("email", { length: 320 }).unique(),
  phone: varchar("phone", { length: 32 }),
  loginMethod: mysqlEnum("loginMethod", ["oauth", "email", "phone"]).default("email"),
  role: mysqlEnum("role", ["user", "admin", "psychiatrist"]).default("user").notNull(),
  avatarUrl: text("avatarUrl"),
  dateOfBirth: varchar("dateOfBirth", { length: 16 }),
  gender: mysqlEnum("gender", ["male", "female", "other", "prefer_not_to_say"]),
  bio: text("bio"),
  emergencyContact: text("emergencyContact"),
  medicalHistory: text("medicalHistory"),
  emailVerified: boolean("emailVerified").default(false).notNull(),
  emailVerifiedAt: timestamp("emailVerifiedAt"),
  isSuspended: boolean("isSuspended").default(false),
  suspendedAt: timestamp("suspendedAt"),
  suspensionReason: text("suspensionReason"),
  suspensionScheduledFor: timestamp("suspensionScheduledFor"),
  suspendedBy: int("suspendedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── Admin Accounts ───────────────────────────────────────────────────────────
export const adminAccounts = mysqlTable("admin_accounts", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  username: varchar("username", { length: 64 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  createdBy: int("createdBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AdminAccount = typeof adminAccounts.$inferSelect;
export type InsertAdminAccount = typeof adminAccounts.$inferInsert;

// ─── Provider Documents ───────────────────────────────────────────────────────
export const providerDocuments = mysqlTable("provider_documents", {
  id: int("id").autoincrement().primaryKey(),
  providerId: int("providerId").notNull(),
  documentType: mysqlEnum("documentType", ["id_card", "license", "certification", "other"]).notNull(),
  fileName: varchar("fileName", { length: 255 }).notNull(),
  fileUrl: text("fileUrl").notNull(),
  status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
  rejectionReason: text("rejectionReason"),
  uploadedAt: timestamp("uploadedAt").defaultNow().notNull(),
  approvedAt: timestamp("approvedAt"),
  approvedBy: int("approvedBy"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProviderDocument = typeof providerDocuments.$inferSelect;
export type InsertProviderDocument = typeof providerDocuments.$inferInsert;

// ─── Psychiatrist Profiles ────────────────────────────────────────────────────
export const psychiatrists = mysqlTable("psychiatrists", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  bio: text("bio"),
  photoUrl: text("photoUrl"),
  licenseNumber: varchar("licenseNumber", { length: 64 }),
  yearsOfExperience: int("yearsOfExperience"),
  sessionFeeKes: decimal("sessionFeeKes", { precision: 10, scale: 2 }),
  sessionFeeUsd: decimal("sessionFeeUsd", { precision: 10, scale: 2 }),
  sessionDurationMinutes: int("sessionDurationMinutes").default(60),
  languages: text("languages"), // JSON array
  location: varchar("location", { length: 128 }),
  providerType: mysqlEnum("providerType", ["psychiatrist", "psychologist", "clinical_officer", "therapist", "nurse", "cna", "physical_therapist", "occupational_therapist", "nurse_aid", "general_practitioner", "cardiologist", "dermatologist", "orthopedic_surgeon", "neurologist", "gastroenterologist", "pulmonologist", "endocrinologist", "nephrologist", "rheumatologist", "oncologist", "urologist", "obgyn", "pediatrician", "infectious_disease_specialist", "immunologist", "ent_specialist", "ophthalmologist", "dentist", "nutritionist", "speech_therapist", "occupational_therapist_specialist", "geriatrician", "sports_medicine_specialist", "occupational_health_specialist"]).default("psychiatrist").notNull(),
  primarySpecialty: varchar("primarySpecialty", { length: 128 }), // ID from specialtiesAndConditions
  serviceOfferings: text("serviceOfferings"), // JSON array of service offering values
  patientAgeGroups: mysqlEnum("patientAgeGroups", ["adults", "children", "both"]).default("both").notNull(),
  approvalStatus: mysqlEnum("approvalStatus", ["pending", "approved", "rejected"]).default("pending").notNull(),
  approvalNote: text("approvalNote"),
  isAvailableOnline: boolean("isAvailableOnline").default(true),
  isAvailableInPerson: boolean("isAvailableInPerson").default(false),
  visitMode: mysqlEnum("visitMode", ["telehealth_only", "in_person_only", "both"]).default("both").notNull(),
  isNonEmergencyOnly: boolean("isNonEmergencyOnly").default(true),
  videoCallLink: text("videoCallLink"),
  inPersonAddress: text("inPersonAddress"), // Full address for in-person visits
  rating: decimal("rating", { precision: 3, scale: 2 }).default("0.00"),
  reviewCount: int("reviewCount").default(0),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  timeZone: varchar("timeZone", { length: 64 }).default("UTC"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Psychiatrist = typeof psychiatrists.$inferSelect;
export type InsertPsychiatrist = typeof psychiatrists.$inferInsert;

// ─── Specializations ──────────────────────────────────────────────────────────
export const specializations = mysqlTable("specializations", {
  id: int("id").autoincrement().primaryKey(),
  name: varchar("name", { length: 128 }).notNull().unique(),
});

export const psychiatristSpecializations = mysqlTable("psychiatrist_specializations", {
  id: int("id").autoincrement().primaryKey(),
  psychiatristId: int("psychiatristId").notNull(),
  specializationId: int("specializationId").notNull(),
});

// ─── Credentials ──────────────────────────────────────────────────────────────
export const credentials = mysqlTable("credentials", {
  id: int("id").autoincrement().primaryKey(),
  psychiatristId: int("psychiatristId").notNull(),
  title: varchar("title", { length: 128 }).notNull(),
  institution: varchar("institution", { length: 128 }),
  year: int("year"),
  documentUrl: text("documentUrl"),
});

// ─── Availability Slots ───────────────────────────────────────────────────────
export const availabilitySlots = mysqlTable("availability_slots", {
  id: int("id").autoincrement().primaryKey(),
  psychiatristId: int("psychiatristId").notNull(),
  dayOfWeek: int("dayOfWeek").notNull(), // 0=Sun, 1=Mon ... 6=Sat
  startTime: varchar("startTime", { length: 8 }).notNull(), // "09:00"
  endTime: varchar("endTime", { length: 8 }).notNull(),     // "10:00"
  isActive: boolean("isActive").default(true),
});

export type AvailabilitySlot = typeof availabilitySlots.$inferSelect;

// ─── Appointments ─────────────────────────────────────────────────────────────
export const appointments = mysqlTable("appointments", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  psychiatristId: int("psychiatristId").notNull(),
  scheduledAt: timestamp("scheduledAt").notNull(),
  durationMinutes: int("durationMinutes").default(60),
  type: mysqlEnum("type", ["video", "in_person"]).default("video").notNull(),
  status: mysqlEnum("status", ["pending", "pending_payment", "confirmed", "cancelled", "completed", "no_show"]).default("pending_payment").notNull(),
  sessionLink: text("sessionLink"),
  patientNotes: text("patientNotes"),
  psychiatristNotes: text("psychiatristNotes"),
  cancellationReason: text("cancellationReason"),
  feeKes: decimal("feeKes", { precision: 10, scale: 2 }),
  feeUsd: decimal("feeUsd", { precision: 10, scale: 2 }),
  originalScheduledAt: timestamp("originalScheduledAt"),
  rescheduleCount: int("rescheduleCount").default(0),
  lastRescheduleAt: timestamp("lastRescheduleAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;

// ─── Payments ─────────────────────────────────────────────────────────────────
export const payments = mysqlTable("payments", {
  id: int("id").autoincrement().primaryKey(),
  appointmentId: int("appointmentId").notNull(),
  patientId: int("patientId").notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  currency: varchar("currency", { length: 8 }).default("KES").notNull(),
  method: mysqlEnum("method", ["mpesa", "card", "bank_transfer"]).notNull(),
  status: mysqlEnum("status", ["pending", "completed", "failed", "refunded"]).default("pending").notNull(),
  transactionRef: varchar("transactionRef", { length: 128 }),
  mpesaPhone: varchar("mpesaPhone", { length: 32 }),
  cardLast4: varchar("cardLast4", { length: 4 }),
  bankRef: varchar("bankRef", { length: 128 }),
  paidAt: timestamp("paidAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

// ─── Reviews ──────────────────────────────────────────────────────────────────
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  appointmentId: int("appointmentId").notNull().unique(),
  patientId: int("patientId").notNull(),
  psychiatristId: int("psychiatristId").notNull(),
  rating: int("rating").notNull(), // 1-5
  comment: text("comment"),
  isAnonymous: boolean("isAnonymous").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

// ─── Notifications ────────────────────────────────────────────────────────────
export const notifications = mysqlTable("notifications", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: varchar("type", { length: 64 }).notNull(),
  title: varchar("title", { length: 256 }).notNull(),
  message: text("message").notNull(),
  isRead: boolean("isRead").default(false),
  relatedId: int("relatedId"), // appointmentId or psychiatristId
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Notification = typeof notifications.$inferSelect;

// ─── AI Match Sessions ────────────────────────────────────────────────────────
export const aiMatchSessions = mysqlTable("ai_match_sessions", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  symptoms: text("symptoms").notNull(),
  preferences: text("preferences"),
  recommendations: text("recommendations"), // JSON array of psychiatrist IDs with reasons
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

// ─── Patient Intake Forms ─────────────────────────────────────────────────────
export const intakeForms = mysqlTable("intake_forms", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(), // one intake form per patient
  // Personal Info
  fullName: varchar("fullName", { length: 256 }),
  dateOfBirth: varchar("dateOfBirth", { length: 16 }),
  gender: mysqlEnum("gender", ["male", "female", "other", "prefer_not_to_say"]),
  phone: varchar("phone", { length: 32 }),
  email: varchar("email", { length: 320 }),
  address: text("address"),
  county: varchar("county", { length: 64 }),
  // Emergency Contact
  emergencyName: varchar("emergencyName", { length: 256 }),
  emergencyRelationship: varchar("emergencyRelationship", { length: 64 }),
  emergencyPhone: varchar("emergencyPhone", { length: 32 }),
  // Health History
  primaryConcern: text("primaryConcern"),
  currentSymptoms: text("currentSymptoms"), // JSON array
  symptomDuration: varchar("symptomDuration", { length: 64 }),
  previousTherapy: boolean("previousTherapy").default(false),
  previousTherapyDetails: text("previousTherapyDetails"),
  currentMedications: text("currentMedications"),
  allergies: text("allergies"),
  medicalConditions: text("medicalConditions"), // JSON array
  substanceUse: mysqlEnum("substanceUse", ["none", "alcohol", "tobacco", "recreational_drugs", "multiple"]).default("none"),
  suicidalThoughts: boolean("suicidalThoughts").default(false),
  // Insurance
  hasInsurance: boolean("hasInsurance").default(false),
  insuranceProvider: varchar("insuranceProvider", { length: 128 }),
  insuranceMemberNumber: varchar("insuranceMemberNumber", { length: 64 }),
  insurancePolicyHolder: varchar("insurancePolicyHolder", { length: 256 }),
  // Service Preferences
  preferredProviderType: varchar("preferredProviderType", { length: 64 }),
  preferredSessionType: mysqlEnum("preferredSessionType", ["video", "in_person", "either"]).default("either"),
  preferredLanguage: varchar("preferredLanguage", { length: 64 }).default("English"),
  servicesNeeded: text("servicesNeeded"), // JSON array
  // Consent
  consentToTreatment: boolean("consentToTreatment").default(false),
  consentToPrivacyPolicy: boolean("consentToPrivacyPolicy").default(false),
  consentToTelehealth: boolean("consentToTelehealth").default(false),
  signature: text("signature"), // base64 or typed name
  completedAt: timestamp("completedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type IntakeForm = typeof intakeForms.$inferSelect;
export type InsertIntakeForm = typeof intakeForms.$inferInsert;

// ─── Referrals ────────────────────────────────────────────────────────────────
export const referrals = mysqlTable("referrals", {
  id: int("id").autoincrement().primaryKey(),
  referrerId: int("referrerId").notNull(), // Provider who made the referral
  referredUserId: int("referredUserId").notNull(), // Patient/user who was referred
  referralFeeKes: decimal("referralFeeKes", { precision: 10, scale: 2 }).default("500.00"), // Default referral fee
  referralFeeUsd: decimal("referralFeeUsd", { precision: 10, scale: 2 }).default("3.50"), // Default referral fee in USD
  status: mysqlEnum("status", ["pending", "completed", "cancelled"]).default("pending").notNull(), // pending: user registered, completed: user booked appointment, cancelled: referral expired
  appointmentId: int("appointmentId"), // Appointment ID if referral resulted in booking
  referralCode: varchar("referralCode", { length: 32 }).unique(), // Unique code for tracking
  expiresAt: timestamp("expiresAt"), // Referral link expiration date
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Referral = typeof referrals.$inferSelect;
export type InsertReferral = typeof referrals.$inferInsert;

// ─── Password Reset Tokens ────────────────────────────────────────────────────
export const passwordResetTokens = mysqlTable("password_reset_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  used: boolean("used").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = typeof passwordResetTokens.$inferInsert;

// ─── Email Verification Tokens ────────────────────────────────────────────────
export const emailVerificationTokens = mysqlTable("email_verification_tokens", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  token: varchar("token", { length: 255 }).notNull().unique(),
  email: varchar("email", { length: 320 }).notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  verified: boolean("verified").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type EmailVerificationToken = typeof emailVerificationTokens.$inferSelect;
export type InsertEmailVerificationToken = typeof emailVerificationTokens.$inferInsert;

// ─── Treatment Plans ──────────────────────────────────────────────────────────
export const treatmentPlans = mysqlTable("treatment_plans", {
  id: int("id").autoincrement().primaryKey(),
  appointmentId: int("appointmentId").notNull(),
  psychiatristId: int("psychiatristId").notNull(),
  patientId: int("patientId").notNull(),
  diagnosis: text("diagnosis"),
  treatmentApproach: text("treatmentApproach"),
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TreatmentPlan = typeof treatmentPlans.$inferSelect;
export type InsertTreatmentPlan = typeof treatmentPlans.$inferInsert;

// ─── Treatment Plan Goals ─────────────────────────────────────────────────────
export const treatmentPlanGoals = mysqlTable("treatment_plan_goals", {
  id: int("id").autoincrement().primaryKey(),
  treatmentPlanId: int("treatmentPlanId").notNull(),
  goalType: mysqlEnum("goalType", ["short_term", "long_term"]).notNull(),
  goal: text("goal").notNull(),
  targetDate: timestamp("targetDate"),
  status: mysqlEnum("status", ["not_started", "in_progress", "completed", "on_hold"]).default("not_started").notNull(),
  progress: int("progress").default(0), // 0-100 percentage
  notes: text("notes"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type TreatmentPlanGoal = typeof treatmentPlanGoals.$inferSelect;
export type InsertTreatmentPlanGoal = typeof treatmentPlanGoals.$inferInsert;


// ─── Appointment Reminders ────────────────────────────────────────────────────
export const appointmentReminders = mysqlTable("appointment_reminders", {
  id: int("id").autoincrement().primaryKey(),
  appointmentId: int("appointmentId").notNull(),
  patientId: int("patientId").notNull(),
  reminderType: mysqlEnum("reminderType", ["24_hours", "1_hour", "custom"]).default("24_hours").notNull(),
  scheduledFor: timestamp("scheduledFor").notNull(),
  status: mysqlEnum("status", ["pending", "sent", "failed", "cancelled"]).default("pending").notNull(),
  sentAt: timestamp("sentAt"),
  failureReason: text("failureReason"),
  retryCount: int("retryCount").default(0),
  lastRetryAt: timestamp("lastRetryAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type AppointmentReminder = typeof appointmentReminders.$inferSelect;
export type InsertAppointmentReminder = typeof appointmentReminders.$inferInsert;


// ─── Favorite Providers ───────────────────────────────────────────────────────
export const favoriteProviders = mysqlTable("favorite_providers", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  psychiatristId: int("psychiatristId").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type FavoriteProvider = typeof favoriteProviders.$inferSelect;
export type InsertFavoriteProvider = typeof favoriteProviders.$inferInsert;

// ─── Provider Reviews ──────────────────────────────────────────────────────────
export const providerReviews = mysqlTable("provider_reviews", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  psychiatristId: int("psychiatristId").notNull(),
  appointmentId: int("appointmentId"),
  
  // Multi-factor ratings (1-5 scale)
  communicationRating: int("communicationRating").notNull(), // How well they listen and explain
  expertiseRating: int("expertiseRating").notNull(), // Knowledge and competence
  availabilityRating: int("availabilityRating").notNull(), // Punctuality and responsiveness
  professionalismRating: int("professionalismRating").notNull(), // Conduct and ethics
  valueForMoneyRating: int("valueForMoneyRating").notNull(), // Cost-effectiveness
  
  // Calculated overall rating (average of above)
  overallRating: decimal("overallRating", { precision: 3, scale: 2 }).notNull(),
  
  // Calculated grade (A+, A, B+, B, C, D, F)
  grade: mysqlEnum("grade", ["A+", "A", "B+", "B", "C", "D", "F"]).notNull(),
  
  // Review content
  title: varchar("title", { length: 100 }),
  comment: text("comment"),
  
  // Moderation
  isVerified: boolean("isVerified").default(false), // Verified appointment
  isFlagged: boolean("isFlagged").default(false),
  flagReason: text("flagReason"),
  isApproved: boolean("isApproved").default(true),
  
  // Engagement
  helpfulCount: int("helpfulCount").default(0),
  unhelpfulCount: int("unhelpfulCount").default(0),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProviderReview = typeof providerReviews.$inferSelect;
export type InsertProviderReview = typeof providerReviews.$inferInsert;


// ─── Labs ──────────────────────────────────────────────────────────────────────
export const labs = mysqlTable("labs", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  psychiatristId: int("psychiatristId").notNull(),
  appointmentId: int("appointmentId"),
  
  // Lab details
  labName: varchar("labName", { length: 255 }).notNull(), // e.g., "Blood Test", "X-Ray"
  labType: mysqlEnum("labType", [
    "blood_test",
    "urine_test",
    "imaging",
    "ecg",
    "ultrasound",
    "ct_scan",
    "mri",
    "pathology",
    "other",
  ]).notNull(),
  
  // Results
  results: text("results"), // JSON with lab results
  normalRange: text("normalRange"), // Normal values for reference
  status: mysqlEnum("status", ["pending", "completed", "abnormal"]).default("pending"),
  
  // Files
  reportUrl: text("reportUrl"), // URL to lab report PDF/image
  fileKey: varchar("fileKey", { length: 255 }), // Storage key for file
  
  // Metadata
  testDate: timestamp("testDate"),
  resultDate: timestamp("resultDate"),
  notes: text("notes"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Lab = typeof labs.$inferSelect;
export type InsertLab = typeof labs.$inferInsert;

// ─── Prescriptions ────────────────────────────────────────────────────────────
export const prescriptions = mysqlTable("prescriptions", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  psychiatristId: int("psychiatristId").notNull(),
  appointmentId: int("appointmentId"),
  
  // Medication details
  medicationName: varchar("medicationName", { length: 255 }).notNull(),
  dosage: varchar("dosage", { length: 100 }).notNull(), // e.g., "500mg"
  frequency: varchar("frequency", { length: 100 }).notNull(), // e.g., "3 times daily"
  duration: varchar("duration", { length: 100 }).notNull(), // e.g., "7 days", "30 days"
  
  // Prescription details
  instructions: text("instructions"), // Special instructions
  refills: int("refills").default(0), // Number of refills allowed
  status: mysqlEnum("status", ["active", "completed", "cancelled"]).default("active"),
  
  // Files
  prescriptionUrl: text("prescriptionUrl"), // URL to prescription PDF
  fileKey: varchar("fileKey", { length: 255 }), // Storage key for file
  
  // Metadata
  issuedDate: timestamp("issuedDate").defaultNow(),
  expiryDate: timestamp("expiryDate"),
  notes: text("notes"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = typeof prescriptions.$inferInsert;

// ─── Pharmacies ───────────────────────────────────────────────────────────────
export const pharmacies = mysqlTable("pharmacies", {
  id: int("id").autoincrement().primaryKey(),
  
  // Basic info
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }),
  website: varchar("website", { length: 255 }),
  
  // Location
  address: text("address").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  region: varchar("region", { length: 100 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  
  // Operating hours
  operatingHours: text("operatingHours"), // JSON with hours
  
  // Services
  services: text("services"), // JSON array of services offered
  acceptedPaymentMethods: text("acceptedPaymentMethods"), // JSON array
  
  // Ratings
  averageRating: decimal("averageRating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: int("reviewCount").default(0),
  
  // Status
  isVerified: boolean("isVerified").default(false),
  isActive: boolean("isActive").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Pharmacy = typeof pharmacies.$inferSelect;
export type InsertPharmacy = typeof pharmacies.$inferInsert;

// ─── Clinics ──────────────────────────────────────────────────────────────────
export const clinics = mysqlTable("clinics", {
  id: int("id").autoincrement().primaryKey(),
  
  // Basic info
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  phone: varchar("phone", { length: 32 }).notNull(),
  email: varchar("email", { length: 320 }),
  website: varchar("website", { length: 255 }),
  
  // Location
  address: text("address").notNull(),
  city: varchar("city", { length: 100 }).notNull(),
  region: varchar("region", { length: 100 }),
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  
  // Operating hours
  operatingHours: text("operatingHours"), // JSON with hours
  
  // Services and specialties
  services: text("services"), // JSON array of services
  specialties: text("specialties"), // JSON array of specialties
  acceptedInsurance: text("acceptedInsurance"), // JSON array
  
  // Facilities
  hasEmergency: boolean("hasEmergency").default(false),
  hasLab: boolean("hasLab").default(false),
  hasImaging: boolean("hasImaging").default(false),
  hasPharmacy: boolean("hasPharmacy").default(false),
  
  // Ratings
  averageRating: decimal("averageRating", { precision: 3, scale: 2 }).default("0"),
  reviewCount: int("reviewCount").default(0),
  
  // Status
  isVerified: boolean("isVerified").default(false),
  isActive: boolean("isActive").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Clinic = typeof clinics.$inferSelect;
export type InsertClinic = typeof clinics.$inferInsert;

// ─── Pharmacy Reviews ─────────────────────────────────────────────────────────
export const pharmacyReviews = mysqlTable("pharmacy_reviews", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  pharmacyId: int("pharmacyId").notNull(),
  
  rating: int("rating").notNull(), // 1-5
  title: varchar("title", { length: 100 }),
  comment: text("comment"),
  
  isVerified: boolean("isVerified").default(false),
  isApproved: boolean("isApproved").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type PharmacyReview = typeof pharmacyReviews.$inferSelect;
export type InsertPharmacyReview = typeof pharmacyReviews.$inferInsert;

// ─── Clinic Reviews ───────────────────────────────────────────────────────────
export const clinicReviews = mysqlTable("clinic_reviews", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  clinicId: int("clinicId").notNull(),
  
  rating: int("rating").notNull(), // 1-5
  title: varchar("title", { length: 100 }),
  comment: text("comment"),
  
  isVerified: boolean("isVerified").default(false),
  isApproved: boolean("isApproved").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type ClinicReview = typeof clinicReviews.$inferSelect;
export type InsertClinicReview = typeof clinicReviews.$inferInsert;


// ─── Medical Specialties ──────────────────────────────────────────────────────
export const medicalSpecialties = mysqlTable("medical_specialties", {
  id: varchar("id", { length: 64 }).primaryKey(), // e.g., "psychiatry", "cardiology"
  name: varchar("name", { length: 128 }).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MedicalSpecialty = typeof medicalSpecialties.$inferSelect;
export type InsertMedicalSpecialty = typeof medicalSpecialties.$inferInsert;

// ─── Medical Conditions ────────────────────────────────────────────────────────
export const medicalConditions = mysqlTable("medical_conditions", {
  id: varchar("id", { length: 64 }).primaryKey(), // e.g., "depression", "anxiety"
  specialtyId: varchar("specialtyId", { length: 64 }).notNull(), // Foreign key to medicalSpecialties
  name: varchar("name", { length: 128 }).notNull(),
  description: text("description"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MedicalCondition = typeof medicalConditions.$inferSelect;
export type InsertMedicalCondition = typeof medicalConditions.$inferInsert;

// ─── Provider Specialties & Conditions ─────────────────────────────────────────
export const providerSpecialtiesConditions = mysqlTable("provider_specialties_conditions", {
  id: int("id").autoincrement().primaryKey(),
  psychiatristId: int("psychiatristId").notNull(), // Foreign key to psychiatrists
  specialtyId: varchar("specialtyId", { length: 64 }).notNull(), // Foreign key to medicalSpecialties
  conditionIds: text("conditionIds").notNull(), // JSON array of condition IDs
  yearsOfExperience: int("yearsOfExperience"),
  isSpecialtyFocus: boolean("isSpecialtyFocus").default(false), // Primary specialty focus
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ProviderSpecialtyCondition = typeof providerSpecialtiesConditions.$inferSelect;
export type InsertProviderSpecialtyCondition = typeof providerSpecialtiesConditions.$inferInsert;

// ─── Notification Logs (Email + WhatsApp) ──────────────────────────────────────
export const notificationLogs = mysqlTable("notification_logs", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  recipientType: mysqlEnum("recipientType", ["patient", "provider", "management"]).notNull(),
  channel: mysqlEnum("channel", ["email", "whatsapp", "sms"]).notNull(),
  eventType: varchar("eventType", { length: 64 }).notNull(), // appointment_booked, payment_received, etc.
  subject: varchar("subject", { length: 512 }),
  body: text("body"),
  recipientContact: varchar("recipientContact", { length: 320 }), // email or phone number
  status: mysqlEnum("status", ["pending", "sent", "failed", "delivered"]).default("pending").notNull(),
  errorMessage: text("errorMessage"),
  metadata: text("metadata"), // JSON string for extra data
  sentAt: timestamp("sentAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type NotificationLog = typeof notificationLogs.$inferSelect;
export type InsertNotificationLog = typeof notificationLogs.$inferInsert;

// ─── Notification Preferences ──────────────────────────────────────────────────
export const notificationPreferences = mysqlTable("notification_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  emailEnabled: boolean("emailEnabled").default(true).notNull(),
  whatsappEnabled: boolean("whatsappEnabled").default(true).notNull(),
  smsEnabled: boolean("smsEnabled").default(false).notNull(),
  // Event-specific preferences (all default to true)
  appointmentBooked: boolean("appointmentBooked").default(true).notNull(),
  appointmentCancelled: boolean("appointmentCancelled").default(true).notNull(),
  appointmentReminder: boolean("appointmentReminder").default(true).notNull(),
  paymentReceived: boolean("paymentReceived").default(true).notNull(),
  paymentFailed: boolean("paymentFailed").default(true).notNull(),
  accountUpdates: boolean("accountUpdates").default(true).notNull(),
  promotions: boolean("promotions").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type NotificationPreference = typeof notificationPreferences.$inferSelect;
export type InsertNotificationPreference = typeof notificationPreferences.$inferInsert;

// ─── Conversations ──────────────────────────────────────────────────────────
export const conversations = mysqlTable("conversations", {
  id: int("id").autoincrement().primaryKey(),
  patientId: int("patientId").notNull(),
  providerId: int("providerId").notNull(),
  lastMessage: text("lastMessage"),
  lastMessageAt: timestamp("lastMessageAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});
export type Conversation = typeof conversations.$inferSelect;
export type InsertConversation = typeof conversations.$inferInsert;

// ─── Messages ───────────────────────────────────────────────────────────────
export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  conversationId: int("conversationId").notNull(),
  senderId: int("senderId").notNull(),
  receiverId: int("receiverId").notNull(),
  content: text("content").notNull(),
  messageType: mysqlEnum("messageType", ["text", "image", "file"]).default("text").notNull(),
  fileUrl: text("fileUrl"),
  readAt: timestamp("readAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});
export type Message = typeof messages.$inferSelect;
export type InsertMessage = typeof messages.$inferInsert;



// ─── Pharmacies ─────────────────────────────────────────────────────────────

// ─── Blog Posts ───────────────────────────────────────────────────────────────
export const blogPosts = mysqlTable("blog_posts", {
  id: int("id").autoincrement().primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 255 }).notNull().unique(),
  content: text("content").notNull(), // Markdown content
  excerpt: text("excerpt"), // Short summary
  authorId: int("authorId").notNull(), // User ID of author (admin/provider)
  tags: text("tags"), // JSON array of tags
  published: boolean("published").default(false),
  publishedAt: timestamp("publishedAt"),
  viewCount: int("viewCount").default(0),
  featuredImageUrl: text("featuredImageUrl"),
  category: varchar("category", { length: 128 }), // e.g., "mental-health", "wellness", "tips"
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogPost = typeof blogPosts.$inferSelect;
export type InsertBlogPost = typeof blogPosts.$inferInsert;

// ─── Achievements ────────────────────────────────────────────────────────────
export const achievements = mysqlTable("achievements", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  type: mysqlEnum("type", [
    "first_appointment",
    "five_appointments",
    "ten_appointments",
    "first_review",
    "five_reviews",
    "first_referral",
    "five_referrals",
    "perfect_rating",
    "popular_provider",
    "trusted_provider",
    "wellness_champion",
    "community_helper"
  ]).notNull(),
  title: varchar("title", { length: 128 }).notNull(),
  description: text("description"),
  badgeUrl: text("badgeUrl"), // URL to badge image
  earnedAt: timestamp("earnedAt").defaultNow().notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = typeof achievements.$inferInsert;

// ─── Referral Rewards ─────────────────────────────────────────────────────────
export const referralRewards = mysqlTable("referral_rewards", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  totalEarned: decimal("totalEarned", { precision: 12, scale: 2 }).default("0.00"),
  totalEarnedUsd: decimal("totalEarnedUsd", { precision: 12, scale: 2 }).default("0.00"),
  totalReferred: int("totalReferred").default(0),
  totalCompleted: int("totalCompleted").default(0), // Referrals that resulted in bookings
  claimedRewards: decimal("claimedRewards", { precision: 12, scale: 2 }).default("0.00"),
  claimedRewardsUsd: decimal("claimedRewardsUsd", { precision: 12, scale: 2 }).default("0.00"),
  pendingRewards: decimal("pendingRewards", { precision: 12, scale: 2 }).default("0.00"),
  pendingRewardsUsd: decimal("pendingRewardsUsd", { precision: 12, scale: 2 }).default("0.00"),
  lastClaimedAt: timestamp("lastClaimedAt"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ReferralReward = typeof referralRewards.$inferSelect;
export type InsertReferralReward = typeof referralRewards.$inferInsert;

// ─── Blog Comments ────────────────────────────────────────────────────────────
export const blogComments = mysqlTable("blog_comments", {
  id: int("id").autoincrement().primaryKey(),
  postId: int("postId").notNull(),
  userId: int("userId").notNull(),
  content: text("content").notNull(),
  approved: boolean("approved").default(false),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type BlogComment = typeof blogComments.$inferSelect;
export type InsertBlogComment = typeof blogComments.$inferInsert;

// ─── Pharmacy Prescriptions (Prescription routing to pharmacies) ──────────────
export const pharmacyPrescriptions = mysqlTable("pharmacy_prescriptions", {
  id: int("id").autoincrement().primaryKey(),
  prescriptionId: int("prescriptionId").notNull(),
  pharmacyId: int("pharmacyId").notNull(),
  patientId: int("patientId").notNull(),
  
  // Routing info
  sentBy: int("sentBy").notNull(), // Prescriber ID
  sentAt: timestamp("sentAt").defaultNow(),
  
  // Status
  status: mysqlEnum("status", ["pending", "received", "preparing", "ready", "dispensed", "cancelled"]).default("pending"),
  
  // Fulfillment
  fulfillmentMethod: mysqlEnum("fulfillmentMethod", ["pickup", "delivery"]).default("pickup"),
  deliveryAddress: text("deliveryAddress"),
  estimatedReadyDate: timestamp("estimatedReadyDate"),
  actualReadyDate: timestamp("actualReadyDate"),
  dispensedDate: timestamp("dispensedDate"),
  
  // Cost
  totalCost: decimal("totalCost", { precision: 10, scale: 2 }),
  paymentStatus: mysqlEnum("paymentStatus", ["pending", "paid", "partial", "failed"]).default("pending"),
  paymentMethod: varchar("paymentMethod", { length: 50 }), // mpesa, card, bank_transfer
  
  // Notes
  pharmacyNotes: text("pharmacyNotes"),
  patientNotes: text("patientNotes"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PharmacyPrescription = typeof pharmacyPrescriptions.$inferSelect;
export type InsertPharmacyPrescription = typeof pharmacyPrescriptions.$inferInsert;

// ─── Pharmacy Inventory ───────────────────────────────────────────────────────
export const pharmacyInventory = mysqlTable("pharmacy_inventory", {
  id: int("id").autoincrement().primaryKey(),
  pharmacyId: int("pharmacyId").notNull(),
  
  // Medication info
  medicationName: varchar("medicationName", { length: 255 }).notNull(),
  strength: varchar("strength", { length: 100 }), // e.g., "500mg"
  form: varchar("form", { length: 50 }), // tablet, capsule, liquid, etc.
  manufacturer: varchar("manufacturer", { length: 255 }),
  batchNumber: varchar("batchNumber", { length: 100 }),
  
  // Inventory
  quantityInStock: int("quantityInStock").default(0),
  reorderLevel: int("reorderLevel").default(10),
  
  // Pricing
  costPrice: decimal("costPrice", { precision: 10, scale: 2 }),
  sellingPrice: decimal("sellingPrice", { precision: 10, scale: 2 }).notNull(),
  
  // Dates
  expiryDate: timestamp("expiryDate"),
  lastRestockedDate: timestamp("lastRestockedDate"),
  
  // Status
  isAvailable: boolean("isAvailable").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PharmacyInventory = typeof pharmacyInventory.$inferSelect;
export type InsertPharmacyInventory = typeof pharmacyInventory.$inferInsert;

// ─── Pharmacy Staff ───────────────────────────────────────────────────────────
export const pharmacyStaff = mysqlTable("pharmacy_staff", {
  id: int("id").autoincrement().primaryKey(),
  pharmacyId: int("pharmacyId").notNull(),
  userId: int("userId").notNull(),
  
  // Role
  role: mysqlEnum("role", ["pharmacist", "technician", "manager", "owner"]).notNull(),
  licenseNumber: varchar("licenseNumber", { length: 100 }),
  licenseExpiryDate: timestamp("licenseExpiryDate"),
  
  // Status
  isActive: boolean("isActive").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PharmacyStaff = typeof pharmacyStaff.$inferSelect;
export type InsertPharmacyStaff = typeof pharmacyStaff.$inferInsert;

// ─── Pharmacy Locations (Sub-locations/branches) ────────────────────────────
export const pharmacyLocations = mysqlTable("pharmacy_locations", {
  id: int("id").autoincrement().primaryKey(),
  pharmacyId: int("pharmacyId").notNull(),
  
  // Location info
  name: varchar("name", { length: 255 }).notNull(), // e.g., "Downtown Branch"
  address: text("address").notNull(),
  county: varchar("county", { length: 100 }).notNull(), // Kenya county
  subCounty: varchar("subCounty", { length: 100 }).notNull(), // Sub-county
  ward: varchar("ward", { length: 100 }), // Ward/location
  
  // Coordinates
  latitude: decimal("latitude", { precision: 10, scale: 8 }),
  longitude: decimal("longitude", { precision: 11, scale: 8 }),
  
  // Operating hours
  operatingHours: text("operatingHours"), // JSON with hours
  
  // Contact
  phone: varchar("phone", { length: 32 }),
  email: varchar("email", { length: 320 }),
  
  // Status
  isActive: boolean("isActive").default(true),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type PharmacyLocation = typeof pharmacyLocations.$inferSelect;
export type InsertPharmacyLocation = typeof pharmacyLocations.$inferInsert;

// ─── Prescription History (Audit trail) ────────────────────────────────────
export const prescriptionHistory = mysqlTable("prescription_history", {
  id: int("id").autoincrement().primaryKey(),
  pharmacyPrescriptionId: int("pharmacyPrescriptionId").notNull(),
  
  // Status change
  previousStatus: varchar("previousStatus", { length: 50 }),
  newStatus: varchar("newStatus", { length: 50 }).notNull(),
  changedBy: int("changedBy").notNull(), // User ID who made the change
  
  // Notes
  notes: text("notes"),
  
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type PrescriptionHistory = typeof prescriptionHistory.$inferSelect;
export type InsertPrescriptionHistory = typeof prescriptionHistory.$inferInsert;
