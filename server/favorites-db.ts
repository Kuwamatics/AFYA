import { getDb } from "./db";
import { favoriteProviders } from "../drizzle/schema";
import { eq, and } from "drizzle-orm";

export async function toggleFavorite(patientId: number, psychiatristId: number) {
  // Check if already favorited
  const database = await getDb();
  if (!database) throw new Error("Database connection failed");
  const existing = await database
    .select()
    .from(favoriteProviders)
    .where(and(eq(favoriteProviders.patientId, patientId), eq(favoriteProviders.psychiatristId, psychiatristId)))
    .limit(1);

  if (existing.length > 0) {
    // Remove from favorites
    await database
      .delete(favoriteProviders)
      .where(and(eq(favoriteProviders.patientId, patientId), eq(favoriteProviders.psychiatristId, psychiatristId)));
    return { isFavorite: false };
  } else {
    // Add to favorites
    await database.insert(favoriteProviders).values({
      patientId,
      psychiatristId,
    });
    return { isFavorite: true };
  }
}

export async function isFavorite(patientId: number, psychiatristId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database connection failed");
  const result = await database
    .select()
    .from(favoriteProviders)
    .where(and(eq(favoriteProviders.patientId, patientId), eq(favoriteProviders.psychiatristId, psychiatristId)))
    .limit(1);

  return result.length > 0;
}

export async function getFavoriteProviderIds(patientId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database connection failed");
  const results = await database
    .select({ psychiatristId: favoriteProviders.psychiatristId })
    .from(favoriteProviders)
    .where(eq(favoriteProviders.patientId, patientId));

  return results.map((r: any) => r.psychiatristId);
}

export async function removeFavorite(patientId: number, psychiatristId: number) {
  const database = await getDb();
  if (!database) throw new Error("Database connection failed");
  await database
    .delete(favoriteProviders)
    .where(and(eq(favoriteProviders.patientId, patientId), eq(favoriteProviders.psychiatristId, psychiatristId)));
}
