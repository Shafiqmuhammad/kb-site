import type { PgTable } from "drizzle-orm/pg-core";
import { schema } from "@/db";

export type FieldType =
  | "text"
  | "textarea"
  | "markdown"
  | "lines"
  | "number"
  | "boolean"
  | "url"
  | "email"
  | "slug"
  | "password";

export type Field = {
  /** Property name on the Drizzle table (camelCase). */
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  help?: string;
  maxLength?: number;
};

export type Collection = {
  key: string;
  label: string;
  singular: string;
  description: string;
  table: PgTable;
  fields: Field[];
  /** Fields shown as columns in the admin list. */
  listFields: string[];
  /** Admins can view and delete, but not create or edit (e.g. form submissions). */
  readOnly?: boolean;
  /** Sort newest first instead of by sort order. */
  newestFirst?: boolean;
  group: "Pages" | "Home sections" | "Profile" | "Inbox";
};

const order: Field = {
  name: "sortOrder",
  label: "Sort order",
  type: "number",
  help: "Lower numbers show first.",
};

export const collections: Collection[] = [
  {
    key: "pages",
    label: "Pages",
    singular: "Page",
    description: "Extra pages served at /your-slug, written in Markdown.",
    table: schema.pages,
    group: "Pages",
    listFields: ["title", "slug", "published", "showInNav"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, maxLength: 200 },
      {
        name: "slug",
        label: "URL slug",
        type: "slug",
        required: true,
        maxLength: 120,
        help: "Lowercase letters, numbers and dashes. The page appears at /slug.",
      },
      { name: "summary", label: "Summary", type: "textarea", help: "Shown under the title." },
      { name: "body", label: "Body (Markdown)", type: "markdown" },
      { name: "published", label: "Published", type: "boolean" },
      { name: "showInNav", label: "Show in top menu", type: "boolean" },
      { name: "seoTitle", label: "SEO title", type: "text", maxLength: 200 },
      { name: "seoDescription", label: "SEO description", type: "textarea" },
      order,
    ],
  },
  {
    key: "stats",
    label: "Highlights",
    singular: "Highlight",
    description: "The numbers strip under the hero.",
    table: schema.stats,
    group: "Home sections",
    listFields: ["value", "label", "sortOrder"],
    fields: [
      { name: "value", label: "Value", type: "text", required: true, maxLength: 40 },
      { name: "label", label: "Label", type: "text", required: true, maxLength: 160 },
      order,
    ],
  },
  {
    key: "phases",
    label: "Career stages",
    singular: "Career stage",
    description: "The cards in the About section.",
    table: schema.phases,
    group: "Home sections",
    listFields: ["kicker", "title", "years", "sortOrder"],
    fields: [
      { name: "kicker", label: "Kicker", type: "text", required: true, help: "e.g. 01 · PILOT" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "years", label: "Years", type: "text" },
      { name: "points", label: "Points", type: "lines", help: "One point per line." },
      order,
    ],
  },
  {
    key: "timeline",
    label: "Timeline",
    singular: "Timeline entry",
    description: "Career timeline in the About section.",
    table: schema.timeline,
    group: "Home sections",
    listFields: ["whenLabel", "title", "sortOrder"],
    fields: [
      { name: "whenLabel", label: "When", type: "text", required: true, help: "e.g. 2012 – 2017" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      order,
    ],
  },
  {
    key: "expertise",
    label: "Expertise",
    singular: "Expertise area",
    description: "Focus area cards.",
    table: schema.expertise,
    group: "Home sections",
    listFields: ["title", "sortOrder"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      order,
    ],
  },
  {
    key: "talks",
    label: "Talks",
    singular: "Talk",
    description: "Signature talks in the Speaking section.",
    table: schema.talks,
    group: "Home sections",
    listFields: ["title", "sortOrder"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Description", type: "textarea" },
      order,
    ],
  },
  {
    key: "publications",
    label: "Publications",
    singular: "Publication",
    description: "Papers, chapters and articles.",
    table: schema.publications,
    group: "Profile",
    listFields: ["title", "outlet", "year", "published"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true, maxLength: 300 },
      { name: "outlet", label: "Outlet", type: "text" },
      { name: "year", label: "Year", type: "number" },
      { name: "topic", label: "Topic tag", type: "text", maxLength: 80 },
      { name: "url", label: "Link", type: "url" },
      { name: "published", label: "Show on site", type: "boolean" },
      order,
    ],
  },
  {
    key: "teaching",
    label: "Teaching & leadership",
    singular: "Teaching item",
    description: "Courses, leadership roles and boards.",
    table: schema.teaching,
    group: "Profile",
    listFields: ["title", "detail", "sortOrder"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "detail", label: "Detail", type: "textarea" },
      order,
    ],
  },
  {
    key: "education",
    label: "Education",
    singular: "Qualification",
    description: "Degrees and diplomas.",
    table: schema.education,
    group: "Profile",
    listFields: ["qualification", "institution", "year"],
    fields: [
      { name: "qualification", label: "Qualification", type: "text", required: true },
      { name: "institution", label: "Institution", type: "text", required: true },
      { name: "year", label: "Year", type: "text", maxLength: 20 },
      order,
    ],
  },
  {
    key: "honours",
    label: "Honours & courses",
    singular: "Honour",
    description: "Awards and professional military courses.",
    table: schema.honours,
    group: "Profile",
    listFields: ["title", "detail"],
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "detail", label: "Detail", type: "text" },
      order,
    ],
  },
  {
    key: "enquiries",
    label: "Enquiries",
    singular: "Enquiry",
    description: "Messages from the contact form.",
    table: schema.enquiries,
    group: "Inbox",
    readOnly: true,
    newestFirst: true,
    listFields: ["name", "type", "organisation", "email", "createdAt", "handled"],
    fields: [
      { name: "type", label: "Type", type: "text" },
      { name: "name", label: "Name", type: "text" },
      { name: "organisation", label: "Organisation", type: "text" },
      { name: "email", label: "Email", type: "email" },
      { name: "message", label: "Message", type: "textarea" },
      { name: "handled", label: "Handled", type: "boolean" },
    ],
  },
];

