import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  float,
  boolean,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  userRole: mysqlEnum("userRole", ["seeker", "employer"]),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export const seekerProfiles = mysqlTable("seeker_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  headline: varchar("headline", { length: 255 }),
  skills: text("skills"),
  yearsExperience: int("yearsExperience").default(0),
  education: varchar("education", { length: 255 }),
  bio: text("bio"),
  lat: float("lat"),
  lng: float("lng"),
  locationLabel: varchar("locationLabel", { length: 255 }),
  avatarUrl: text("avatarUrl"),
  phone: varchar("phone", { length: 30 }),
  phoneVerified: boolean("phoneVerified").default(false).notNull(),
  contactEmail: varchar("contactEmail", { length: 320 }),
  emailVerified: boolean("emailVerified").default(false).notNull(),
  languages: varchar("languages", { length: 500 }),
  shiftAvailability: varchar("shiftAvailability", { length: 255 }),
  isVisible: boolean("isVisible").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type SeekerProfile = typeof seekerProfiles.$inferSelect;

export const employerProfiles = mysqlTable("employer_profiles", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull().unique(),
  stationName: varchar("stationName", { length: 255 }).notNull(),
  brand: varchar("brand", { length: 100 }),
  address: text("address"),
  lat: float("lat"),
  lng: float("lng"),
  description: text("description"),
  phone: varchar("phone", { length: 30 }),
  phoneVerified: boolean("phoneVerified").default(false).notNull(),
  contactEmail: varchar("contactEmail", { length: 320 }),
  emailVerified: boolean("emailVerified").default(false).notNull(),
  languages: varchar("languages", { length: 500 }),
  shiftAvailability: varchar("shiftAvailability", { length: 255 }),
  logoUrl: text("logoUrl"),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type EmployerProfile = typeof employerProfiles.$inferSelect;

export const jobListings = mysqlTable("job_listings", {
  id: int("id").autoincrement().primaryKey(),
  employerId: int("employerId").notNull(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  requirements: text("requirements"),
  payMin: int("payMin"),
  payMax: int("payMax"),
  payType: mysqlEnum("payType", ["hourly", "salary", "daily"]).default("hourly"),
  jobType: mysqlEnum("jobType", ["full_time", "part_time", "temporary"]).default("full_time"),
  lat: float("lat"),
  lng: float("lng"),
  locationLabel: varchar("locationLabel", { length: 255 }),
  stationName: varchar("stationName", { length: 255 }),
  status: mysqlEnum("status", ["active", "paused", "closed"]).default("active").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobListing = typeof jobListings.$inferSelect;

export const jobApplications = mysqlTable("job_applications", {
  id: int("id").autoincrement().primaryKey(),
  jobId: int("jobId").notNull(),
  seekerId: int("seekerId").notNull(),
  employerId: int("employerId").notNull(),
  coverMessage: text("coverMessage"),
  status: mysqlEnum("status", ["pending", "viewed", "accepted", "rejected"]).default("pending").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type JobApplication = typeof jobApplications.$inferSelect;

export const messages = mysqlTable("messages", {
  id: int("id").autoincrement().primaryKey(),
  senderId: int("senderId").notNull(),
  receiverId: int("receiverId").notNull(),
  jobId: int("jobId"),
  content: text("content").notNull(),
  isRead: boolean("isRead").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Message = typeof messages.$inferSelect;

// Reviews: both seekers review workplaces and employers review workers
export const reviews = mysqlTable("reviews", {
  id: int("id").autoincrement().primaryKey(),
  authorId: int("authorId").notNull(),       // who wrote the review
  targetId: int("targetId").notNull(),       // who/what is being reviewed
  authorRole: mysqlEnum("authorRole", ["seeker", "employer"]).notNull(),
  // Seeker reviewing a workplace: targetType = 'employer'
  // Employer reviewing a worker: targetType = 'seeker'
  targetType: mysqlEnum("targetType", ["seeker", "employer"]).notNull(),
  // 5 work culture aspects rated 1-5
  ratingOverall: int("ratingOverall").notNull(),
  ratingManagement: int("ratingManagement").notNull(),
  ratingWorkLifeBalance: int("ratingWorkLifeBalance").notNull(),
  ratingPayBenefits: int("ratingPayBenefits").notNull(),
  ratingTeamCulture: int("ratingTeamCulture").notNull(),
  ratingGrowth: int("ratingGrowth").notNull(),
  title: varchar("title", { length: 255 }),
  body: text("body"),
  workplaceName: varchar("workplaceName", { length: 255 }),
  isAnonymous: boolean("isAnonymous").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Review = typeof reviews.$inferSelect;
export type InsertReview = typeof reviews.$inferInsert;

// Saved items: seekers save jobs, employers save seeker profiles
export const savedItems = mysqlTable("saved_items", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("userId").notNull(),
  // itemType: 'job' = seeker saved a job listing; 'seeker' = employer saved a seeker profile
  itemType: mysqlEnum("itemType", ["job", "seeker"]).notNull(),
  itemId: int("itemId").notNull(), // jobId or seekerUserId
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type SavedItem = typeof savedItems.$inferSelect;
export type InsertSavedItem = typeof savedItems.$inferInsert;
