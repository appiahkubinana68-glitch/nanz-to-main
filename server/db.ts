import { and, desc, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser, users,
  userAnimeLists, InsertUserAnimeList,
  watchHistory, InsertWatchHistory,
  reviews, InsertReview,
  newsletterSubscribers,
} from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ─── Users ────────────────────────────────────────────────────────────────────

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) { console.warn("[Database] Cannot upsert user: database not available"); return; }

  try {
    const values: InsertUser = { openId: user.openId };
    const updateSet: Record<string, unknown> = {};
    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];
    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };
    textFields.forEach(assignNullable);
    if (user.lastSignedIn !== undefined) { values.lastSignedIn = user.lastSignedIn; updateSet.lastSignedIn = user.lastSignedIn; }
    if (user.role !== undefined) { values.role = user.role; updateSet.role = user.role; }
    else if (user.openId === ENV.ownerOpenId) { values.role = 'admin'; updateSet.role = 'admin'; }
    if (!values.lastSignedIn) values.lastSignedIn = new Date();
    if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();
    await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ─── User Anime Lists ─────────────────────────────────────────────────────────

export async function getUserList(userId: number, listType: string) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(userAnimeLists)
    .where(and(eq(userAnimeLists.userId, userId), eq(userAnimeLists.listType, listType as InsertUserAnimeList["listType"])))
    .orderBy(desc(userAnimeLists.addedAt));
}

export async function addToUserList(entry: InsertUserAnimeList) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(userAnimeLists).values(entry).onDuplicateKeyUpdate({
    set: { updatedAt: new Date() },
  });
}

export async function removeFromUserList(userId: number, animeId: number, listType: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(userAnimeLists).where(
    and(
      eq(userAnimeLists.userId, userId),
      eq(userAnimeLists.animeId, animeId),
      eq(userAnimeLists.listType, listType as InsertUserAnimeList["listType"])
    )
  );
}

export async function isInUserList(userId: number, animeId: number, listType: string) {
  const db = await getDb();
  if (!db) return false;
  const result = await db
    .select({ id: userAnimeLists.id })
    .from(userAnimeLists)
    .where(
      and(
        eq(userAnimeLists.userId, userId),
        eq(userAnimeLists.animeId, animeId),
        eq(userAnimeLists.listType, listType as InsertUserAnimeList["listType"])
      )
    )
    .limit(1);
  return result.length > 0;
}

// ─── Watch History ────────────────────────────────────────────────────────────

export async function getWatchHistory(userId: number, limit = 50) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(watchHistory)
    .where(eq(watchHistory.userId, userId))
    .orderBy(desc(watchHistory.viewedAt))
    .limit(limit);
}

export async function addToWatchHistory(entry: InsertWatchHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(watchHistory).values(entry);
}

// ─── Reviews ──────────────────────────────────────────────────────────────────

export async function getAnimeReviews(animeId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: reviews.id,
      userId: reviews.userId,
      userName: users.name,
      score: reviews.score,
      reviewText: reviews.reviewText,
      createdAt: reviews.createdAt,
      updatedAt: reviews.updatedAt,
    })
    .from(reviews)
    .leftJoin(users, eq(reviews.userId, users.id))
    .where(eq(reviews.animeId, animeId))
    .orderBy(desc(reviews.createdAt));
}

export async function getUserReview(userId: number, animeId: number) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db
    .select()
    .from(reviews)
    .where(and(eq(reviews.userId, userId), eq(reviews.animeId, animeId)))
    .limit(1);
  return result[0] ?? undefined;
}

export async function upsertReview(entry: InsertReview) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.insert(reviews).values(entry).onDuplicateKeyUpdate({
    set: { score: entry.score, reviewText: entry.reviewText, updatedAt: new Date() },
  });
}

export async function deleteReview(userId: number, animeId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db.delete(reviews).where(
    and(eq(reviews.userId, userId), eq(reviews.animeId, animeId))
  );
}

export async function getAverageScore(animeId: number): Promise<number | null> {
  const db = await getDb();
  if (!db) return null;
  const result = await db
    .select({ score: reviews.score })
    .from(reviews)
    .where(eq(reviews.animeId, animeId));
  if (!result.length) return null;
  return result.reduce((sum, r) => sum + r.score, 0) / result.length;
}

// ─── Newsletter ───────────────────────────────────────────────────────────────

export async function subscribeNewsletter(email: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  await db
    .insert(newsletterSubscribers)
    .values({ email })
    .onDuplicateKeyUpdate({ set: { subscribedAt: new Date() } });
}
