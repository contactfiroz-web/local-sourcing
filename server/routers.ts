import { COOKIE_NAME } from "@shared/const";
import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  applyToJob,
  getApplicationsByJob,
  getApplicationsBySeeker,
  getConversations,
  getUserById,
  getEmployerProfile,
  getJobListingById,
  getJobListingsByEmployer,
  getMessageThread,
  getNearbySeekers,
  getNearbyJobs,
  getSeekerProfile,
  getUnreadCount,
  sendMessage,
  setUserRole,
  updateApplicationStatus,
  updateJobListing,
  upsertEmployerProfile,
  upsertSeekerProfile,
  createJobListing,
  createReview,
  getReviewsForTarget,
  savePushSubscription,
  getPushSubscription,
  toggleSavedItem,
  getSavedItems,
  getSavedItemIds,
  toggleJobListingStatus,
  toggleSeekerVisibility,
} from "./db";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { protectedProcedure, publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";

// ── AI Assist router ────────────────────────────────────────────────────
const aiRouter = router({
  assist: protectedProcedure
    .input(z.object({
      context: z.enum(["seeker_profile", "employer_profile", "job_posting", "cover_message", "general"]),
      field: z.string().optional(),
      currentValue: z.string().optional(),
      userMessage: z.string().min(1).max(500),
    }))
    .mutation(async ({ input }) => {
      const systemPrompts: Record<string, string> = {
        seeker_profile: "You are a career coach helping gas station job seekers write compelling profiles. Give concise, practical suggestions in 1-3 sentences. Be encouraging and specific.",
        employer_profile: "You are a hiring consultant helping gas station owners write attractive job listings and profiles. Give concise, practical suggestions in 1-3 sentences.",
        job_posting: "You are a recruitment expert helping gas station owners write effective job postings. Give concise, practical suggestions in 1-3 sentences.",
        cover_message: "You are a career coach helping job seekers write brief, effective cover messages for gas station jobs. Give a concise example message in 2-3 sentences.",
        general: "You are a helpful assistant for LOCAL SOURCING, a gas station job marketplace. Answer questions concisely and helpfully.",
      };
      const systemPrompt = systemPrompts[input.context] ?? systemPrompts.general;
      const userContent = input.field
        ? `Field: ${input.field}\nCurrent value: ${input.currentValue || "(empty)"}\nUser request: ${input.userMessage}`
        : input.userMessage;
      const response = await invokeLLM({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
      });
      const text = response.choices?.[0]?.message?.content ?? "I couldn't generate a suggestion. Please try again.";
      return { text };
    }),
});

export const appRouter = router({
  system: systemRouter,

  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
    setRole: protectedProcedure
      .input(z.object({ userRole: z.enum(["seeker", "employer"]) }))
      .mutation(async ({ ctx, input }) => {
        await setUserRole(ctx.user.id, input.userRole);
        return { success: true };
      }),
  }),

  seeker: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      return getSeekerProfile(ctx.user.id);
    }),
    upsertProfile: protectedProcedure
      .input(
        z.object({
          headline: z.string().max(255).optional(),
          skills: z.string().optional(),
          yearsExperience: z.number().int().min(0).max(50).optional(),
          education: z.string().max(255).optional(),
          bio: z.string().optional(),
          lat: z.number().optional(),
          lng: z.number().optional(),
          locationLabel: z.string().max(255).optional(),
          isVisible: z.boolean().optional(),
          phone: z.string().max(30).optional(),
          contactEmail: z.string().email().max(320).optional(),
          languages: z.string().max(500).optional(),
          shiftAvailability: z.string().max(255).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await upsertSeekerProfile(ctx.user.id, input);
        return getSeekerProfile(ctx.user.id);
      }),
    getNearbySeekers: protectedProcedure
      .input(z.object({ lat: z.number(), lng: z.number(), radiusKm: z.number().default(50) }))
      .query(async ({ input }) => {
        return getNearbySeekers(input.lat, input.lng, input.radiusKm);
      }),
    getApplications: protectedProcedure.query(async ({ ctx }) => {
      return getApplicationsBySeeker(ctx.user.id);
    }),
  }),

  employer: router({
    getProfile: protectedProcedure.query(async ({ ctx }) => {
      return getEmployerProfile(ctx.user.id);
    }),
    upsertProfile: protectedProcedure
      .input(
        z.object({
          stationName: z.string().max(255),
          brand: z.string().max(100).optional(),
          address: z.string().optional(),
          lat: z.number().optional(),
          lng: z.number().optional(),
          description: z.string().optional(),
          phone: z.string().max(30).optional(),
          contactEmail: z.string().email().max(320).optional(),
          languages: z.string().max(500).optional(),
          shiftAvailability: z.string().max(255).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        await upsertEmployerProfile(ctx.user.id, input);
        return getEmployerProfile(ctx.user.id);
      }),
    getJobs: protectedProcedure.query(async ({ ctx }) => {
      const profile = await getEmployerProfile(ctx.user.id);
      if (!profile) return [];
      return getJobListingsByEmployer(profile.userId);
    }),
    postJob: protectedProcedure
      .input(
        z.object({
          title: z.string().max(255),
          description: z.string().optional(),
          requirements: z.string().optional(),
          payMin: z.number().int().optional(),
          payMax: z.number().int().optional(),
          payType: z.enum(["hourly", "salary", "daily"]).default("hourly"),
          jobType: z.enum(["full_time", "part_time", "temporary"]).default("full_time"),
          lat: z.number().optional(),
          lng: z.number().optional(),
          locationLabel: z.string().max(255).optional(),
          stationName: z.string().max(255).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const profile = await getEmployerProfile(ctx.user.id);
        if (!profile) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Set up your station profile first" });
        await createJobListing({
          ...input,
          employerId: ctx.user.id,
          stationName: input.stationName ?? profile.stationName,
          lat: input.lat ?? profile.lat ?? undefined,
          lng: input.lng ?? profile.lng ?? undefined,
          locationLabel: input.locationLabel ?? profile.address ?? undefined,
        });
        return { success: true };
      }),
    updateJob: protectedProcedure
      .input(
        z.object({
          id: z.number().int(),
          title: z.string().max(255).optional(),
          description: z.string().optional(),
          requirements: z.string().optional(),
          payMin: z.number().int().optional(),
          payMax: z.number().int().optional(),
          payType: z.enum(["hourly", "salary", "daily"]).optional(),
          jobType: z.enum(["full_time", "part_time", "temporary"]).optional(),
          status: z.enum(["active", "paused", "closed"]).optional(),
        })
      )
      .mutation(async ({ ctx, input }) => {
        const { id, ...data } = input;
        await updateJobListing(id, ctx.user.id, data);
        return { success: true };
      }),
    getApplicants: protectedProcedure
      .input(z.object({ jobId: z.number().int() }))
      .query(async ({ ctx, input }) => {
        return getApplicationsByJob(input.jobId, ctx.user.id);
      }),
    updateApplicantStatus: protectedProcedure
      .input(z.object({ applicationId: z.number().int(), status: z.enum(["viewed", "accepted", "rejected"]) }))
      .mutation(async ({ ctx, input }) => {
        await updateApplicationStatus(input.applicationId, ctx.user.id, input.status);
        return { success: true };
      }),
  }),

  jobs: router({
    getNearby: protectedProcedure
      .input(z.object({ lat: z.number(), lng: z.number(), radiusKm: z.number().default(50) }))
      .query(async ({ input }) => {
        return getNearbyJobs(input.lat, input.lng, input.radiusKm);
      }),
    getById: protectedProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        return getJobListingById(input.id);
      }),
    submitApplication: protectedProcedure
      .input(z.object({ jobId: z.number().int(), coverMessage: z.string().optional() }))
      .mutation(async ({ ctx, input }) => {
        const job = await getJobListingById(input.jobId);
        if (!job) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found" });
        const result = await applyToJob(ctx.user.id, input.jobId, job.employerId, input.coverMessage);
        return result;
      }),
  }),

  ai: aiRouter,

  reviews: router({
    submit: protectedProcedure
      .input(z.object({
        targetId: z.number().int(),
        targetType: z.enum(["seeker", "employer"]),
        ratingOverall: z.number().int().min(1).max(5),
        ratingManagement: z.number().int().min(1).max(5),
        ratingWorkLifeBalance: z.number().int().min(1).max(5),
        ratingPayBenefits: z.number().int().min(1).max(5),
        ratingTeamCulture: z.number().int().min(1).max(5),
        ratingGrowth: z.number().int().min(1).max(5),
        title: z.string().max(255).optional(),
        body: z.string().optional(),
        workplaceName: z.string().max(255).optional(),
        isAnonymous: z.boolean().default(false),
      }))
      .mutation(async ({ ctx, input }) => {
        const authorRole = (ctx.user as any).userRole as "seeker" | "employer" | null;
        if (!authorRole) throw new TRPCError({ code: "PRECONDITION_FAILED", message: "Select a role first" });
        await createReview({ ...input, authorId: ctx.user.id, authorRole });
        return { success: true };
      }),
    getForTarget: protectedProcedure
      .input(z.object({ targetId: z.number().int(), targetType: z.enum(["seeker", "employer"]) }))
      .query(async ({ input }) => {
        return getReviewsForTarget(input.targetId, input.targetType);
      }),
    getMyReviews: protectedProcedure.query(async ({ ctx }) => {
      const role = (ctx.user as any).userRole as "seeker" | "employer" | null;
      if (!role) return [];
      return getReviewsForTarget(ctx.user.id, role);
    }),
  }),

  notifications: router({
    savePushSub: protectedProcedure
      .input(z.object({ subscription: z.string() }))
      .mutation(async ({ ctx, input }) => {
        await savePushSubscription(ctx.user.id, input.subscription);
        return { success: true };
      }),
    getPushSub: protectedProcedure.query(async ({ ctx }) => {
        const sub = await getPushSubscription(ctx.user.id);
        return sub ? sub.subscription : null;
      }),
  }),

  saved: router({
    toggle: protectedProcedure
      .input(z.object({ itemType: z.enum(["job", "seeker"]), itemId: z.number().int() }))
      .mutation(async ({ ctx, input }) => {
        return toggleSavedItem(ctx.user.id, input.itemType, input.itemId);
      }),
    getIds: protectedProcedure
      .input(z.object({ itemType: z.enum(["job", "seeker"]) }))
      .query(async ({ ctx, input }) => {
        return getSavedItemIds(ctx.user.id, input.itemType);
      }),
    getJobs: protectedProcedure.query(async ({ ctx }) => {
      const saved = await getSavedItems(ctx.user.id, "job");
      if (!saved.length) return [];
      const db = await import("./db").then((m) => m.getDb());
      if (!db) return [];
      const { jobListings } = await import("../drizzle/schema");
      const { inArray } = await import("drizzle-orm");
      const ids = saved.map((s) => s.itemId);
      return db.select().from(jobListings).where(inArray(jobListings.id, ids));
    }),
    getSeekers: protectedProcedure.query(async ({ ctx }) => {
      const saved = await getSavedItems(ctx.user.id, "seeker");
      if (!saved.length) return [];
      const db = await import("./db").then((m) => m.getDb());
      if (!db) return [];
      const { seekerProfiles } = await import("../drizzle/schema");
      const { inArray } = await import("drizzle-orm");
      const ids = saved.map((s) => s.itemId);
      return db.select().from(seekerProfiles).where(inArray(seekerProfiles.userId, ids));
    }),
  }),
  listingToggle: router({
    toggleJob: protectedProcedure
      .input(z.object({ jobId: z.number().int() }))
      .mutation(async ({ ctx, input }) => {
        const result = await toggleJobListingStatus(input.jobId, ctx.user.id);
        if (!result) throw new TRPCError({ code: "NOT_FOUND", message: "Job not found or not yours" });
        return result;
      }),
    toggleSeeker: protectedProcedure
      .mutation(async ({ ctx }) => {
        const result = await toggleSeekerVisibility(ctx.user.id);
        if (!result) throw new TRPCError({ code: "NOT_FOUND", message: "Profile not found" });
        return result;
      }),
  }),
  messages: router({
    getConversations: protectedProcedure.query(async ({ ctx }) => {
      return getConversations(ctx.user.id);
    }),
    getThread: protectedProcedure
      .input(z.object({ partnerId: z.number().int() }))
      .query(async ({ ctx, input }) => {
        return getMessageThread(ctx.user.id, input.partnerId);
      }),
    send: protectedProcedure
      .input(z.object({ receiverId: z.number().int(), content: z.string().min(1).max(2000), jobId: z.number().int().optional() }))
      .mutation(async ({ ctx, input }) => {
        return sendMessage(ctx.user.id, input.receiverId, input.content, input.jobId);
      }),
    getUnreadCount: protectedProcedure.query(async ({ ctx }) => {
      return getUnreadCount(ctx.user.id);
    }),
    getPartnerInfo: protectedProcedure
      .input(z.object({ partnerId: z.number().int() }))
      .query(async ({ input }) => {
        const u = await getUserById(input.partnerId);
        if (!u) return null;
        return { id: u.id, name: u.name, role: (u as any).userRole };
      }),
  }),
});

export type AppRouter = typeof appRouter;
