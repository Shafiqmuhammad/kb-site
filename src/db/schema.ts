import {
  boolean,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core";

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
};

const sortOrder = integer("sort_order").default(0).notNull();

/** Admin users who can sign in to /admin. Passwords are bcrypt hashes. */
export const admins = pgTable("admins", {
  id: serial("id").primaryKey(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  passwordHash: text("password_hash").notNull(),
  ...timestamps,
});

/** One row (id = 1) holding site-wide text and links. */
export const siteSettings = pgTable("site_settings", {
  id: integer("id").primaryKey().default(1),
  fullName: varchar("full_name", { length: 120 }).notNull(),
  postNominals: varchar("post_nominals", { length: 160 }).default("").notNull(),
  heroEyebrow: varchar("hero_eyebrow", { length: 160 }).default("").notNull(),
  heroLead: text("hero_lead").default("").notNull(),
  headshotUrl: text("headshot_url").default("").notNull(),
  aboutTitle: varchar("about_title", { length: 160 }).default("").notNull(),
  aboutLead: text("about_lead").default("").notNull(),
  expertiseTitle: varchar("expertise_title", { length: 160 }).default("").notNull(),
  expertiseLead: text("expertise_lead").default("").notNull(),
  speakingTitle: varchar("speaking_title", { length: 160 }).default("").notNull(),
  speakingLead: text("speaking_lead").default("").notNull(),
  speakingForums: text("speaking_forums").default("").notNull(),
  publicationsLead: text("publications_lead").default("").notNull(),
  teachingTitle: varchar("teaching_title", { length: 160 }).default("").notNull(),
  teachingLead: text("teaching_lead").default("").notNull(),
  contactTitle: varchar("contact_title", { length: 160 }).default("").notNull(),
  contactLead: text("contact_lead").default("").notNull(),
  publicEmail: varchar("public_email", { length: 255 }).default("").notNull(),
  linkedinUrl: text("linkedin_url").default("").notNull(),
  xUrl: text("x_url").default("").notNull(),
  seoTitle: varchar("seo_title", { length: 200 }).default("").notNull(),
  seoDescription: text("seo_description").default("").notNull(),
  showDraftBanner: boolean("show_draft_banner").default(true).notNull(),
  ...timestamps,
});

/** Free-form pages served at /{slug}, written in Markdown. */
export const pages = pgTable("pages", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 120 }).notNull().unique(),
  title: varchar("title", { length: 200 }).notNull(),
  summary: text("summary").default("").notNull(),
  body: text("body").default("").notNull(),
  published: boolean("published").default(false).notNull(),
  showInNav: boolean("show_in_nav").default(false).notNull(),
  seoTitle: varchar("seo_title", { length: 200 }).default("").notNull(),
  seoDescription: text("seo_description").default("").notNull(),
  sortOrder,
  ...timestamps,
});

export const stats = pgTable("stats", {
  id: serial("id").primaryKey(),
  value: varchar("value", { length: 40 }).notNull(),
  label: varchar("label", { length: 160 }).notNull(),
  sortOrder,
  ...timestamps,
});

/** Career stages shown as cards on the home page. */
export const phases = pgTable("phases", {
  id: serial("id").primaryKey(),
  kicker: varchar("kicker", { length: 60 }).notNull(),
  title: varchar("title", { length: 160 }).notNull(),
  years: varchar("years", { length: 80 }).default("").notNull(),
  points: text("points").default("").notNull(), // one point per line
  sortOrder,
  ...timestamps,
});

export const timeline = pgTable("timeline", {
  id: serial("id").primaryKey(),
  whenLabel: varchar("when_label", { length: 60 }).notNull(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").default("").notNull(),
  sortOrder,
  ...timestamps,
});

export const expertise = pgTable("expertise", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 160 }).notNull(),
  description: text("description").default("").notNull(),
  sortOrder,
  ...timestamps,
});

export const talks = pgTable("talks", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  description: text("description").default("").notNull(),
  sortOrder,
  ...timestamps,
});

export const publications = pgTable("publications", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 300 }).notNull(),
  outlet: varchar("outlet", { length: 200 }).default("").notNull(),
  year: integer("year"),
  topic: varchar("topic", { length: 80 }).default("").notNull(),
  url: text("url").default("").notNull(),
  published: boolean("published").default(true).notNull(),
  sortOrder,
  ...timestamps,
});

export const teaching = pgTable("teaching", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  detail: text("detail").default("").notNull(),
  sortOrder,
  ...timestamps,
});

export const education = pgTable("education", {
  id: serial("id").primaryKey(),
  qualification: varchar("qualification", { length: 200 }).notNull(),
  institution: varchar("institution", { length: 200 }).notNull(),
  year: varchar("year", { length: 20 }).default("").notNull(),
  sortOrder,
  ...timestamps,
});

export const honours = pgTable("honours", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 200 }).notNull(),
  detail: text("detail").default("").notNull(),
  sortOrder,
  ...timestamps,
});

/** Messages sent through the public contact form. */
export const enquiries = pgTable("enquiries", {
  id: serial("id").primaryKey(),
  type: varchar("type", { length: 60 }).notNull(),
  name: varchar("name", { length: 160 }).notNull(),
  organisation: varchar("organisation", { length: 200 }).default("").notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  message: text("message").notNull(),
  handled: boolean("handled").default(false).notNull(),
  ...timestamps,
});

export type SiteSettings = typeof siteSettings.$inferSelect;
export type Page = typeof pages.$inferSelect;
