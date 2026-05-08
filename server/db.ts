import { and, desc, eq, ne, or, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  InsertUser,
  InsertReview,
  employerProfiles,
  jobApplications,
  jobListings,
  messages,
  reviews,
  savedItems,
  seekerProfiles,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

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

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) throw new Error("User openId is required for upsert");
  const db = await getDb();
  if (!db) return;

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

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }
  if (!values.lastSignedIn) values.lastSignedIn = new Date();
  if (Object.keys(updateSet).length === 0) updateSet.lastSignedIn = new Date();

  await db.insert(users).values(values).onDuplicateKeyUpdate({ set: updateSet });
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ── Seeker Profile ──────────────────────────────────────────────────────────

export async function getSeekerProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(seekerProfiles).where(eq(seekerProfiles.userId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function upsertSeekerProfile(userId: number, data: Partial<typeof seekerProfiles.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db
    .insert(seekerProfiles)
    .values({ userId, ...data })
    .onDuplicateKeyUpdate({ set: data });
}

export async function getNearbySeekers(lat: number, lng: number, radiusKm = 50) {
  const db = await getDb();
  if (!db) return [];
  // Haversine approximation using bounding box for performance
  const latDelta = radiusKm / 111;
  const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));
  return db
    .select({
      id: seekerProfiles.id,
      userId: seekerProfiles.userId,
      headline: seekerProfiles.headline,
      skills: seekerProfiles.skills,
      yearsExperience: seekerProfiles.yearsExperience,
      education: seekerProfiles.education,
      lat: seekerProfiles.lat,
      lng: seekerProfiles.lng,
      locationLabel: seekerProfiles.locationLabel,
      avatarUrl: seekerProfiles.avatarUrl,
      name: users.name,
    })
    .from(seekerProfiles)
    .innerJoin(users, eq(seekerProfiles.userId, users.id))
    .where(
      and(
        eq(seekerProfiles.isVisible, true),
        sql`${seekerProfiles.lat} BETWEEN ${lat - latDelta} AND ${lat + latDelta}`,
        sql`${seekerProfiles.lng} BETWEEN ${lng - lngDelta} AND ${lng + lngDelta}`
      )
    )
    .limit(100);
}

// ── Employer Profile ────────────────────────────────────────────────────────

export async function getEmployerProfile(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(employerProfiles).where(eq(employerProfiles.userId, userId)).limit(1);
  return rows[0] ?? null;
}

export async function upsertEmployerProfile(userId: number, data: Partial<typeof employerProfiles.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db
    .insert(employerProfiles)
    .values({ userId, stationName: data.stationName ?? "My Station", ...data })
    .onDuplicateKeyUpdate({ set: data });
}

// ── Job Listings ────────────────────────────────────────────────────────────

export async function createJobListing(data: typeof jobListings.$inferInsert) {
  const db = await getDb();
  if (!db) return null;
  const result = await db.insert(jobListings).values(data);
  return result;
}

export async function getJobListingsByEmployer(employerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db.select().from(jobListings).where(eq(jobListings.employerId, employerId)).orderBy(desc(jobListings.createdAt));
}

export async function getJobListingById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(jobListings).where(eq(jobListings.id, id)).limit(1);
  return rows[0] ?? null;
}

export async function updateJobListing(id: number, employerId: number, data: Partial<typeof jobListings.$inferInsert>) {
  const db = await getDb();
  if (!db) return;
  await db.update(jobListings).set(data).where(and(eq(jobListings.id, id), eq(jobListings.employerId, employerId)));
}

export async function getNearbyJobs(lat: number, lng: number, radiusKm = 50) {
  const db = await getDb();
  if (!db) return [];
  const latDelta = radiusKm / 111;
  const lngDelta = radiusKm / (111 * Math.cos((lat * Math.PI) / 180));
  return db
    .select()
    .from(jobListings)
    .where(
      and(
        eq(jobListings.status, "active"),
        sql`${jobListings.lat} BETWEEN ${lat - latDelta} AND ${lat + latDelta}`,
        sql`${jobListings.lng} BETWEEN ${lng - lngDelta} AND ${lng + lngDelta}`
      )
    )
    .limit(100);
}

// ── Applications ────────────────────────────────────────────────────────────

