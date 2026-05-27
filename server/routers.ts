import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import {
  getUserList, addToUserList, removeFromUserList, isInUserList,
  getWatchHistory, addToWatchHistory,
  getAnimeReviews, getUserReview, upsertReview, deleteReview, getAverageScore,
  subscribeNewsletter,
} from "./db";

export const appRouter = router({
  system: systemRouter,

  // ─── Auth ──────────────────────────────────────────────────────────────────
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // ─── User Lists ────────────────────────────────────────────────────────────
  userList: router({
    getList: protectedProcedure
      .input(z.object({
        listType: z.enum(["watchlist", "favorites", "plan_to_watch", "completed", "dropped"]),
      }))
      .query(async ({ ctx, input }) => {
        return getUserList(ctx.user.id, input.listType);
      }),

    addToList: protectedProcedure
      .input(z.object({
        animeId: z.number(),
        animeTitle: z.string(),
        animeCover: z.string().optional(),
        source: z.string().default("anilist"),
        listType: z.enum(["watchlist", "favorites", "plan_to_watch", "completed", "dropped"]),
      }))
      .mutation(async ({ ctx, input }) => {
        await addToUserList({
          userId: ctx.user.id,
          animeId: input.animeId,
          animeTitle: input.animeTitle,
          animeCover: input.animeCover ?? null,
          source: input.source,
          listType: input.listType,
        });
        return { success: true };
      }),

    removeFromList: protectedProcedure
      .input(z.object({
        animeId: z.number(),
        listType: z.enum(["watchlist", "favorites", "plan_to_watch", "completed", "dropped"]),
      }))
      .mutation(async ({ ctx, input }) => {
        await removeFromUserList(ctx.user.id, input.animeId, input.listType);
        return { success: true };
      }),

    checkInList: protectedProcedure
      .input(z.object({
        animeId: z.number(),
        listType: z.enum(["watchlist", "favorites", "plan_to_watch", "completed", "dropped"]),
      }))
      .query(async ({ ctx, input }) => {
        return { inList: await isInUserList(ctx.user.id, input.animeId, input.listType) };
      }),
  }),

  // ─── Watch History ─────────────────────────────────────────────────────────
  history: router({
    get: protectedProcedure
      .input(z.object({ limit: z.number().default(50) }))
      .query(async ({ ctx, input }) => {
        return getWatchHistory(ctx.user.id, input.limit);
      }),

    add: protectedProcedure
      .input(z.object({
        animeId: z.number(),
        animeTitle: z.string(),
        animeCover: z.string().optional(),
        source: z.string().default("anilist"),
      }))
      .mutation(async ({ ctx, input }) => {
        await addToWatchHistory({
          userId: ctx.user.id,
          animeId: input.animeId,
          animeTitle: input.animeTitle,
          animeCover: input.animeCover ?? null,
          source: input.source,
        });
        return { success: true };
      }),
  }),

  // ─── Reviews ───────────────────────────────────────────────────────────────
  reviews: router({
    getForAnime: publicProcedure
      .input(z.object({ animeId: z.number() }))
      .query(async ({ input }) => {
        return getAnimeReviews(input.animeId);
      }),

    getAverageScore: publicProcedure
      .input(z.object({ animeId: z.number() }))
      .query(async ({ input }) => {
        return { score: await getAverageScore(input.animeId) };
      }),

    getMyReview: protectedProcedure
      .input(z.object({ animeId: z.number() }))
      .query(async ({ ctx, input }) => {
        return getUserReview(ctx.user.id, input.animeId) ?? null;
      }),

    upsert: protectedProcedure
      .input(z.object({
        animeId: z.number(),
        animeTitle: z.string().optional(),
        source: z.string().default("anilist"),
        score: z.number().min(0).max(10),
        reviewText: z.string().max(2000).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        await upsertReview({
          userId: ctx.user.id,
          animeId: input.animeId,
          animeTitle: input.animeTitle ?? null,
          source: input.source,
          score: input.score,
          reviewText: input.reviewText ?? null,
        });
        return { success: true };
      }),

    delete: protectedProcedure
      .input(z.object({ animeId: z.number() }))
      .mutation(async ({ ctx, input }) => {
        await deleteReview(ctx.user.id, input.animeId);
        return { success: true };
      }),
  }),

  // ─── Newsletter ────────────────────────────────────────────────────────────
  newsletter: router({
    subscribe: publicProcedure
      .input(z.object({
        email: z.string().email("Please enter a valid email address"),
      }))
      .mutation(async ({ input }) => {
        await subscribeNewsletter(input.email);
        return { success: true };
      }),
  }),
});

export type AppRouter = typeof appRouter;
