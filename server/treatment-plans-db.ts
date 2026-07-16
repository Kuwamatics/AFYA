import { getDb } from "./db";
import { treatmentPlans, treatmentPlanGoals, TreatmentPlan, InsertTreatmentPlan, TreatmentPlanGoal, InsertTreatmentPlanGoal } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

/**
 * Create a new treatment plan
 */
export async function createTreatmentPlan(data: InsertTreatmentPlan) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(treatmentPlans).values(data);
  const header = Array.isArray(result) ? result[0] : result;
  if (!header?.insertId) return null;
  const rows = await db.select().from(treatmentPlans).where(eq(treatmentPlans.id, header.insertId)).limit(1);
  return rows[0] || null;
}

/**
 * Get treatment plan by ID with all goals
 */
export async function getTreatmentPlanWithGoals(treatmentPlanId: number) {
  const db = await getDb();
  if (!db) return null;
  
  const [plan] = await db
    .select()
    .from(treatmentPlans)
    .where(eq(treatmentPlans.id, treatmentPlanId))
    .limit(1);
  
  if (!plan) return null;
  
  const goals = await db
    .select()
    .from(treatmentPlanGoals)
    .where(eq(treatmentPlanGoals.treatmentPlanId, treatmentPlanId))
    .orderBy(treatmentPlanGoals.goalType);
  
  return { ...plan, goals };
}

/**
 * Get treatment plans for a patient
 */
export async function getPatientTreatmentPlans(patientId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const plans = await db
    .select()
    .from(treatmentPlans)
    .where(eq(treatmentPlans.patientId, patientId))
    .orderBy(treatmentPlans.createdAt);
  
  // Fetch goals for each plan
  const plansWithGoals = await Promise.all(
    plans.map(async (plan: TreatmentPlan) => {
      const goals = await db
        .select()
        .from(treatmentPlanGoals)
        .where(eq(treatmentPlanGoals.treatmentPlanId, plan.id))
        .orderBy(treatmentPlanGoals.goalType);
      return { ...plan, goals };
    })
  );
  
  return plansWithGoals;
}

/**
 * Get treatment plans for a psychiatrist
 */
export async function getPsychiatristTreatmentPlans(psychiatristId: number) {
  const db = await getDb();
  if (!db) return [];
  
  const plans = await db
    .select()
    .from(treatmentPlans)
    .where(eq(treatmentPlans.psychiatristId, psychiatristId))
    .orderBy(treatmentPlans.createdAt);
  
  // Fetch goals for each plan
  const plansWithGoals = await Promise.all(
    plans.map(async (plan: TreatmentPlan) => {
      const goals = await db
        .select()
        .from(treatmentPlanGoals)
        .where(eq(treatmentPlanGoals.treatmentPlanId, plan.id))
        .orderBy(treatmentPlanGoals.goalType);
      return { ...plan, goals };
    })
  );
  
  return plansWithGoals;
}

/**
 * Add a goal to a treatment plan
 */
export async function addGoalToTreatmentPlan(data: InsertTreatmentPlanGoal) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(treatmentPlanGoals).values(data);
  const header = Array.isArray(result) ? result[0] : result;
  if (!header?.insertId) return null;
  const rows = await db.select().from(treatmentPlanGoals).where(eq(treatmentPlanGoals.id, header.insertId)).limit(1);
  return rows[0] || null;
}

/**
 * Update a treatment plan goal
 */
export async function updateTreatmentPlanGoal(goalId: number, updates: Partial<TreatmentPlanGoal>) {
  const db = await getDb();
  if (!db) return null;
  
  const { id, ...updateData } = updates;
  await db
    .update(treatmentPlanGoals)
    .set(updateData)
    .where(eq(treatmentPlanGoals.id, goalId));
  
  const [updated] = await db
    .select()
    .from(treatmentPlanGoals)
    .where(eq(treatmentPlanGoals.id, goalId))
    .limit(1);
  
  return updated;
}

/**
 * Update treatment plan
 */
export async function updateTreatmentPlan(planId: number, updates: Partial<TreatmentPlan>) {
  const db = await getDb();
  if (!db) return null;
  
  const { id, ...updateData } = updates;
  await db
    .update(treatmentPlans)
    .set(updateData)
    .where(eq(treatmentPlans.id, planId));
  
  const [updated] = await db
    .select()
    .from(treatmentPlans)
    .where(eq(treatmentPlans.id, planId))
    .limit(1);
  
  return updated;
}

/**
 * Get goals by type (short-term or long-term)
 */
export async function getTreatmentPlanGoalsByType(treatmentPlanId: number, goalType: "short_term" | "long_term") {
  const db = await getDb();
  if (!db) return [];
  
  return db
    .select()
    .from(treatmentPlanGoals)
    .where(
      and(
        eq(treatmentPlanGoals.treatmentPlanId, treatmentPlanId),
        eq(treatmentPlanGoals.goalType, goalType)
      )
    )
    .orderBy(treatmentPlanGoals.createdAt);
}

/**
 * Delete a treatment plan goal
 */
export async function deleteTreatmentPlanGoal(goalId: number) {
  const db = await getDb();
  if (!db) return false;
  
  await db
    .delete(treatmentPlanGoals)
    .where(eq(treatmentPlanGoals.id, goalId));
  
  return true;
}
