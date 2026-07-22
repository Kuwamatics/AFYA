import crypto from "crypto";
import { customAuthRouter } from "./auth-routers";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import {
  sendAppointmentConfirmationEmail,
  sendAppointmentConfirmationSMS,
  sendAppointmentConfirmationToProvider,
} from "./_core/appointmentNotifications";
import { validateAndCompressFile, formatFileSize, getDocumentType } from "./fileUtils";
import { treatmentPlansRouter } from "./treatment-plans-router";
import { labPrescriptionRouter } from "./lab-prescription-router";
import { pharmacyClinicRouter } from "./pharmacy-clinic-router";
import { availabilityRouter } from "./availability-router";
import { locationQueryRouter } from "./location-query-router";
import { paymentVerificationRouter } from "./payment-verification-router";
import { adminRouter } from "./admin-router";
import { notificationServiceRouter } from "./notification-service";
import { messagingRouter } from "./messaging-router";
import { blogRouter } from "./blog-router";
import { achievementsRouter } from "./achievements-router";
import { referralRewardsRouter } from "./referral-rewards-router";
import { prescriptionRouter } from "./prescription-router";
import { pharmacyManagementRouter } from "./pharmacy-management-router";
import { pharmacyImportRouter } from "./pharmacy-import-router";
import { clinicSearchRouter } from "./clinic-search-router";
import { pharmacySearchAdvancedRouter } from "./pharmacy-search-advanced-router";
// import { pharmacyRouter } from "./pharmacy-router"; // Removed - using pharmacyClinicRouter instead
import {
  notifyAppointmentBooked,
  notifyAppointmentCancelled,
  notifyPaymentReceived,
  notifyPaymentFailed,
  notifyManagement,
} from "./notifications";
import { storagePut } from "./storage";
import { getDb } from "./db";
import { payments } from "../drizzle/schema";
import { desc, eq } from "drizzle-orm";
import {
  createAppointment,
  createAiMatchSession,
  createNotification,
  createPayment,
  createPsychiatristProfile,
  createReferral,
  createReview,
  deleteCredential,
  addCredential,
  getAdminStats,
  getAllAppointments,
  getAllPsychiatrists,
  getAllSpecializations,
  getAllUsers,
  getApprovedPsychiatrists,
  getApprovedPsychiatristsWithSpecs,
  getFilterOptionsForAIMatch,
  getAvailabilitySlots,
  getPatientAppointments,
  getPatientPayments,
  getPaymentByAppointmentId,
  getPsychiatristAppointments,
  getPsychiatristById,
  getReferralsByReferrer,
  getReferralStats,
  getUserById,
  getPsychiatristByUserId,
  getPsychiatristReviews,
  getPsychiatristSpecializations,
  getPsychiatristWithDetails,
  getReviewByAppointmentId,
  getUserByOpenId,
  getUserNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  setAvailabilitySlots,
  setPsychiatristSpecializations,
  createAdminAccount,
  getAdminByUsername,
  getAllAdmins,
  suspendUser,
  unsuspendUser,
  getSuspendedUsers,
  uploadProviderDocument,
  getProviderDocuments,
  getPendingDocuments,
  approveDocument,
  rejectDocument,
  getDocumentById,
  upsertUser,
  updateAppointment,
  updatePayment,
  updatePsychiatristProfile,
  updateReferralStatus,
  updateUserProfile,
  getAppointmentById,
  getIntakeForm,
  saveIntakeForm,
} from "./db";

// ─── Admin Guard ──────────────────────────────────────────────────────────────
const adminProcedure = publicProcedure.use(({ ctx, next }) => {
  // Allow access if user has admin role OR if there's an admin session from localStorage
  const hasAdminAccess = (ctx.user && ctx.user.role === "admin") || !!ctx.adminSession;
  if (!hasAdminAccess) {
    throw new TRPCError({ code: "FORBIDDEN", message: "Admin access required" });
  }
  return next({ ctx });
});

// ─── Psychiatrist Guard ───────────────────────────────────────────────────────
const psychiatristProcedure = protectedProcedure.use(async ({ ctx, next }) => {
  if (ctx.user.role !== "psychiatrist" && ctx.user.role !== "admin") {
    throw new TRPCError({ code: "FORBIDDEN", message: "Psychiatrist access required" });
  }
  return next({ ctx });
});

// ─── Helper: generate session link ───────────────────────────────────────────
function generateSessionLink(appointmentId: number): string {
  const roomId = `afya-${appointmentId}-${Date.now().toString(36)}`;
  return `https://meet.jit.si/${roomId}`;
}

// ─── Helper: send in-app notification ────────────────────────────────────────
async function notify(userId: number, type: string, title: string, message: string, relatedId?: number) {
  try {
    await createNotification({ userId, type, title, message, relatedId });
  } catch (e) {
    console.error("Notification error:", e);
  }
}