export async function applyToJob(seekerId: number, jobId: number, employerId: number, coverMessage?: string) {
  const db = await getDb();
  if (!db) return null;
  const existing = await db
    .select()
    .from(jobApplications)
    .where(and(eq(jobApplications.seekerId, seekerId), eq(jobApplications.jobId, jobId)))
    .limit(1);
  if (existing.length > 0) return existing[0];
  await db.insert(jobApplications).values({ seekerId, jobId, employerId, coverMessage });
  const rows = await db
    .select()
    .from(jobApplications)
    .where(and(eq(jobApplications.seekerId, seekerId), eq(jobApplications.jobId, jobId)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getApplicationsBySeeker(seekerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: jobApplications.id,
      jobId: jobApplications.jobId,
      status: jobApplications.status,
      coverMessage: jobApplications.coverMessage,
      createdAt: jobApplications.createdAt,
      title: jobListings.title,
      stationName: jobListings.stationName,
      locationLabel: jobListings.locationLabel,
      payMin: jobListings.payMin,
      payMax: jobListings.payMax,
      payType: jobListings.payType,
    })
    .from(jobApplications)
    .innerJoin(jobListings, eq(jobApplications.jobId, jobListings.id))
    .where(eq(jobApplications.seekerId, seekerId))
    .orderBy(desc(jobApplications.createdAt));
}

export async function getApplicationsByJob(jobId: number, employerId: number) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select({
      id: jobApplications.id,
      seekerId: jobApplications.seekerId,
      status: jobApplications.status,
      coverMessage: jobApplications.coverMessage,
      createdAt: jobApplications.createdAt,
      headline: seekerProfiles.headline,
      skills: seekerProfiles.skills,
      yearsExperience: seekerProfiles.yearsExperience,
      education: seekerProfiles.education,
      avatarUrl: seekerProfiles.avatarUrl,
      name: users.name,
    })
    .from(jobApplications)
    .innerJoin(seekerProfiles, eq(jobApplications.seekerId, seekerProfiles.userId))
    .innerJoin(users, eq(seekerProfiles.userId, users.id))
    .where(and(eq(jobApplications.jobId, jobId), eq(jobApplications.employerId, employerId)))
    .orderBy(desc(jobApplications.createdAt));
}

export async function updateApplicationStatus(id: number, employerId: number, status: "viewed" | "accepted" | "rejected") {
  const db = await getDb();
  if (!db) return;
  await db.update(jobApplications).set({ status }).where(and(eq(jobApplications.id, id), eq(jobApplications.employerId, employerId)));
}

// ── Messages ────────────────────────────────────────────────────────────────

export async function sendMessage(senderId: number, receiverId: number, content: string, jobId?: number) {
  const db = await getDb();
  if (!db) return null;
  await db.insert(messages).values({ senderId, receiverId, content, jobId });
  const rows = await db
    .select()
    .from(messages)
    .where(and(eq(messages.senderId, senderId), eq(messages.receiverId, receiverId)))
    .orderBy(desc(messages.createdAt))
    .limit(1);
  return rows[0] ?? null;
}

export async function getConversations(userId: number) {
  const db = await getDb();
  if (!db) return [];
  // Get distinct conversation partners
  const sent = await db
    .selectDistinct({ partnerId: messages.receiverId })
    .from(messages)
    .where(eq(messages.senderId, userId));
  const received = await db
    .selectDistinct({ partnerId: messages.senderId })
    .from(messages)
    .where(eq(messages.receiverId, userId));

  const allIds = [...sent.map((r) => r.partnerId), ...received.map((r) => r.partnerId)];
  const partnerIds = allIds.filter((id, idx) => allIds.indexOf(id) === idx);

  const conversations = await Promise.all(
    partnerIds.map(async (partnerId) => {
      const partnerRows = await db!.select().from(users).where(eq(users.id, partnerId)).limit(1);
      const partner = partnerRows[0];
      const lastMsgRows = await db!
        .select()
        .from(messages)
        .where(
          or(
            and(eq(messages.senderId, userId), eq(messages.receiverId, partnerId)),
            and(eq(messages.senderId, partnerId), eq(messages.receiverId, userId))
          )
        )
        .orderBy(desc(messages.createdAt))
        .limit(1);
      const lastMsg = lastMsgRows[0];
      const unreadRows = await db!
        .select({ count: sql<number>`count(*)` })
        .from(messages)
        .where(and(eq(messages.senderId, partnerId), eq(messages.receiverId, userId), eq(messages.isRead, false)));
      const unread = Number(unreadRows[0]?.count ?? 0);
      return { partnerId, partnerName: partner?.name ?? "Unknown", lastMessage: lastMsg?.content ?? "", lastAt: lastMsg?.createdAt ?? new Date(), unread };
    })
  );
  return conversations.sort((a, b) => b.lastAt.getTime() - a.lastAt.getTime());
}

export async function getMessageThread(userId: number, partnerId: number) {
  const db = await getDb();
  if (!db) return [];
  // Mark as read
  await db
    .update(messages)
    .set({ isRead: true })
    .where(and(eq(messages.senderId, partnerId), eq(messages.receiverId, userId), eq(messages.isRead, false)));
  return db
    .select()
    .from(messages)
    .where(
      or(
        and(eq(messages.senderId, userId), eq(messages.receiverId, partnerId)),
        and(eq(messages.senderId, partnerId), eq(messages.receiverId, userId))
      )
    )
    .orderBy(messages.createdAt);
}