export function getCollection(key: string): Collection | undefined {
  return collections.find((c) => c.key === key);
}

/** Fields for the single-row site settings form. */
export const settingsFields: { section: string; fields: Field[] }[] = [
  {
    section: "Identity",
    fields: [
      { name: "fullName", label: "Full name", type: "text", required: true },
      { name: "postNominals", label: "Rank and post-nominals", type: "text" },
      { name: "headshotUrl", label: "Headshot image URL", type: "url", help: "Leave blank to show a placeholder." },
      { name: "showDraftBanner", label: "Show 'draft' banner at top of site", type: "boolean" },
    ],
  },
  {
    section: "Hero",
    fields: [
      { name: "heroEyebrow", label: "Eyebrow", type: "text" },
      { name: "heroLead", label: "Intro paragraph", type: "textarea" },
    ],
  },
  {
    section: "Section headings",
    fields: [
      { name: "aboutTitle", label: "About title", type: "text" },
      { name: "aboutLead", label: "About intro", type: "textarea" },
      { name: "expertiseTitle", label: "Expertise title", type: "text" },
      { name: "expertiseLead", label: "Expertise intro", type: "textarea" },
      { name: "speakingTitle", label: "Speaking title", type: "text" },
      { name: "speakingLead", label: "Speaking intro", type: "textarea" },
      { name: "speakingForums", label: "Forums line", type: "textarea", help: "Separate items with ·" },
      { name: "publicationsLead", label: "Publications intro", type: "textarea" },
      { name: "teachingTitle", label: "Teaching title", type: "text" },
      { name: "teachingLead", label: "Teaching intro", type: "textarea" },
      { name: "contactTitle", label: "Contact title", type: "text" },
      { name: "contactLead", label: "Contact intro", type: "textarea" },
    ],
  },
  {
    section: "Contact and social",
    fields: [
      { name: "publicEmail", label: "Public email (optional)", type: "email", help: "Leave blank to hide." },
      { name: "linkedinUrl", label: "LinkedIn URL", type: "url" },
      { name: "xUrl", label: "X URL", type: "url" },
    ],
  },
  {
    section: "SEO",
    fields: [
      { name: "seoTitle", label: "Site title", type: "text" },
      { name: "seoDescription", label: "Site description", type: "textarea" },
    ],
  },
];
