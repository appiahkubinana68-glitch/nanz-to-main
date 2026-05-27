import {
  int, mysqlEnum, mysqlTable, text, timestamp,
  varchar, float, boolean, index, uniqueIndex
} from "drizzle-orm/mysql-core";

// ─── Users ────────────────────────────────────────────────────────────────────
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ─── User Anime Lists ─────────────────────────────────────────────────────────
export const userAnimeLists = mysqlTable(
  "user_anime_lists",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    animeId: int("animeId").notNull(),
    animeTitle: text("animeTitle").notNull(),
    animeCover: text("animeCover"),
    source: varchar("source", { length: 16 }).default("anilist").notNull(), // anilist | jikan
    listType: mysqlEnum("listType", ["watchlist", "favorites", "plan_to_watch", "completed", "dropped"]).notNull(),
    addedAt: timestamp("addedAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    userIdx: index("user_idx").on(table.userId),
    uniqueEntry: uniqueIndex("unique_user_anime_list").on(table.userId, table.animeId, table.listType),
  })
);

export type UserAnimeList = typeof userAnimeLists.$inferSelect;
export type InsertUserAnimeList = typeof userAnimeLists.$inferInsert;

// ─── Watch History ────────────────────────────────────────────────────────────
export const watchHistory = mysqlTable(
  "watch_history",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    animeId: int("animeId").notNull(),
    animeTitle: text("animeTitle").notNull(),
    animeCover: text("animeCover"),
    source: varchar("source", { length: 16 }).default("anilist").notNull(),
    viewedAt: timestamp("viewedAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdx: index("history_user_idx").on(table.userId),
  })
);

export type WatchHistory = typeof watchHistory.$inferSelect;
export type InsertWatchHistory = typeof watchHistory.$inferInsert;

// ─── Reviews ──────────────────────────────────────────────────────────────────
export const reviews = mysqlTable(
  "reviews",
  {
    id: int("id").autoincrement().primaryKey(),
    userId: int("userId").notNull(),
    animeId: int("animeId").notNull(),
    animeTitle: text("animeTitle"),
    source: varchar("source", { length: 16 }).default("anilist").notNull(),
    score: float("score").notNull(), // 0-10
    reviewText: text("reviewText"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    animeIdx: index("review_anime_idx").on(table.animeId),
    userIdx: index("review_user_idx").on(table.userId),
    uniqueReview: uniqueIndex("unique_user_anime_review").on(table.userId, table.animeId),
  })
);

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

// ─── Newsletter Subscribers ───────────────────────────────────────────────────
export const newsletterSubscribers = mysqlTable(
  "newsletter_subscribers",
  {
    id: int("id").autoincrement().primaryKey(),
    email: varchar("email", { length: 320 }).notNull().unique(),
    confirmed: boolean("confirmed").default(false).notNull(),
    subscribedAt: timestamp("subscribedAt").defaultNow().notNull(),
  }
);

export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
export type InsertNewsletterSubscriber = typeof newsletterSubscribers.$inferInsert;
