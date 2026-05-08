import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createCtx(overrides: Partial<TrpcContext["user"]> = {}): TrpcContext {
  const user = {
    id: 1,
    openId: "test-user",
    email: "test@example.com",
    name: "Test User",
    loginMethod: "manus",
    role: "user" as const,
    userRole: null as any,
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
    ...overrides,
  };
  return {
    user,
    req: { protocol: "https", headers: {} } as TrpcContext["req"],
    res: { clearCookie: () => {} } as TrpcContext["res"],
  };
}

// ─── Auth ────────────────────────────────────────────────────────────────────

describe("auth.logout", () => {
  it("clears session cookie and returns success", async () => {
    const cleared: string[] = [];
    const ctx: TrpcContext = {
      ...createCtx(),
      res: { clearCookie: (name: string) => cleared.push(name) } as any,
    };
    const caller = appRouter.createCaller(ctx);
    const result = await caller.auth.logout();
    expect(result.success).toBe(true);
    expect(cleared.length).toBe(1);
  });
});

describe("auth.me", () => {
  it("returns the current user with all expected fields", async () => {
    const ctx = createCtx({ name: "Alice", email: "alice@example.com" });
    const caller = appRouter.createCaller(ctx);
    const me = await caller.auth.me();
    expect(me?.name).toBe("Alice");
    expect(me?.email).toBe("alice@example.com");
    expect(me?.role).toBe("user");
  });

  it("returns null when not authenticated", async () => {
    const ctx: TrpcContext = {
      user: null,
      req: { protocol: "https", headers: {} } as TrpcContext["req"],
      res: { clearCookie: () => {} } as TrpcContext["res"],
    };
    const caller = appRouter.createCaller(ctx);
    const me = await caller.auth.me();
    expect(me).toBeNull();
  });
});

// ─── Jobs ────────────────────────────────────────────────────────────────────

describe("jobs.getNearby", () => {
  it("returns an array (may be empty without DB)", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const jobs = await caller.jobs.getNearby({ lat: 40.7128, lng: -74.006, radiusKm: 10 });
    expect(Array.isArray(jobs)).toBe(true);
  });

  it("accepts different radius values", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const jobs = await caller.jobs.getNearby({ lat: 34.0522, lng: -118.2437, radiusKm: 25 });
    expect(Array.isArray(jobs)).toBe(true);
  });
});

// ─── Seeker ──────────────────────────────────────────────────────────────────

describe("seeker.getProfile", () => {
  it("returns null or profile object without throwing", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const profile = await caller.seeker.getProfile();
    expect(profile === null || typeof profile === "object").toBe(true);
  });
});

describe("seeker.getApplications", () => {
  it("returns an array", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const apps = await caller.seeker.getApplications();
    expect(Array.isArray(apps)).toBe(true);
  });
});

// ─── Employer ────────────────────────────────────────────────────────────────

describe("employer.getProfile", () => {
  it("returns null or profile object without throwing", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const profile = await caller.employer.getProfile();
    expect(profile === null || typeof profile === "object").toBe(true);
  });
});

describe("employer.getJobs", () => {
  it("returns an array", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const jobs = await caller.employer.getJobs();
    expect(Array.isArray(jobs)).toBe(true);
  });
});

describe("employer.getApplicants", () => {
  it("returns an array for a given jobId", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const applicants = await caller.employer.getApplicants({ jobId: 999 });
    expect(Array.isArray(applicants)).toBe(true);
  });
});

// ─── Messages ────────────────────────────────────────────────────────────────

describe("messages.getConversations", () => {
  it("returns an array", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const convos = await caller.messages.getConversations();
    expect(Array.isArray(convos)).toBe(true);
  });
});

describe("messages.getThread", () => {
  it("returns an array for a given partnerId", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const thread = await caller.messages.getThread({ partnerId: 999 });
    expect(Array.isArray(thread)).toBe(true);
  });
});

describe("messages.getUnreadCount", () => {
  it("returns a number", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const count = await caller.messages.getUnreadCount();
    expect(typeof count).toBe("number");
  });
});

describe("messages.getPartnerInfo", () => {
  it("returns null for non-existent user", async () => {
    const ctx = createCtx();
    const caller = appRouter.createCaller(ctx);
    const info = await caller.messages.getPartnerInfo({ partnerId: 99999 });
    expect(info).toBeNull();
  });
});