export async function getUnreadCount(userId: number) {
  const db = await getDb();
  if (!db) return 0;
  const rows = await db
    .select({ count: sql<number>`count(*)` })
    .from(messages)
    .where(and(eq(messages.receiverId, userId), eq(messages.isRead, false)));
  return Number(rows[0]?.count ?? 0);
}

export async function setUserRole(userId: number, userRole: "seeker" | "employer") {
  const db = await getDb();
  if (!db) return;
  await db.update(users).set({ userRole }).where(eq(users.id, userId));
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return rows[0] ?? null;
}

// ── Reviews ─────────────────────────────────────────────────────────────────

export async function createReview(data: InsertReview) {
  const db = await getDb();
  if (!db) return;
  await db.insert(reviews).values(data);
}

export async function getReviewsForTarget(
  targetId: number,
  targetType: "seeker" | "employer"
) {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(reviews)
    .where(and(eq(reviews.targetId, targetId), eq(reviews.targetType, targetType)))
    .orderBy(reviews.createdAt);
}

// ── Push Subscriptions ───────────────────────────────────────────────────────
// Store push subscriptions as a simple JSON blob per user
// We reuse the messages table concept but store in a dedicated in-memory map
// For production, add a push_subscriptions table; for now use a simple DB approach
import { varchar as varcharType } from "drizzle-orm/mysql-core";

// We'll store push subscriptions in the users table as a text field via raw SQL
export async function savePushSubscription(userId: number, subscription: string) {
  const db = await getDb();
  if (!db) return;
  // Use raw SQL to upsert into a push_subscriptions table (created separately)
  await db.execute(
    sql`INSERT INTO push_subscriptions (userId, subscription, createdAt, updatedAt)
        VALUES (${userId}, ${subscription}, NOW(), NOW())
        ON DUPLICATE KEY UPDATE subscription = ${subscription}, updatedAt = NOW()`
  );
}

export async function getPushSubscription(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const rows = await db.execute(
    sql`SELECT subscription FROM push_subscriptions WHERE userId = ${userId} LIMIT 1`
  ) as any;
  const data = Array.isArray(rows) ? rows[0] : rows;
  if (Array.isArray(data) && data.length > 0) return data[0] as { subscription: string };
  return null;
}

// ── Saved Items ──────────────────────────────────────────────────────────────
export async function toggleSavedItem(userId: number, itemType: "job" | "seeker", itemId: number) {
  const db = await getDb();
  if (!db) return { saved: false };
  const existing = await db
    .select()
    .from(savedItems)
    .where(and(eq(savedItems.userId, userId), eq(savedItems.itemType, itemType), eq(savedItems.itemId, itemId)))
    .limit(1);
  if (existing.length > 0) {
    await db.delete(savedItems).where(eq(savedItems.id, existing[0].id));
    return { saved: false };
  } else {
    await db.insert(savedItems).values({ userId, itemType, itemId });
    return { saved: true };
  }
}

export async function getSavedItems(userId: number, itemType: "job" | "seeker") {
  const db = await getDb();
  if (!db) return [];
  return db
    .select()
    .from(savedItems)
    .where(and(eq(savedItems.userId, userId), eq(savedItems.itemType, itemType)))
    .orderBy(savedItems.createdAt);
}

export async function getSavedItemIds(userId: number, itemType: "job" | "seeker") {
  const db = await getDb();
  if (!db) return [];
  const rows = await db
    .select({ itemId: savedItems.itemId })
    .from(savedItems)
    .where(and(eq(savedItems.userId, userId), eq(savedItems.itemType, itemType)));
  return rows.map((r) => r.itemId);
}

// ── Listing Toggle ───────────────────────────────────────────────────────────
export async function toggleJobListingStatus(jobId: number, employerId: number) {
  const db = await getDb();
  if (!db) return null;
  const job = await db
    .select()
    .from(jobListings)
    .where(and(eq(jobListings.id, jobId), eq(jobListings.employerId, employerId)))
    .limit(1);
  if (!job.length) return null;
  const newStatus = job[0].status === "active" ? "paused" : "active";
  await db
    .update(jobListings)
    .set({ status: newStatus as "active" | "paused" | "closed" })
    .where(eq(jobListings.id, jobId));
  return { status: newStatus };
}

export async function toggleSeekerVisibility(userId: number) {
  const db = await getDb();
  if (!db) return null;
  const profile = await db
    .select()
    .from(seekerProfiles)
    .where(eq(seekerProfiles.userId, userId))
    .limit(1);
  if (!profile.length) return null;
  const newVisible = !profile[0].isVisible;
  await db
    .update(seekerProfiles)
    .set({ isVisible: newVisible })
    .where(eq(seekerProfiles.userId, userId));
  return { isVisible: newVisible };
}
