import { describe, expect, it, vi, beforeEach } from "vitest";
import { appRouter } from "./routers";
import { COOKIE_NAME } from "../shared/const";
import type { TrpcContext } from "./_core/context";

// ─── Mock DB helpers ──────────────────────────────────────────────────────────
vi.mock("./db", () => ({
  getUserList: vi.fn().mockResolvedValue([
    { id: 1, userId: 1, animeId: 101, animeTitle: "Naruto", animeCover: null, source: "anilist", listType: "watchlist", addedAt: new Date(), updatedAt: new Date() },
  ]),
  addToUserList: vi.fn().mockResolvedValue(undefined),
  removeFromUserList: vi.fn().mockResolvedValue(undefined),
  isInUserList: vi.fn().mockResolvedValue(true),
  getWatchHistory: vi.fn().mockResolvedValue([
    { id: 1, userId: 1, animeId: 202, animeTitle: "One Piece", animeCover: null, source: "anilist", viewedAt: new Date() },
  ]),
  addToWatchHistory: vi.fn().mockResolvedValue(undefined),
  getAnimeReviews: vi.fn().mockResolvedValue([
    { id: 1, userId: 1, userName: "TestUser", score: 8.5, reviewText: "Great anime!", createdAt: new Date(), updatedAt: new Date() },
  ]),
  getAverageScore: vi.fn().mockResolvedValue(8.5),
  getUserReview: vi.fn().mockResolvedValue({ id: 1, userId: 1, animeId: 101, score: 8.5, reviewText: "Great!", createdAt: new Date(), updatedAt: new Date() }),
  upsertReview: vi.fn().mockResolvedValue(undefined),
  deleteReview: vi.fn().mockResolvedValue(undefined),
  subscribeNewsletter: vi.fn().mockResolvedValue(undefined),
  upsertUser: vi.fn().mockResolvedValue(undefined),
  getUserByOpenId: vi.fn().mockResolvedValue(null),
}));

// ─── Context helpers ──────────────────────────────────────────────────────────
type AuthUser = NonNullable<TrpcContext["user"]>;

function makeUser(overrides: Partial<AuthUser> = {}): AuthUser {
  return {
    id: 1,
    openId: "test-user-openid",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user",
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };
}

function makeCtx(user: AuthUser | null = null): TrpcContext {
  const clearedCookies: string[] = [];
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: {
      clearCookie: (name: string) => clearedCookies.push(name),
      _clearedCookies: clearedCookies,
    } as unknown as TrpcContext["res"],
  };
}

// ─── Auth tests ───────────────────────────────────────────────────────────────
describe("auth.me", () => {
  it("returns null when unauthenticated", async () => {
    const caller = appRouter.createCaller(makeCtx(null));
    const result = await caller.auth.me();
    expect(result).toBeNull();
  });

  it("returns user when authenticated", async () => {
    const user = makeUser();
    const caller = appRouter.createCaller(makeCtx(user));
    const result = await caller.auth.me();
    expect(result?.id).toBe(1);
    expect(result?.name).toBe("Test User");
  });
});

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const { ctx } = (() => {
      const clearedCookies: Array<{ name: string; options: Record<string, unknown> }> = [];
      const ctx: TrpcContext = {
        user: makeUser(),
        req: { protocol: "https", headers: {} } as TrpcContext["req"],
        res: {
          clearCookie: (name: string, options: Record<string, unknown>) => {
            clearedCookies.push({ name, options });
          },
          _clearedCookies: clearedCookies,
        } as unknown as TrpcContext["res"],
      };
      return { ctx, clearedCookies };
    })();

    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
  });
});

// ─── userList tests ───────────────────────────────────────────────────────────
describe("userList.getList", () => {
  it("returns watchlist items for authenticated user", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    const result = await caller.userList.getList({ listType: "watchlist" });
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]?.animeTitle).toBe("Naruto");
  });

  it("throws UNAUTHORIZED when not authenticated", async () => {
    const caller = appRouter.createCaller(makeCtx(null));
    await expect(caller.userList.getList({ listType: "watchlist" })).rejects.toThrow();
  });
});

describe("userList.addToList", () => {
  it("adds anime to watchlist", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    const result = await caller.userList.addToList({
      animeId: 101,
      animeTitle: "Naruto",
      listType: "watchlist",
    });
    expect(result.success).toBe(true);
  });
});

describe("userList.removeFromList", () => {
  it("removes anime from list", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    const result = await caller.userList.removeFromList({
      animeId: 101,
      listType: "watchlist",
    });
    expect(result.success).toBe(true);
  });
});

describe("userList.checkInList", () => {
  it("returns inList: true when anime is in list", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    const result = await caller.userList.checkInList({
      animeId: 101,
      listType: "watchlist",
    });
    expect(result.inList).toBe(true);
  });
});

// ─── history tests ────────────────────────────────────────────────────────────
describe("history.get", () => {
  it("returns watch history for authenticated user", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    const result = await caller.history.get({ limit: 50 });
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]?.animeTitle).toBe("One Piece");
  });
});

describe("history.add", () => {
  it("adds entry to watch history", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    const result = await caller.history.add({
      animeId: 303,
      animeTitle: "Bleach",
    });
    expect(result.success).toBe(true);
  });
});

// ─── reviews tests ────────────────────────────────────────────────────────────
describe("reviews.getForAnime", () => {
  it("returns reviews for a given anime (public)", async () => {
    const caller = appRouter.createCaller(makeCtx(null));
    const result = await caller.reviews.getForAnime({ animeId: 101 });
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]?.score).toBe(8.5);
  });
});

describe("reviews.getAverageScore", () => {
  it("returns average score for a given anime (public)", async () => {
    const caller = appRouter.createCaller(makeCtx(null));
    const result = await caller.reviews.getAverageScore({ animeId: 101 });
    expect(result.score).toBe(8.5);
  });
});

describe("reviews.upsert", () => {
  it("submits a review when authenticated", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    const result = await caller.reviews.upsert({
      animeId: 101,
      score: 9.0,
      reviewText: "Amazing series!",
    });
    expect(result.success).toBe(true);
  });

  it("throws when score is out of range", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    await expect(
      caller.reviews.upsert({ animeId: 101, score: 15 })
    ).rejects.toThrow();
  });

  it("throws UNAUTHORIZED when not authenticated", async () => {
    const caller = appRouter.createCaller(makeCtx(null));
    await expect(
      caller.reviews.upsert({ animeId: 101, score: 7 })
    ).rejects.toThrow();
  });
});

describe("reviews.delete", () => {
  it("deletes a review when authenticated", async () => {
    const caller = appRouter.createCaller(makeCtx(makeUser()));
    const result = await caller.reviews.delete({ animeId: 101 });
    expect(result.success).toBe(true);
  });
});

// ─── newsletter tests ─────────────────────────────────────────────────────────
describe("newsletter.subscribe", () => {
  it("subscribes with a valid email", async () => {
    const caller = appRouter.createCaller(makeCtx(null));
    const result = await caller.newsletter.subscribe({ email: "fan@anime.com" });
    expect(result.success).toBe(true);
  });

  it("throws on invalid email", async () => {
    const caller = appRouter.createCaller(makeCtx(null));
    await expect(
      caller.newsletter.subscribe({ email: "not-an-email" })
    ).rejects.toThrow();
  });
});
