import "server-only";
import { and, asc, desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import type { SiteSettings } from "@/db/schema";

const DEFAULT_SETTINGS: SiteSettings = {
  id: 1,
  fullName: "Your Name",
  postNominals: "",
  heroEyebrow: "",
  heroLead: "Run `npm run db:seed` to load the starter content.",
  headshotUrl: "",
  aboutTitle: "About",
  aboutLead: "",
  expertiseTitle: "Expertise",
  expertiseLead: "",
  speakingTitle: "Speaking",
  speakingLead: "",
  speakingForums: "",
  publicationsLead: "",
  teachingTitle: "Teaching",
  teachingLead: "",
  contactTitle: "Contact",
  contactLead: "",
  publicEmail: "",
  linkedinUrl: "",
  xUrl: "",
  seoTitle: "",
  seoDescription: "",
  showDraftBanner: false,
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

export async function getSettings(): Promise<SiteSettings> {
  const rows = await db().select().from(schema.siteSettings).where(eq(schema.siteSettings.id, 1)).limit(1);
  return rows[0] ?? DEFAULT_SETTINGS;
}

export async function getNavPages() {
  return db()
    .select({ slug: schema.pages.slug, title: schema.pages.title })
    .from(schema.pages)
    .where(and(eq(schema.pages.published, true), eq(schema.pages.showInNav, true)))
    .orderBy(asc(schema.pages.sortOrder), asc(schema.pages.title));
}

export async function getPublishedPage(slug: string) {
  const rows = await db()
    .select()
    .from(schema.pages)
    .where(and(eq(schema.pages.slug, slug), eq(schema.pages.published, true)))
    .limit(1);
  return rows[0] ?? null;
}

export async function getHomeContent() {
  const d = db();
  const [settings, stats, phases, timeline, expertise, talks, publications, teaching, education, honours] =
    await Promise.all([
      getSettings(),
      d.select().from(schema.stats).orderBy(asc(schema.stats.sortOrder), asc(schema.stats.id)),
      d.select().from(schema.phases).orderBy(asc(schema.phases.sortOrder), asc(schema.phases.id)),
      d.select().from(schema.timeline).orderBy(asc(schema.timeline.sortOrder), asc(schema.timeline.id)),
      d.select().from(schema.expertise).orderBy(asc(schema.expertise.sortOrder), asc(schema.expertise.id)),
      d.select().from(schema.talks).orderBy(asc(schema.talks.sortOrder), asc(schema.talks.id)),
      d
        .select()
        .from(schema.publications)
        .where(eq(schema.publications.published, true))
        .orderBy(asc(schema.publications.sortOrder), desc(schema.publications.year)),
      d.select().from(schema.teaching).orderBy(asc(schema.teaching.sortOrder), asc(schema.teaching.id)),
      d.select().from(schema.education).orderBy(asc(schema.education.sortOrder), asc(schema.education.id)),
      d.select().from(schema.honours).orderBy(asc(schema.honours.sortOrder), asc(schema.honours.id)),
    ]);
  return { settings, stats, phases, timeline, expertise, talks, publications, teaching, education, honours };
}