// ─── App Router ───────────────────────────────────────────────────────────────
export const appRouter = router({
  system: systemRouter,

  customAuth: customAuthRouter,
  // ── Auth ──────────────────────────────────────────────────────────────────
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ── User Profile ──────────────────────────────────────────────────────────
  user: router({
    profile: protectedProcedure.query(async ({ ctx }) => {
      return ctx.user;
    }),
    updateProfile: protectedProcedure
      .input(
        z.object({
          name: z.string().optional(),
          phone: z.string().optional(),
          dateOfBirth: z.string().optional(),
          gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
          avatarUrl: z.string().optional(),
          bio: z.string().optional(),
          emergencyContact: z.string().optional(),
          medicalHistory: z.string().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await updateUserProfile(ctx.user.id, input);
        return { success: true };
      }),

    notifications: protectedProcedure.query(async ({ ctx }) => {
      return getUserNotifications(ctx.user.id);
    }),

    markNotificationRead: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await markNotificationRead(input.id, ctx.user.id);
        return { success: true };
      }),

    markAllNotificationsRead: protectedProcedure.mutation(async ({ ctx }) => {
      await markAllNotificationsRead(ctx.user.id);
      return { success: true };
    }),
  }),

  // ── Specializations ───────────────────────────────────────────────────────
  specializations: router({
    list: publicProcedure.query(async () => {
      return getAllSpecializations();
    }),
  }),

  // ── Psychiatrists ─────────────────────────────────────────────────────────
  psychiatrist: router({
    // Public: browse approved psychiatrists
    list: publicProcedure
      .input(
        z.object({
          specializationId: z.number().optional(),
          maxFeeKes: z.number().optional(),
          minRating: z.number().optional(),
          search: z.string().optional(),
          specialties: z.array(z.string()).optional(), // Array of specialty IDs
          conditions: z.array(z.string()).optional(), // Array of condition IDs
          providerType: z.string().optional(),
          ageGroup: z.enum(["adults", "children", "both"]).optional(),
          userLatitude: z.number().optional(),
          userLongitude: z.number().optional(),
          maxDistanceKm: z.number().optional(),
        }).optional()
      )
      .query(async ({ input }) => {
        const all = await getApprovedPsychiatristsWithSpecs();
        let filtered = all;

        if (input?.search) {
          const q = input.search.toLowerCase();
          filtered = filtered.filter(
            (p) =>
              p.user.name?.toLowerCase().includes(q) ||
              p.psychiatrist.bio?.toLowerCase().includes(q) ||
              p.psychiatrist.location?.toLowerCase().includes(q) ||
              p.specializations.some((s) => s.name.toLowerCase().includes(q))
          );
        }

        if (input?.maxFeeKes) {
          filtered = filtered.filter(
            (p) => !p.psychiatrist.sessionFeeKes || Number(p.psychiatrist.sessionFeeKes) <= input.maxFeeKes!
          );
        }

        if (input?.minRating) {
          filtered = filtered.filter((p) => Number(p.psychiatrist.rating) >= input.minRating!);
        }

        if (input?.providerType && input.providerType !== "all") {
          filtered = filtered.filter((p) => p.psychiatrist.providerType === input.providerType);
        }

        // Filter by specialties
        if (input?.specialties && input.specialties.length > 0) {
          filtered = filtered.filter((p) =>
            input.specialties!.some((specId) =>
              p.specializations.some((s) => s.name.toLowerCase().replace(/\s+/g, "_") === specId)
            )
          );
        }

        // Filter by conditions (if provider has conditions data)
        if (input?.conditions && input.conditions.length > 0) {
          // This will be enhanced when provider specialties/conditions are populated
          // For now, we filter by specialty since conditions are linked to specialties
        }

        if (input?.ageGroup && input.ageGroup !== "both") {
          filtered = filtered.filter(
            (p) => p.psychiatrist.patientAgeGroups === input.ageGroup || p.psychiatrist.patientAgeGroups === "both"
          );
        }

        // Distance-based filtering
        if (input?.userLatitude !== undefined && input?.userLongitude !== undefined) {
          const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
            const R = 6371; // Earth's radius in km
            const dLat = (lat2 - lat1) * Math.PI / 180;
            const dLon = (lon2 - lon1) * Math.PI / 180;
            const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
            const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
            return R * c;
          };
          filtered = filtered.map((p) => {
            const distance = (p.psychiatrist.latitude && p.psychiatrist.longitude) ?
              calculateDistance(input.userLatitude!, input.userLongitude!, Number(p.psychiatrist.latitude), Number(p.psychiatrist.longitude)) :
              Infinity;
            return { ...p, distance };
          });
          if (input?.maxDistanceKm) {
            filtered = filtered.filter((p) => (p as any).distance <= input.maxDistanceKm!);
          }
          // Sort by distance
          filtered = filtered.sort((a, b) => ((a as any).distance || Infinity) - ((b as any).distance || Infinity));
        }
        return filtered;
      }),

    // Public: get full psychiatrist profile
    getProfile: publicProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ input }) => {
        const profile = await getPsychiatristWithDetails(input.id);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND" });
        return profile;
      }),

    // Psychiatrist: get own profile
    myProfile: psychiatristProcedure.query(async ({ ctx }) => {
      const profile = await getPsychiatristByUserId(ctx.user.id);
      if (!profile) return null;
      const specs = await getPsychiatristSpecializations(profile.id);
      const slots = await getAvailabilitySlots(profile.id);
      return { ...profile, specializations: specs, availabilitySlots: slots };
    }),

    // Register as psychiatrist
    register: protectedProcedure
      .input(
        z.object({
          bio: z.string().min(50),
          licenseNumber: z.string().min(3),
          yearsOfExperience: z.number().min(0),
          sessionFeeKes: z.number().min(0),
          sessionFeeUsd: z.number().min(0),
          sessionDurationMinutes: z.number().default(60),
          languages: z.array(z.string()).default(["English"]),
          location: z.string().optional(),
          timeZone: z.string().default("UTC"),
          isAvailableOnline: z.boolean().default(true),
          isAvailableInPerson: z.boolean().default(false),
          providerType: z.enum(["psychiatrist", "psychologist", "clinical_officer", "therapist", "nurse", "cna", "physical_therapist", "occupational_therapist", "nurse_aid"]).default("psychiatrist"),
          serviceOfferings: z.array(z.string()).optional(),
          patientAgeGroups: z.enum(["adults", "children", "both"]).default("both"),
          isNonEmergencyOnly: z.boolean().default(true),
          specializationIds: z.array(z.number()).min(1),
          credentials: z.array(
            z.object({
              title: z.string(),
              institution: z.string().optional(),
              year: z.number().optional(),
            })
          ).optional(),
          medicalSpecialties: z.array(z.string()).optional(), // Array of specialty IDs
        })
      )
      .mutation(async ({ ctx, input }) => {
        // Check if already registered
        const existing = await getPsychiatristByUserId(ctx.user.id);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Already registered as psychiatrist" });

         const { specializationIds, credentials: creds, languages, serviceOfferings, medicalSpecialties, ...profileData } = input;
        await createPsychiatristProfile({
          ...profileData,
          userId: ctx.user.id,
          languages: JSON.stringify(languages),
          serviceOfferings: serviceOfferings ? JSON.stringify(serviceOfferings) : null,
          sessionFeeKes: profileData.sessionFeeKes.toString() as unknown as string,
          sessionFeeUsd: profileData.sessionFeeUsd.toString() as unknown as string,
        });

        const newProfile = await getPsychiatristByUserId(ctx.user.id);
        if (!newProfile) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });

        // Update user role
        await updateUserProfile(ctx.user.id, { role: "psychiatrist" });

        // Set specializations
        await setPsychiatristSpecializations(newProfile.id, specializationIds);

        // Add credentials
        if (creds && creds.length > 0) {
          for (const cred of creds) {
            await addCredential({ psychiatristId: newProfile.id, ...cred });
          }
        }

        // Notify admin
        await notify(ctx.user.id, "registration", "Application Submitted", "Your psychiatrist application has been submitted and is pending review.");

        return { success: true, psychiatristId: newProfile.id };
      }),

    // Update own profile
    updateProfile: psychiatristProcedure
      .input(
        z.object({
          bio: z.string().optional(),
          photoUrl: z.string().optional(),
          sessionFeeKes: z.number().optional(),
          sessionFeeUsd: z.number().optional(),
          sessionDurationMinutes: z.number().optional(),
          languages: z.array(z.string()).optional(),
          location: z.string().optional(),
          isAvailableOnline: z.boolean().optional(),
          isAvailableInPerson: z.boolean().optional(),
            videoCallLink: z.string().optional(),
          specializationIds: z.array(z.number()).optional(),
          serviceOfferings: z.array(z.string()).optional(),
          providerType: z.enum(["psychiatrist", "psychologist", "clinical_officer", "therapist", "nurse", "cna", "physical_therapist", "occupational_therapist", "nurse_aid"]).optional(),
          patientAgeGroups: z.enum(["adults", "children", "both"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await getPsychiatristByUserId(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND" });
        const { specializationIds, languages, serviceOfferings, ...rest } = input;
        const updateData: Record<string, unknown> = { ...rest };
        if (languages) updateData.languages = JSON.stringify(languages);
        if (serviceOfferings) updateData.serviceOfferings = JSON.stringify(serviceOfferings);
        if (rest.sessionFeeKes) updateData.sessionFeeKes = rest.sessionFeeKes.toString();
        if (rest.sessionFeeUsd) updateData.sessionFeeUsd = rest.sessionFeeUsd.toString();
        await updatePsychiatristProfile(profile.id, updateData as Parameters<typeof updatePsychiatristProfile>[1]);
        if (specializationIds) {
          await setPsychiatristSpecializations(profile.id, specializationIds);
        }
        return { success: true };
      }),
    // Get availability slots for a provider (public)
    getAvailability: publicProcedure
      .input(z.object({ psychiatristId: z.number() }))
      .query(async ({ input }) => {
        const slots = await getAvailabilitySlots(input.psychiatristId);
        return slots;
      }),

    // Set availabilityy
    setAvailability: psychiatristProcedure
      .input(
        z.object({
          slots: z.array(
            z.object({
              dayOfWeek: z.number().min(0).max(6),
              startTime: z.string(),
              endTime: z.string(),
            })
          ),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await getPsychiatristByUserId(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND" });
        await setAvailabilitySlots(profile.id, input.slots);
        return { success: true };
      }),

    // Add credential
    addCredential: psychiatristProcedure
      .input(
        z.object({
          title: z.string(),
          institution: z.string().optional(),
          year: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await getPsychiatristByUserId(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND" });
        await addCredential({ psychiatristId: profile.id, ...input });
        return { success: true };
      }),

    deleteCredential: psychiatristProcedure
      .input(z.object({ credentialId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const profile = await getPsychiatristByUserId(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND" });
        await deleteCredential(input.credentialId, profile.id);
        return { success: true };
      }),

    // Psychiatrist's appointments
    myAppointments: psychiatristProcedure.query(async ({ ctx }) => {
      const profile = await getPsychiatristByUserId(ctx.user.id);
      if (!profile) return [];
      return getPsychiatristAppointments(profile.id);
    }),

    // Psychiatrist reviews
    myReviews: psychiatristProcedure.query(async ({ ctx }) => {
      const profile = await getPsychiatristByUserId(ctx.user.id);
      if (!profile) return [];
      return getPsychiatristReviews(profile.id);
    }),

    // Toggle favorite provider
    toggleFavorite: protectedProcedure
      .input(z.object({ psychiatristId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const { toggleFavorite } = await import('./favorites-db');
        return toggleFavorite(ctx.user.id, input.psychiatristId);
      }),

    // Get favorite providers
    getFavorites: protectedProcedure.query(async ({ ctx }) => {
      const { getFavoriteProviderIds } = await import('./favorites-db');
      const favoriteIds = await getFavoriteProviderIds(ctx.user.id);
      if (favoriteIds.length === 0) return [];

      const { getDb } = await import('./db');
      const database = await getDb();
      if (!database) return [];

      const { psychiatrists } = await import('../drizzle/schema');
      const { inArray } = await import('drizzle-orm');

      const results = await database
        .select()
        .from(psychiatrists)
        .where(inArray(psychiatrists.id, favoriteIds));

      return results;
    }),

    // Check if provider is favorite
    isFavorite: protectedProcedure
      .input(z.object({ psychiatristId: z.number() }))
      .query(async ({ ctx, input }) => {
        const { isFavorite: checkIsFavorite } = await import('./favorites-db');
        return checkIsFavorite(ctx.user.id, input.psychiatristId);
      }),
  }),

  // ── Appointments ──────────────────────────────────────────────────────────
  appointment: router({
    // Patient books appointment
    book: protectedProcedure
      .input(
        z.object({
          psychiatristId: z.number(),
          scheduledAt: z.string(), // ISO date string
          type: z.enum(["video", "in_person"]).default("video"),
          patientNotes: z.string().optional(),
          durationMinutes: z.number().default(60),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const psych = await getPsychiatristById(input.psychiatristId);
        if (!psych) throw new TRPCError({ code: "NOT_FOUND", message: "Psychiatrist not found" });
        if (psych.approvalStatus !== "approved") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Psychiatrist not approved" });
        }
        
        // Fetch provider user data for notifications
        const providerUser = await getUserById(psych.userId);

        const sessionLink = input.type === "video" ? generateSessionLink(Date.now()) : undefined;

        await createAppointment({
          patientId: ctx.user.id,
          psychiatristId: input.psychiatristId,
          scheduledAt: new Date(input.scheduledAt),
          type: input.type,
          patientNotes: input.patientNotes,
          durationMinutes: input.durationMinutes,
          sessionLink,
          feeKes: psych.sessionFeeKes,
          feeUsd: psych.sessionFeeUsd,
          status: "pending_payment",
        });

        const newAppt = await getPatientAppointments(ctx.user.id);
        const appt = newAppt[0];

        // Notify patient
        await notify(
          ctx.user.id,
          "booking",
          "Appointment Booked",
          `Your appointment has been booked. Please complete payment to confirm.`,
          appt?.appointment.id
        );

        // Notify psychiatrist
        await notify(
          psych.userId,
          "new_booking",
          "New Appointment Request",
          `A patient has booked an appointment with you on ${new Date(input.scheduledAt).toLocaleDateString()}. Awaiting payment confirmation.`,
          appt?.appointment.id
        );

        // Send email and SMS confirmations to patient
        if (ctx.user.email) {
          await sendAppointmentConfirmationEmail(
            ctx.user.email,
            ctx.user.name || "Patient",
            providerUser?.name || "Provider",
            new Date(input.scheduledAt),
            sessionLink,
            input.type,
            psych.sessionFeeKes ? parseInt(psych.sessionFeeKes) : 3500
          );
        }
        
        if (ctx.user.phone) {
          await sendAppointmentConfirmationSMS(
            ctx.user.phone,
            providerUser?.name || "Provider",
            new Date(input.scheduledAt),
            input.type
          );
        }

        // Send notification to provider
        if (providerUser?.email) {
          await sendAppointmentConfirmationToProvider(
            providerUser.email,
            providerUser.name || "Provider",
            ctx.user.name || "Patient",
            new Date(input.scheduledAt),
            input.type,
            input.patientNotes
          );
        }

        // Send multi-channel notifications (Email + WhatsApp) to all parties
        notifyAppointmentBooked({
          patientId: ctx.user.id,
          patientEmail: ctx.user.email || undefined,
          patientPhone: ctx.user.phone || undefined,
          patientName: ctx.user.name || "Patient",
          providerId: psych.userId,
          providerEmail: providerUser?.email || undefined,
          providerPhone: providerUser?.phone || undefined,
          providerName: providerUser?.name || "Provider",
          appointmentDate: new Date(input.scheduledAt).toLocaleString(),
        }).catch(err => console.error("[Notification] Appointment booked notification failed:", err));

        return { success: true, appointmentId: appt?.appointment.id };
      }),

    // Patient's appointments
    myAppointments: protectedProcedure.query(async ({ ctx }) => {
      return getPatientAppointments(ctx.user.id);
    }),

    // Get single appointment
    get: protectedProcedure
      .input(z.object({ id: z.number() }))
      .query(async ({ ctx, input }) => {
        const appt = await getAppointmentById(input.id);
        if (!appt) throw new TRPCError({ code: "NOT_FOUND" });
        if (appt.patientId !== ctx.user.id && ctx.user.role !== "admin" && ctx.user.role !== "psychiatrist") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        return appt;
      }),

    // Cancel appointment
    cancel: protectedProcedure
      .input(z.object({ id: z.number(), reason: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        const appt = await getAppointmentById(input.id);
        if (!appt) throw new TRPCError({ code: "NOT_FOUND" });
        if (appt.patientId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await updateAppointment(input.id, { status: "cancelled", cancellationReason: input.reason });

        // Notify psychiatrist
        const psych = await getPsychiatristById(appt.psychiatristId);
        if (psych) {
          await notify(psych.userId, "cancellation", "Appointment Cancelled", `An appointment scheduled for ${new Date(appt.scheduledAt).toLocaleDateString()} has been cancelled.`, input.id);
        }

        // Send multi-channel cancellation notifications (Email + WhatsApp)
        const providerUser = psych ? await getUserById(psych.userId) : null;
        notifyAppointmentCancelled({
          patientId: appt.patientId,
          patientEmail: ctx.user.email || undefined,
          patientPhone: ctx.user.phone || undefined,
          patientName: ctx.user.name || "Patient",
          providerId: psych?.userId || 0,
          providerEmail: providerUser?.email || undefined,
          providerPhone: providerUser?.phone || undefined,
          providerName: providerUser?.name || "Provider",
          appointmentDate: new Date(appt.scheduledAt).toLocaleString(),
          reason: input.reason,
        }).catch(err => console.error("[Notification] Cancellation notification failed:", err));

        return { success: true };
      }),

    // Confirm appointment (psychiatrist or admin)
    confirm: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        const appt = await getAppointmentById(input.id);
        if (!appt) throw new TRPCError({ code: "NOT_FOUND" });

        const psych = await getPsychiatristByUserId(ctx.user.id);
        if (!psych && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });

        const sessionLink = appt.type === "video" ? generateSessionLink(appt.id) : undefined;
        await updateAppointment(input.id, { status: "confirmed", sessionLink });

        // Notify patient
        await notify(appt.patientId, "confirmed", "Appointment Confirmed", `Your appointment has been confirmed. ${sessionLink ? `Session link: ${sessionLink}` : ""}`, input.id);

        return { success: true, sessionLink };
      }),


    // Reschedule appointment (24-hour notice required)
    reschedule: protectedProcedure
      .input(
        z.object({
          id: z.number(),
          newScheduledAt: z.string(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const appt = await getAppointmentById(input.id);
        if (!appt) throw new TRPCError({ code: "NOT_FOUND", message: "Appointment not found" });
        if (appt.patientId !== ctx.user.id && ctx.user.role !== "admin") {
          throw new TRPCError({ code: "FORBIDDEN", message: "Not authorized to reschedule" });
        }

        if (!["confirmed", "pending_payment"].includes(appt.status)) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Can only reschedule confirmed or pending payment appointments" });
        }

        const now = new Date();
        const hoursUntilAppointment = (appt.scheduledAt.getTime() - now.getTime()) / (1000 * 60 * 60);
        if (hoursUntilAppointment < 24) {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Must reschedule at least 24 hours before the appointment" });
        }

        const newDate = new Date(input.newScheduledAt);
        const rescheduleCount = (appt.rescheduleCount || 0) + 1;

        await updateAppointment(input.id, {
          scheduledAt: newDate,
          originalScheduledAt: appt.originalScheduledAt || appt.scheduledAt,
          rescheduleCount,
          lastRescheduleAt: now,
        });

        await notify(
          ctx.user.id,
          "reschedule",
          "Appointment Rescheduled",
          `Your appointment has been rescheduled to ${newDate.toLocaleDateString()}.`,
          input.id
        );

        const psych = await getPsychiatristById(appt.psychiatristId);
        if (psych) {
          await notify(
            psych.userId,
            "reschedule",
            "Appointment Rescheduled",
            `An appointment has been rescheduled to ${newDate.toLocaleDateString()}.`,
            input.id
          );
        }

        return { success: true, newScheduledAt: newDate };
      }),

    // Mark completed
    complete: protectedProcedure
      .input(z.object({ id: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin" && ctx.user.role !== "psychiatrist") {
          throw new TRPCError({ code: "FORBIDDEN" });
        }
        await updateAppointment(input.id, { status: "completed" });
        return { success: true };
      }),
  }),

  // ── Payments ──────────────────────────────────────────────────────────────
  payment: router({
    initiate: protectedProcedure
      .input(
        z.object({
          appointmentId: z.number(),
          method: z.enum(["mpesa", "card", "bank_transfer"]),
          mpesaPhone: z.string().optional(),
          cardLast4: z.string().optional(),
          bankRef: z.string().optional(),
          currency: z.enum(["KES", "USD"]).default("KES"),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const appt = await getAppointmentById(input.appointmentId);
        if (!appt) throw new TRPCError({ code: "NOT_FOUND" });
        if (appt.patientId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });

        const amount = input.currency === "KES" ? Number(appt.feeKes) : Number(appt.feeUsd);
        const transactionRef = `MB-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

        await createPayment({
          appointmentId: input.appointmentId,
          patientId: ctx.user.id,
          amount: amount.toString() as unknown as string,
          currency: input.currency,
          method: input.method,
          status: "pending",
          transactionRef,
          mpesaPhone: input.mpesaPhone,
          cardLast4: input.cardLast4,
          bankRef: input.bankRef,
        });

        // Simulate payment completion (in production, integrate real payment gateway)
        // For M-Pesa: would trigger STK push; for card: redirect to payment page
        // Here we simulate success after initiation
        const payment = await getPaymentByAppointmentId(input.appointmentId);
        if (payment) {
          await updatePayment(payment.id, { status: "completed", paidAt: new Date() });
          await updateAppointment(input.appointmentId, { status: "confirmed", sessionLink: appt.type === "video" ? generateSessionLink(input.appointmentId) : undefined });

          const psych = await getPsychiatristById(appt.psychiatristId);
          if (psych) {
            await notify(psych.userId, "payment", "Payment Received", `Payment of ${input.currency} ${amount} received for appointment on ${new Date(appt.scheduledAt).toLocaleDateString()}.`, input.appointmentId);
          }
          await notify(ctx.user.id, "payment", "Payment Successful", `Your payment of ${input.currency} ${amount} was successful. Your appointment is confirmed.`, input.appointmentId);

          // Send multi-channel payment notifications (Email + WhatsApp)
          const providerUser = psych ? await getUserById(psych.userId) : null;
          notifyPaymentReceived({
            patientId: ctx.user.id,
            patientEmail: ctx.user.email || undefined,
            patientPhone: ctx.user.phone || undefined,
            patientName: ctx.user.name || "Patient",
            providerId: psych?.userId || 0,
            providerEmail: providerUser?.email || undefined,
            providerPhone: providerUser?.phone || undefined,
            providerName: providerUser?.name || "Provider",
            amount,
            method: input.method,
          }).catch(err => console.error("[Notification] Payment notification failed:", err));
        }

        return { success: true, transactionRef, method: input.method };
      }),

    myPayments: protectedProcedure.query(async ({ ctx }) => {
      return getPatientPayments(ctx.user.id);
    }),

    getByAppointment: protectedProcedure
      .input(z.object({ appointmentId: z.number() }))
      .query(async ({ ctx, input }) => {
        return getPaymentByAppointmentId(input.appointmentId);
      }),
  }),

  // ── Reviews ───────────────────────────────────────────────────────────────
  review: router({
    submit: protectedProcedure
      .input(
        z.object({
          appointmentId: z.number(),
          rating: z.number().min(1).max(5),
          comment: z.string().optional(),
          isAnonymous: z.boolean().default(false),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const appt = await getAppointmentById(input.appointmentId);
        if (!appt) throw new TRPCError({ code: "NOT_FOUND" });
        if (appt.patientId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
        if (appt.status !== "completed") {
          throw new TRPCError({ code: "BAD_REQUEST", message: "Can only review completed appointments" });
        }

        const existing = await getReviewByAppointmentId(input.appointmentId);
        if (existing) throw new TRPCError({ code: "CONFLICT", message: "Already reviewed" });

        await createReview({
          appointmentId: input.appointmentId,
          patientId: ctx.user.id,
          psychiatristId: appt.psychiatristId,
          rating: input.rating,
          comment: input.comment,
          isAnonymous: input.isAnonymous,
        });

        return { success: true };
      }),

    getForPsychiatrist: publicProcedure
      .input(z.object({ psychiatristId: z.number() }))
      .query(async ({ input }) => {
        return getPsychiatristReviews(input.psychiatristId);
      }),

    getByAppointment: protectedProcedure
      .input(z.object({ appointmentId: z.number() }))
      .query(async ({ input }) => {
        return getReviewByAppointmentId(input.appointmentId);
      }),
  }),

  // ── AI Matching ───────────────────────────────────────────────────────────
  aiMatch: router({
    match: protectedProcedure
      .input(
        z.object({
          symptoms: z.string().min(10),
          preferences: z.string().optional(),
          location: z.string().optional(),
          specialty: z.string().optional(),
          selectedConditions: z.array(z.string()).optional(),
          visitModePreference: z.enum(["telehealth_only", "in_person_only", "both"]).optional(),
          maxFee: z.number().optional(),
          minRating: z.number().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        let providerList = await getApprovedPsychiatristsWithSpecs();
        if (providerList.length === 0) {
          return { recommendations: [], reasoning: "No providers available at the moment." };
        }
        // Apply location filter if provided
        if (input.location && input.location !== "any") {
          providerList = providerList.filter((p) => p.psychiatrist.location?.toLowerCase() === input.location?.toLowerCase());
        }
        // Apply specialty filter if provided
        if (input.specialty && input.specialty !== "any") {
          providerList = providerList.filter((p) =>
            p.specializations.some((s: { name: string }) => s.name.toLowerCase() === input.specialty?.toLowerCase())
          );
        }
        if (providerList.length === 0) {
          return { recommendations: [], reasoning: `No providers found matching your filters. Try adjusting your location or specialty selection.` };
        }
        // Build rich provider summaries including type, services, and specializations
        const providerSummaries = providerList.slice(0, 30).map((p) => ({
          id: p.psychiatrist.id,
          name: p.user.name,
          providerType: p.psychiatrist.providerType,
          bio: p.psychiatrist.bio?.substring(0, 200),
          location: p.psychiatrist.location,
          feeKes: p.psychiatrist.sessionFeeKes,
          rating: p.psychiatrist.rating,
          reviewCount: p.psychiatrist.reviewCount,
          isOnline: p.psychiatrist.isAvailableOnline,
          specializations: p.specializations.map((s: { name: string }) => s.name),
          serviceOfferings: (() => {
            try { return JSON.parse(p.psychiatrist.serviceOfferings ?? "[]"); } catch { return []; }
          })(),
        }));
        const providerTypeGuide = `Provider types available on AFYA:
- psychiatrist: Mental health diagnosis, medication management, psychiatric evaluation
- psychologist: Therapy, counselling, CBT, trauma, grief, addiction
- clinical_officer: General clinical care, chronic disease management, minor procedures
- nurse: General nursing, wound care, IV therapy, post-surgical care, maternal care
- cna: Personal care, hygiene, mobility assistance, feeding, companionship
- physical_therapist: Physiotherapy, sports rehab, pain management, neurological rehab
- occupational_therapist: Occupational therapy, daily function, disability support
- nurse_aid: Basic personal care, elderly care, dementia care`;
        const specialtyGuide = `Medical Specialties & Conditions:
- Psychiatry: Depression, Anxiety Disorders, PTSD, Bipolar Disorder, Schizophrenia, OCD, Eating Disorders, Substance Abuse, ADHD, Autism
- Cardiology: Hypertension, Coronary Heart Disease, Arrhythmia, Heart Failure, Stroke Prevention, High Cholesterol, Angina
- Dermatology: Acne, Eczema, Psoriasis, Melanoma, Rosacea, Warts, Hair Loss, Fungal Infections
- Neurology: Migraine, Epilepsy, Parkinson's Disease, Alzheimer's Disease, Multiple Sclerosis, Neuropathy, Stroke Recovery, Sleep Disorders
- Orthopedics: Arthritis, Back Pain, Fractures, Sports Injuries, Osteoporosis, Knee Pain, Shoulder Pain, Joint Replacement
- Gastroenterology: IBS, Crohn's Disease, Ulcerative Colitis, GERD, Celiac Disease, Pancreatitis, Liver Disease, Hemorrhoids
- Pulmonology: Asthma, COPD, Pneumonia, Bronchitis, Sleep Apnea, Lung Cancer, Pulmonary Fibrosis, Tuberculosis
- Endocrinology: Type 1 Diabetes, Type 2 Diabetes, Thyroid Disorders, Obesity, Hormonal Imbalance, PCOS, Adrenal Disorders, Menopause
- Urology: Urinary Incontinence, Kidney Stones, Prostate Disease, Erectile Dysfunction, UTI, Bladder Cancer, Infertility, Kidney Disease
- Gynecology: PCOS, Endometriosis, Uterine Fibroids, Menstrual Disorders, Infertility, Cervical Cancer, Ovarian Cancer, Pregnancy Complications
- Oncology: Breast Cancer, Lung Cancer, Colon Cancer, Prostate Cancer, Lymphoma, Leukemia, Melanoma, Pancreatic Cancer
- Immunology: HIV/AIDS, Lupus, Rheumatoid Arthritis, Allergies, Asthma, Immunodeficiency, Autoimmune Diseases, Vasculitis
- Ophthalmology: Myopia, Hyperopia, Astigmatism, Cataracts, Glaucoma, Macular Degeneration, Diabetic Retinopathy, Dry Eye
- Otolaryngology (ENT): Hearing Loss, Tinnitus, Sinusitis, Allergic Rhinitis, Vertigo, Sleep Apnea, Voice Disorders, Ear Infections`;

        const prompt = `You are a healthcare advisor helping match patients with the right care provider on AFYA — Kenya's healthcare marketplace.

${providerTypeGuide}

${specialtyGuide}

Patient's concerns/symptoms: ${input.symptoms}
${input.preferences ? `Patient preferences: ${input.preferences}` : ""}
${input.selectedConditions && input.selectedConditions.length > 0 ? `Patient's specific conditions of interest: ${input.selectedConditions.join(", ")}` : ""}

Available providers:
${JSON.stringify(providerSummaries, null, 2)}

Based on the patient's needs, recommend the top 3 most suitable providers from the list above. Consider:
1. The provider type that best matches the patient's needs (e.g. nurse for wound care, PT for mobility, psychiatrist for mental health)
2. Specializations and service offerings that align with the patient's concerns and specific conditions
3. Provider expertise in treating the specific conditions mentioned by the patient
4. Rating, location, and fee as secondary factors

Return a JSON object with:
- recommendations: array of { psychiatristId: number, name: string, providerType: string, reason: string, matchScore: number (0-100) }
- reasoning: brief explanation of the matching approach including how specialties and conditions were considered`;
        const response = await invokeLLM({
          messages: [
            { role: "system", content: "You are a healthcare provider matching assistant for AFYA. Always respond with valid JSON." },
            { role: "user", content: prompt },
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "provider_match",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  recommendations: {
                    type: "array",
                    items: {
                      type: "object",
                      properties: {
                        psychiatristId: { type: "number" },
                        name: { type: "string" },
                        providerType: { type: "string" },
                        reason: { type: "string" },
                        matchScore: { type: "number" },
                      },
                      required: ["psychiatristId", "name", "providerType", "reason", "matchScore"],
                      additionalProperties: false,
                    },
                  },
                  reasoning: { type: "string" },
                },
                required: ["recommendations", "reasoning"],
                additionalProperties: false,
              },
            },
          },
        });
        const content = response.choices[0]?.message?.content;
        const result = typeof content === "string" ? JSON.parse(content) : content;
        // Save session
        await createAiMatchSession({
          userId: ctx.user.id,
          symptoms: input.symptoms,
          preferences: input.preferences,
          recommendations: JSON.stringify(result.recommendations),
        });
        return result;
      }),

    getFilterOptions: publicProcedure.query(async () => {
      return getFilterOptionsForAIMatch();
    }),
  }),
    // ── Admin ─────────────────────────────────────────────────────────────────
  admin: router({
    stats: adminProcedure.query(async () => {
      return getAdminStats();
    }),

    allUsers: adminProcedure.query(async () => {
      return getAllUsers();
    }),

    allPsychiatrists: adminProcedure.query(async () => {
      return getAllPsychiatrists();
    }),

    allAppointments: adminProcedure.query(async () => {
      return getAllAppointments();
    }),

    approvePsychiatrist: adminProcedure
      .input(z.object({ psychiatristId: z.number(), note: z.string().optional() }))
      .mutation(async ({ input }) => {
        const psych = await getPsychiatristById(input.psychiatristId);
        if (!psych) throw new TRPCError({ code: "NOT_FOUND" });

        await updatePsychiatristProfile(input.psychiatristId, {
          approvalStatus: "approved",
          approvalNote: input.note,
        });
        await updateUserProfile(psych.userId, { role: "psychiatrist" });

        await notify(
          psych.userId,
          "approval",
          "Application Approved",
          `Congratulations! Your psychiatrist profile has been approved. You can now receive appointments.`,
          input.psychiatristId
        );

        return { success: true };
      }),

    rejectPsychiatrist: adminProcedure
      .input(z.object({ psychiatristId: z.number(), note: z.string() }))
      .mutation(async ({ input }) => {
        const psych = await getPsychiatristById(input.psychiatristId);
        if (!psych) throw new TRPCError({ code: "NOT_FOUND" });

        await updatePsychiatristProfile(input.psychiatristId, {
          approvalStatus: "rejected",
          approvalNote: input.note,
        });

        await notify(
          psych.userId,
          "rejection",
          "Application Not Approved",
          `Your psychiatrist application was not approved. Reason: ${input.note}. You may reapply after addressing the concerns.`,
          input.psychiatristId
        );

        return { success: true };
      }),

    updateUserRole: adminProcedure
      .input(z.object({ userId: z.number(), role: z.enum(["user", "admin", "psychiatrist"]) }))
      .mutation(async ({ input }) => {
        await updateUserProfile(input.userId, { role: input.role });
        return { success: true };
      }),
    getUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input }) => {
        const user = await getUserById(input.userId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND" });
        const appointments = await getPatientAppointments(input.userId);
        return { user, appointments };
      }),
    getProviderProfile: adminProcedure
      .input(z.object({ psychiatristId: z.number() }))
      .query(async ({ input }) => {
        const profile = await getPsychiatristWithDetails(input.psychiatristId);
        if (!profile) throw new TRPCError({ code: "NOT_FOUND" });
        const appointments = await getPatientAppointments(profile.psychiatrist.userId);
        return { profile, appointments };
      }),
    deleteUser: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        // Soft delete: demote role to user and clear sensitive data
        await updateUserProfile(input.userId, { role: "user" });
        return { success: true };
      }),

    suspend: adminProcedure
      .input(z.object({ userId: z.number(), reason: z.string().optional(), scheduledFor: z.date().optional() }))
      .mutation(async ({ input, ctx }) => {
        const adminId = ctx.user?.id || ctx.adminSession?.userId || 0;
        await suspendUser(input.userId, input.reason || "Suspended by admin", adminId, input.scheduledFor);
        return { success: true };
      }),

    unsuspend: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        await unsuspendUser(input.userId);
        return { success: true };
      }),

    // ── Payments Management ────────────────────────────────────────────────────
    getAllPayments: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) return [];
      const allPayments = await db.select().from(payments).orderBy(desc(payments.createdAt));
      
      // Enrich with user and appointment data
      const enriched = await Promise.all(
        allPayments.map(async (p: any) => {
          const user = await getUserById(p.patientId);
          const appointment = await getAppointmentById(p.appointmentId);
          const psych = appointment ? await getPsychiatristById(appointment.psychiatristId) : null;
          return {
            ...p,
            patientName: user?.name || "Unknown",
            patientEmail: user?.email || "",
            psychiatristName: psych?.userId ? (await getUserById(psych.userId))?.name : "Unknown",
            appointmentDate: appointment?.scheduledAt,
          };
        })
      );
      return enriched;
    }),

    getPaymentStats: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) return { total: 0, completed: 0, pending: 0, failed: 0, refunded: 0, totalRevenue: 0 };
      
      const allPayments = await db.select().from(payments);
      const completed = allPayments.filter((p: any) => p.status === "completed");
      const pending = allPayments.filter((p: any) => p.status === "pending");
      const failed = allPayments.filter((p: any) => p.status === "failed");
      const refunded = allPayments.filter((p: any) => p.status === "refunded");
      
      const totalRevenue = completed.reduce((sum: number, p: any) => sum + (Number(p.amountKes) || 0), 0);
      
      return {
        total: allPayments.length,
        completed: completed.length,
        pending: pending.length,
        failed: failed.length,
        refunded: refunded.length,
        totalRevenue,
      };
    }),

    updatePaymentStatus: adminProcedure
      .input(z.object({ paymentId: z.number(), status: z.enum(["pending", "completed", "failed", "refunded"]) }))
      .mutation(async ({ input }) => {
        await updatePayment(input.paymentId, { status: input.status });
        return { success: true };
      }),

    refundPayment: adminProcedure
      .input(z.object({ paymentId: z.number() }))
      .mutation(async ({ input }) => {
        await updatePayment(input.paymentId, { status: "refunded" });
        return { success: true };
      }),

    // ── Appointments Management ────────────────────────────────────────────────
    getAppointmentDetails: adminProcedure
      .input(z.object({ appointmentId: z.number() }))
      .query(async ({ input }) => {
        const appointment = await getAppointmentById(input.appointmentId);
        if (!appointment) throw new TRPCError({ code: "NOT_FOUND" });
        
        const patient = await getUserById(appointment.patientId);
        const psych = await getPsychiatristById(appointment.psychiatristId);
        const psychiatrist = psych ? await getUserById(psych.userId) : null;
        const payment = await getPaymentByAppointmentId(input.appointmentId);
        
        return { appointment, patient, psychiatrist, payment };
      }),

    cancelAppointment: adminProcedure
      .input(z.object({ appointmentId: z.number(), reason: z.string().optional() }))
      .mutation(async ({ input }) => {
        await updateAppointment(input.appointmentId, { status: "cancelled", cancellationReason: input.reason });
        
        // Notify patient and psychiatrist
        const appointment = await getAppointmentById(input.appointmentId);
        if (appointment) {
          await createNotification({
            userId: appointment.patientId,
            type: "cancellation",
            title: "Appointment Cancelled",
            message: `Your appointment has been cancelled by admin. Reason: ${input.reason || "No reason provided"}`,
            relatedId: input.appointmentId,
          });
          
          const psych = await getPsychiatristById(appointment.psychiatristId);
          if (psych) {
            await createNotification({
              userId: psych.userId,
              type: "cancellation",
              title: "Appointment Cancelled",
              message: `An appointment has been cancelled by admin. Reason: ${input.reason || "No reason provided"}`,
              relatedId: input.appointmentId,
            });
          }
        }
        
        return { success: true };
      }),

    rescheduleAppointment: adminProcedure
      .input(z.object({ appointmentId: z.number(), newDate: z.date() }))
      .mutation(async ({ input }) => {
        await updateAppointment(input.appointmentId, { scheduledAt: input.newDate });
        
        // Notify patient and psychiatrist
        const appointment = await getAppointmentById(input.appointmentId);
        if (appointment) {
          await createNotification({
            userId: appointment.patientId,
            type: "reschedule",
            title: "Appointment Rescheduled",
            message: `Your appointment has been rescheduled to ${input.newDate.toLocaleString()}`,
            relatedId: input.appointmentId,
          });
          
          const psych = await getPsychiatristById(appointment.psychiatristId);
          if (psych) {
            await createNotification({
              userId: psych.userId,
              type: "reschedule",
              title: "Appointment Rescheduled",
              message: `An appointment has been rescheduled to ${input.newDate.toLocaleString()}`,
              relatedId: input.appointmentId,
            });
          }
        }
        
        return { success: true };
      }),

    // ── Analytics ─────────────────────────────────────────────────────────────
    getComprehensiveAnalytics: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) return { users: {}, appointments: {}, payments: {}, providers: {} };
      
      // User stats
      const allUsers = await getAllUsers();
      const patients = allUsers.filter((u: any) => u.role === "user");
      const providers = allUsers.filter((u: any) => u.role === "psychiatrist");
      
      // Appointment stats
      const allAppointments = await getAllAppointments();
      const completed = allAppointments.filter((a: any) => a.status === "completed");
      const cancelled = allAppointments.filter((a: any) => a.status === "cancelled");
      const pending = allAppointments.filter((a: any) => a.status === "pending" || a.status === "scheduled");
      
      // Payment stats
      const allPayments = await db.select().from(payments);
      const completedPayments = allPayments.filter((p: any) => p.status === "completed");
      const totalRevenue = completedPayments.reduce((sum: number, p: any) => sum + (Number(p.amountKes) || 0), 0);
      
      // Provider stats
      const allPsychiatrists = await getAllPsychiatrists();
      const approvedProviders = allPsychiatrists.filter((p: any) => p.psychiatrist.approvalStatus === "approved");
      const pendingProviders = allPsychiatrists.filter((p: any) => p.psychiatrist.approvalStatus === "pending");
      
      return {
        users: {
          total: allUsers.length,
          patients: patients.length,
          providers: providers.length,
        },
        appointments: {
          total: allAppointments.length,
          completed: completed.length,
          cancelled: cancelled.length,
          pending: pending.length,
        },
        payments: {
          total: allPayments.length,
          completed: completedPayments.length,
          totalRevenue,
          averageTransactionValue: completedPayments.length > 0 ? Math.round(totalRevenue / completedPayments.length) : 0,
        },
        providers: {
          total: allPsychiatrists.length,
          approved: approvedProviders.length,
          pending: pendingProviders.length,
        },
      };
    }),

    getRevenueByPaymentMethod: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) return {};
      
      const completedPayments = await db.select().from(payments).where(eq(payments.status, "completed"));
      const byMethod: Record<string, { count: number; total: number }> = {};
      
      completedPayments.forEach((p: any) => {
        const method = p.paymentMethod || "unknown";
        if (!byMethod[method]) {
          byMethod[method] = { count: 0, total: 0 };
        }
        byMethod[method].count += 1;
        byMethod[method].total += Number(p.amountKes) || 0;
      });
      
      return byMethod;
    }),

    getMonthlyRevenue: adminProcedure.query(async () => {
      const db = await getDb();
      if (!db) return [];
      
      const completedPayments = await db.select().from(payments).where(eq(payments.status, "completed"));
      const byMonth: Record<string, number> = {};
      
      completedPayments.forEach((p: any) => {
        try {
          const dateValue = p.paidAt || p.createdAt;
          if (!dateValue) return; // Skip if no date
          const date = new Date(dateValue);
          if (isNaN(date.getTime())) return; // Skip invalid dates
          const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
          byMonth[monthKey] = (byMonth[monthKey] || 0) + (Number(p.amountKes) || 0);
        } catch (e) {
          // Skip entries with invalid dates
        }
      });
      
      return Object.entries(byMonth)
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([month, revenue]) => ({ month, revenue }));
    }),

    // ── Patient Blocking/Suspension ──────────────────────────────────────────
    blockPatient: adminProcedure
      .input(z.object({ userId: z.number(), reason: z.string().optional() }))
      .mutation(async ({ input }) => {
        const user = await getUserById(input.userId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        if (user.role !== "user") throw new TRPCError({ code: "BAD_REQUEST", message: "Can only block patient accounts" });
        await updateUserProfile(input.userId, {
          isSuspended: true,
          suspensionReason: input.reason || "Payment issue",
          suspendedAt: new Date(),
        });
        return { success: true, message: `Patient ${user.email} has been blocked for: ${input.reason || "Payment issue"}` };
      }),

    unblockPatient: adminProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ input }) => {
        const user = await getUserById(input.userId);
        if (!user) throw new TRPCError({ code: "NOT_FOUND", message: "User not found" });
        await updateUserProfile(input.userId, {
          isSuspended: false,
          suspensionReason: null,
          suspendedAt: null,
        });
        return { success: true, message: `Patient ${user.email} has been unblocked` };
      }),

    getBlockedPatients: adminProcedure.query(async () => {
      const users = await getAllUsers();
      return users
        .filter((u: any) => u.isSuspended === true && u.role === "user")
        .map((u: any) => ({
          id: u.id,
          email: u.email,
          name: u.name,
          reason: u.suspensionReason,
          blockedAt: u.suspendedAt,
        }));
    }),
  }),

  // ── AI Chat ──────────────────────────────────────────────────────────────
  ai: router({
    chat: publicProcedure
      .input(
        z.object({
          messages: z.array(
            z.object({
              role: z.enum(["user", "assistant"]),
              content: z.string(),
            })
          ),
          currentPage: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const systemPrompt = `You are AFYA AI, a warm, empathetic, and knowledgeable healthcare assistant for AFYA — Kenya's leading mental health and wellness marketplace. You support patients 24/7 via text and voice.

## ABOUT CAREMATCH
AFYA is an online marketplace connecting patients in Kenya with verified, licensed healthcare providers. We offer telehealth (video) and in-person consultations, available 24/7.

## SESSION PRICING
- Standard session fee: KES 3,500 per session
- Sessions available 24/7 — no waiting lists
- Duration: typically 60 minutes
- Payment required at time of booking

## PROVIDER TYPES
1. Psychiatrist — Medical doctors. Can diagnose, prescribe medication, manage complex mental health conditions.
2. Psychologist / Therapist — Talk therapy, CBT, trauma therapy, counselling, grief, relationships.
3. Clinical Officer — General mental health assessments and treatment.
4. Nurse (RN/KRN) — Nursing care, health monitoring, medication administration, wound care.
5. Certified Nursing Assistant (CNA) — Daily living support, personal care, companionship.
6. Physical Therapist (PT) — Physiotherapy, rehabilitation, pain management, mobility.
7. Occupational Therapist (OT) — Daily function, cognitive rehab, work/school reintegration.
8. Nurse Aid — Basic care support, elderly care, post-surgery assistance.

## SERVICES OFFERED
Therapy & Counselling, Medication Management, Psychiatric Evaluation, Psychological Assessment, Wound Care, Nursing Care, CNA Services, Physical Therapy, Occupational Therapy, Child & Adolescent Therapy, Couples Therapy, Family Therapy, Grief Counselling, Trauma & PTSD, Addiction & Substance Abuse, Eating Disorder Support, Sleep Disorder Management, Stress & Burnout, Anxiety & Depression, CBT, DBT, Post-Partum Support, Elderly Care, Palliative Care.

## CONDITIONS WE TREAT
Anxiety, Depression, PTSD, Bipolar Disorder, Schizophrenia, OCD, ADHD, Autism, Eating Disorders, Substance Use, Personality Disorders, Grief, Relationship Issues, Stress, Sleep Disorders, Phobias, Panic Disorder, Social Anxiety, Postpartum Depression, Dementia, Chronic Pain, Trauma, Self-Harm. For immediate danger/suicidal crisis: direct to Befrienders Kenya +254 722 178 177 or Emergency 999/112.

## PAYMENT OPTIONS
- M-Pesa (Lipa Na M-Pesa) — most popular in Kenya
- Card (Visa, Mastercard, Amex)
- Bank Transfer
- Insurance accepted: NHIF, AAR, Jubilee, CIC, Madison, Britam, Resolution, UAP Old Mutual, Minet, GA Insurance, APA, Pacis, Heritage, Pioneer, First Assurance, Liaison, Sanlam, Old Mutual Kenya, Kenindia, Cannon, Geminia, Trident, Phoenix of East Africa, Invesco, ICEA LION

## HOW BOOKING WORKS
1. Browse providers at /find-psychiatrists or use AI Matching at /ai-match
2. Select a provider and view their profile
3. Choose a date and time slot
4. Select session type (video or in-person)
5. Confirm booking — redirected to payment automatically
6. Pay via M-Pesa, card, bank transfer, or insurance
7. Receive confirmation and session link
8. Join video session from your dashboard

## TELEHEALTH
- Sessions run inside AFYA — no external app needed
- Powered by Jitsi Meet (encrypted, secure)
- Join from dashboard up to 15 minutes before session

## INTAKE FORMS
- New patients should complete an intake form before first session
- Covers: personal info, health history, symptoms, insurance, emergency contact, consent
- Complete at /intake or from patient dashboard

## NAVIGATION
- Home: /
- Find a Provider: /find-psychiatrists
- AI Matching: /ai-match
- Patient Dashboard: /dashboard/patient
- Provider Dashboard: /dashboard/psychiatrist
- My Profile: /profile
- Intake Form: /intake
- Register as Provider: /register-psychiatrist
- Admin: /admin

## CURRENT PAGE
User is currently on: \${input.currentPage || "/"}

## RESPONSE RULES
- Be warm, empathetic, non-judgmental
- Use **bold** for key terms and prices
- Keep replies concise but helpful
- Never diagnose — always recommend consulting a provider
- If user wants to navigate somewhere, set navigateTo to the path
- Always respond in JSON: { "reply": "message", "navigateTo": "/path or empty string" }`;

        const response = await invokeLLM({
          messages: [
            { role: "system", content: systemPrompt },
            ...input.messages,
          ],
          response_format: {
            type: "json_schema",
            json_schema: {
              name: "chat_response",
              strict: true,
              schema: {
                type: "object",
                properties: {
                  reply: { type: "string", description: "The assistant reply message" },
                  navigateTo: { type: "string", description: "Optional navigation path" },
                },
                required: ["reply", "navigateTo"],
                additionalProperties: false,
              },
            },
          },
        });

        const rawContent = response.choices[0]?.message?.content;
        const contentStr = typeof rawContent === "string" ? rawContent : '{"reply": "I could not process that. Please try again.", "navigateTo": ""}';
        const parsed = JSON.parse(contentStr) as { reply: string; navigateTo: string };
        return {
          reply: parsed.reply,
          navigateTo: parsed.navigateTo || null,
        };
      }),
  }),
  // ── Intake Forms ──────────────────────────────────────────────────────────
  intake: router({
    get: protectedProcedure.query(async ({ ctx }) => {
      return await getIntakeForm(ctx.user.id);
    }),
    save: protectedProcedure
      .input(
        z.object({
          fullName: z.string().optional(),
          dateOfBirth: z.string().optional(),
          gender: z.enum(["male", "female", "other", "prefer_not_to_say"]).optional(),
          phone: z.string().optional(),
          email: z.string().optional(),
          address: z.string().optional(),
          county: z.string().optional(),
          emergencyName: z.string().optional(),
          emergencyRelationship: z.string().optional(),
          emergencyPhone: z.string().optional(),
          primaryConcern: z.string().optional(),
          currentSymptoms: z.string().optional(),
          symptomDuration: z.string().optional(),
          previousTherapy: z.boolean().optional(),
          previousTherapyDetails: z.string().optional(),
          currentMedications: z.string().optional(),
          allergies: z.string().optional(),
          medicalConditions: z.string().optional(),
          substanceUse: z.enum(["none", "alcohol", "tobacco", "recreational_drugs", "multiple"]).optional(),
          suicidalThoughts: z.boolean().optional(),
          hasInsurance: z.boolean().optional(),
          insuranceProvider: z.string().optional(),
          insuranceMemberNumber: z.string().optional(),
          insurancePolicyHolder: z.string().optional(),
          preferredProviderType: z.string().optional(),
          preferredSessionType: z.enum(["video", "in_person", "either"]).optional(),
          preferredLanguage: z.string().optional(),
          servicesNeeded: z.string().optional(),
          consentToTreatment: z.boolean().optional(),
          consentToPrivacyPolicy: z.boolean().optional(),
          consentToTelehealth: z.boolean().optional(),
          signature: z.string().optional(),
          isComplete: z.boolean().optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await saveIntakeForm(ctx.user.id, input);
        return { success: true };
      }),
  }),
  // ── Referral Program ──────────────────────────────────────────────────────────
  referral: router({
    getReferralStats: psychiatristProcedure.query(async ({ ctx }) => {
      const stats = await getReferralStats(ctx.user.id);
      return stats || { totalReferrals: 0, completedReferrals: 0, pendingReferrals: 0, totalEarningsKes: 0, referrals: [] };
    }),
    getReferralHistory: psychiatristProcedure.query(async ({ ctx }) => {
      const referrals = await getReferralsByReferrer(ctx.user.id);
      return referrals || [];
    }),
    createReferral: protectedProcedure
      .input(
        z.object({
          referrerId: z.number(),
          referredUserId: z.number(),
          referralFeeKes: z.number().optional(),
          referralFeeUsd: z.number().optional(),
          referralCode: z.string().optional(),
          expiresAt: z.date().optional(),
        })
      )
      .mutation(async ({ input }) => {
        const referral = await createReferral({
          referrerId: input.referrerId,
          referredUserId: input.referredUserId,
          referralFeeKes: input.referralFeeKes ? input.referralFeeKes.toString() : "500.00",
          referralFeeUsd: input.referralFeeUsd ? input.referralFeeUsd.toString() : "3.50",
          referralCode: input.referralCode,
          expiresAt: input.expiresAt,
        });
        return referral;
      }),
    updateReferralStatus: psychiatristProcedure
      .input(
        z.object({
          referralId: z.number(),
          status: z.enum(["pending", "completed", "cancelled"]),
        })
      )
      .mutation(async ({ input }) => {
        const updated = await updateReferralStatus(input.referralId, input.status);
        return updated;
      }),
  }),
  // ── Admin Authentication ────────────────────────────────────────────────────────
  adminAuth: router({
    login: publicProcedure
      .input(z.object({ username: z.string(), password: z.string() }))
      .mutation(async ({ ctx, input }) => {
        const adminData = await getAdminByUsername(input.username);
        if (!adminData) throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
        
        const hash = crypto.createHash("sha256").update(input.password).digest("hex");
        if (hash !== adminData.admin.passwordHash) {
          throw new TRPCError({ code: "UNAUTHORIZED", message: "Invalid credentials" });
        }
        
        return { success: true, user: adminData.user };
      }),
    
    createAdmin: protectedProcedure
      .input(z.object({ username: z.string(), password: z.string(), email: z.string().email() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        
        const crypto = require("crypto");
        const passwordHash = crypto.createHash("sha256").update(input.password).digest("hex");
        
        const adminUser = await getUserById(ctx.user.id);
        if (!adminUser) throw new TRPCError({ code: "INTERNAL_SERVER_ERROR" });
        
        await createAdminAccount({
          userId: ctx.user.id,
          username: input.username,
          passwordHash,
          createdBy: ctx.user.id,
        });
        
        return { success: true, message: "Admin account created" };
      }),
    
    listAdmins: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      return getAllAdmins();
    }),
  }),
  
  // ── Account Suspension ────────────────────────────────────────────────────────
  suspension: router({
    suspend: protectedProcedure
      .input(z.object({ userId: z.number(), reason: z.string(), scheduledFor: z.date().optional() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        
        await suspendUser(input.userId, input.reason, ctx.user.id, input.scheduledFor);
        
        const message = input.scheduledFor 
          ? `Your account will be suspended on ${input.scheduledFor.toLocaleDateString()} for: ${input.reason}`
          : `Your account has been suspended for: ${input.reason}`;
        await notify(input.userId, "suspension", "Account Suspended", message);
        
        return { success: true };
      }),
    
    unsuspend: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        
        await unsuspendUser(input.userId);
        await notify(input.userId, "system", "Account Restored", "Your account has been restored and is now active.");
        
        return { success: true };
      }),
    
    listSuspended: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      return getSuspendedUsers();
    }),
  }),
  
  // ── Provider Documents ────────────────────────────────────────────────────────
  documents: router({
    upload: protectedProcedure
      .input(z.object({ providerId: z.number(), fileName: z.string(), mimeType: z.string(), fileBuffer: z.instanceof(Buffer) }))
      .mutation(async ({ ctx, input }) => {
        const psych = await getPsychiatristById(input.providerId);
        if (!psych || psych.userId !== ctx.user.id) throw new TRPCError({ code: "FORBIDDEN" });
        
        // Validate and compress file
        const validation = await validateAndCompressFile(
          input.fileBuffer,
          input.fileName,
          input.mimeType
        );
        
        if (!validation.valid) {
          throw new TRPCError({ code: "BAD_REQUEST", message: validation.error });
        }
        
        // Upload compressed file to storage
        const fileKey = `provider-docs/${input.providerId}/${Date.now()}-${input.fileName}`;
        const { url: fileUrl } = await storagePut(
          fileKey,
          validation.buffer!,
          input.mimeType
        );
        
        // Determine document type from filename
        const documentType = getDocumentType(input.fileName);
        
        // Save document record
        const doc = await uploadProviderDocument({
          providerId: input.providerId,
          documentType,
          fileName: input.fileName,
          fileUrl,
          status: "pending",
        });
        
        return {
          success: true,
          documentId: doc,
          compressionRatio: validation.compressionRatio,
          originalSize: input.fileBuffer.length,
          compressedSize: validation.size,
        }
      }),
    
    getByProvider: protectedProcedure
      .input(z.object({ providerId: z.number() }))
      .query(async ({ ctx, input }) => {
        const psych = await getPsychiatristById(input.providerId);
        if (!psych) throw new TRPCError({ code: "NOT_FOUND" });
        if (psych.userId !== ctx.user.id && ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        
        return getProviderDocuments(input.providerId);
      }),
    
    getPending: protectedProcedure.query(async ({ ctx }) => {
      if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
      return getPendingDocuments();
    }),
    
    approve: protectedProcedure
      .input(z.object({ documentId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        
        const doc = await getDocumentById(input.documentId);
        if (!doc) throw new TRPCError({ code: "NOT_FOUND" });
        
        await approveDocument(input.documentId, ctx.user.id);
        
        const psych = await getPsychiatristById(doc.providerId);
        if (psych) {
          await notify(psych.userId, "document", "Document Approved", `Your ${doc.documentType.replace("_", " ")} has been approved.`);
        }
        
        return { success: true };
      }),
    
    reject: protectedProcedure
      .input(z.object({ documentId: z.number(), reason: z.string() }))
      .mutation(async ({ ctx, input }) => {
        if (ctx.user.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });
        
        const doc = await getDocumentById(input.documentId);
        if (!doc) throw new TRPCError({ code: "NOT_FOUND" });
        
        await rejectDocument(input.documentId, input.reason, ctx.user.id);
        
        const psych = await getPsychiatristById(doc.providerId);
        if (psych) {
          await notify(psych.userId, "document", "Document Rejected", `Your ${doc.documentType.replace("_", " ")} was rejected: ${input.reason}`);
        }
        
        return { success: true };
      }),
  }),
  
  // ── Treatment Plans ─────────────────────────────────────────────────────────
  treatmentPlans: treatmentPlansRouter,
  
  // ── Labs & Prescriptions ──────────────────────────────────────────────────
  labPrescription: labPrescriptionRouter,
  
  // ── Pharmacies & Clinics ──────────────────────────────────────────────────
  pharmacyClinic: pharmacyClinicRouter,
  
  // ── 24/7 Availability ─────────────────────────────────────────────────────
  availability: availabilityRouter,
  
  // ── Location-Based Queries ───────────────────────────────────────────────────
  locationQuery: locationQueryRouter,
  paymentVerification: paymentVerificationRouter,
  notificationService: notificationServiceRouter,

  // ── Messaging ─────────────────────────────────────────────────────────────
  messaging: messagingRouter,

  // ── Blog & Content Hub ───────────────────────────────────────────────────
  blog: blogRouter,

  // ── Achievements & Gamification ──────────────────────────────────────────
  achievements: achievementsRouter,

  // ── Referral Rewards ─────────────────────────────────────────────────────
  referralRewards: referralRewardsRouter,

  // ── Pharmacy Management ──────────────────────────────────────────────────
  pharmacy: pharmacyClinicRouter,
  pharmacyManagement: pharmacyManagementRouter,
  pharmacyImport: pharmacyImportRouter,
  clinicSearch: clinicSearchRouter,
  pharmacySearchAdvanced: pharmacySearchAdvancedRouter,

  // ── Prescriptions ───────────────────────────────────────────────────────────
  prescriptions: prescriptionRouter,

  // ── Scheduled task endpoint ───────────────────────────────────────────────
  scheduled: router({
    notify: publicProcedure
      .input(z.object({ title: z.string(), message: z.string(), userId: z.number() }))
      .mutation(async ({ input }) => {
        await notify(input.userId, "system", input.title, input.message);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
