import { count } from "drizzle-orm";
import type { PgTable } from "drizzle-orm/pg-core";
import { connect } from "./db";
import * as s from "../src/db/schema";

/**
 * Loads the starter content from Khalid Banuri's CV (September 2026).
 * Safe to run more than once: it only fills tables that are empty.
 * Run with --reset to wipe and reload all site content (admins and enquiries are never touched).
 */

const settings: typeof s.siteSettings.$inferInsert = {
  id: 1,
  fullName: "Khalid Banuri",
  postNominals: "AIR COMMODORE (RETD) · SI · SI(M)",
  heroEyebrow: "Arms control · International law · Leadership",
  heroLead:
    "Fighter pilot, arms-control diplomat and teacher of international law, with 49 years in public service. Today I advise the Pakistan Air Force on training and character development, and teach the law of force at Quaid-i-Azam University.",
  headshotUrl: "/images/headshot.jpg",
  aboutTitle: "Four stages, one thread: service",
  aboutLead:
    "My work has moved from the cockpit to the negotiating table, then to the classroom, and back to the Air Force to shape how it trains its leaders. Each stage built on the last.",
  expertiseTitle: "Where law, strategy and technology meet",
  expertiseLead: "Six areas where I advise, write and speak.",
  speakingTitle: "Talks for conferences, universities and boards",
  speakingLead:
    "Talks are clear and grounded in real experience. Each can run as a keynote, a panel contribution or a seminar.",
  speakingForums:
    "IAEA · Conference on Disarmament · OPCW · Nuclear Security Summits · Islamabad Literature Festival · CASS GSTAR 2022",
  publicationsLead: "Papers, chapters and commentary on arms control, security and international law.",
  teachingTitle: "Building the next generation",
  teachingLead:
    "I have been an adjunct professor at four public sector universities. Through Project Phoenix I help the PAF develop character and leadership in its future officers and airmen.",
  contactTitle: "Invite, consult or connect",
  contactLead: "Use the form for speaking invitations, advisory roles, guest lectures or media requests.",
  publicEmail: "",
  linkedinUrl: "https://pk.linkedin.com/in/khalidbanuri",
  xUrl: "https://x.com/khalidbanuri",
  seoTitle: "Khalid Banuri | Arms Control, International Law & Leadership",
  seoDescription:
    "Air Commodore (Retd) Khalid Banuri, SI, SI(M): Senior Advisor, PAF Project Phoenix and Jinnah Centre for Character & Leadership; founding DG Arms Control & Disarmament Affairs, SPD; faculty, Quaid-i-Azam University.",
  showDraftBanner: true,
};

const withOrder = <T extends object>(rows: T[]) => rows.map((r, i) => ({ ...r, sortOrder: (i + 1) * 10 }));

const content: { table: PgTable; rows: Record<string, unknown>[] }[] = [
  {
    table: s.stats,
    rows: withOrder([
      { value: "49", label: "years of public service" },
      { value: "Founding", label: "DG, Arms Control & Disarmament Affairs, SPD" },
      { value: "2", label: "Sitara-e-Imtiaz awards, civil and military" },
      { value: "2009–16", label: "full Nuclear Security Summit process" },
    ]),
  },
  {
    table: s.phases,
    rows: withOrder([
      {
        kicker: "01 · PILOT",
        title: "Pakistan Air Force",
        years: "Fighter pilot to Air Commodore",
        points:
          "Fighter pilot and flight instructor\nF-16 Combat Commanders' Course\nFlying Instructors' School\nAir War College; UK Joint Services Command & Staff College",
      },
      {
        kicker: "02 · POLICY",
        title: "Strategic Plans Division",
        years: "2012 – 2021",
        points:
          "Founding Director General, Arms Control & Disarmament Affairs (2012–17)\nFirst Advisor, Arms Control & Diplomacy (2017–21)\nIAEA, Conference on Disarmament, OPCW, Nuclear Security Summits",
      },
      {
        kicker: "03 · PROFESSOR",
        title: "Teaching",
        years: "2017 – present",
        points:
          "Use of Force and International Law, QAU (2017 to date)\nInternational Law and Human Rights, Air University (2023–25)\nAdjunct professor at four public sector universities",
      },
      {
        kicker: "04 · LEADERSHIP",
        title: "Project Phoenix",
        years: "Aug 2021 – present",
        points:
          "Senior Advisor, PAF training rejuvenation\nHelped set up the Jinnah Centre for Character & Leadership, Risalpur\nAir War College, NUST and CITADEL advisory roles",
      },
    ]),
  },
  {
    table: s.timeline,
    rows: withOrder([
      {
        whenLabel: "[Year]",
        title: "Commissioned, Pakistan Air Force",
        description: "Began as a fighter pilot and qualified flying instructor, rising to the rank of Air Commodore.",
      },
      {
        whenLabel: "2009 – 2016",
        title: "Nuclear Security Summit process",
        description:
          "Part of Pakistan's delegations through the full summit process, alongside work at the IAEA, the Conference on Disarmament and the OPCW.",
      },
      {
        whenLabel: "2012 – 2017",
        title: "Founding DG, Arms Control & Disarmament Affairs, SPD",
        description:
          "Set up the branch and shaped policy on nuclear, missile, space, chemical and biological controls, strategic export controls and international law.",
      },
      {
        whenLabel: "2017 – 2021",
        title: "First Advisor, Arms Control & Diplomacy, SPD",
        description:
          "Represented Pakistan in dialogues with the USA, UK, France, Russia, China, Japan, South Korea, Turkiye, India and others. Also served on the Ministry of Foreign Affairs' Expert Oversight Board for Strategic Controls (2018–21).",
      },
      {
        whenLabel: "2017 – Present",
        title: "Faculty, Quaid-i-Azam University",
        description:
          "Teaches Use of Force and International Law. Also taught International Law and Human Rights at Air University (2023–25).",
      },
      {
        whenLabel: "Aug 2021 – Present",
        title: "Senior Advisor, Project Phoenix, PAF Air Headquarters",
        description:
          "Advises on renewing officer and airmen training at PAF academies. Helped set up the Jinnah Centre for Character & Leadership at Risalpur.",
      },
    ]),
  },
  {
    table: s.expertise,
    rows: withOrder([
      { title: "Arms control & disarmament", description: "Nuclear, missile, chemical and biological regimes, and how states negotiate them." },
      { title: "Strategic export controls", description: "Trade controls on sensitive goods and technology, and how to comply with them." },
      { title: "International law & use of force", description: "Jus ad bellum, jus in bello and human rights in armed conflict." },
      { title: "Emerging technology governance", description: "AI, autonomous systems and space security through an arms-control lens." },
      { title: "South Asian security", description: "Strategic stability, crisis management and regional diplomacy." },
      { title: "Leadership & character", description: "Training reform, character education and generational change in the armed forces." },
    ]),
  },
  {
    table: s.talks,
    rows: withOrder([
      { title: "The Geostrategic Landscape", description: "Elements of national power and how today's strategic shifts affect Pakistan." },
      { title: "Hybrid and Non-Kinetic Warfare", description: "How conflict is fought below the threshold of war, and how states respond." },
      { title: "Air and Multi-Domain Operations", description: "Air power alongside space, cyber and information, and the impact of emerging technology." },
      { title: "Leadership and Generational Change", description: "Lessons from Project Phoenix on character, trust and leading a new generation." },
    ]),
  },
  {
    table: s.teaching,
    rows: withOrder([
      { title: "Use of Force and International Law", detail: "Quaid-i-Azam University · 2017 – present" },
      { title: "International Law and Human Rights", detail: "Air University, Islamabad · 2023 – 2025" },
      {
        title: "Jinnah Centre for Character & Leadership",
        detail: "Senior Advisor · PAF Academy Asghar Khan, Risalpur, and PAF Airmen Academy, Korangi Creek",
      },
      {
        title: "Advisory boards",
        detail:
          "Air War College Institute · NUST Peace & Conflict Studies · Pakistan Nuclear Society · ACDC, Institute of Strategic Studies · CITADEL",
      },
    ]),
  },
  {
    table: s.education,
    rows: withOrder([
      { qualification: "MA Defence Studies", institution: "King's College London" },
      { qualification: "PG Diploma in Laws (International Dispute Resolution)", institution: "University of London" },
      { qualification: "PG Certificate in Laws (International Justice)", institution: "University of London" },
      { qualification: "MSc Defence & Strategic Studies", institution: "Quaid-i-Azam University" },
      { qualification: "BSc (Hons) War Studies", institution: "University of Karachi" },
      { qualification: "BSc GD(P)", institution: "University of Peshawar" },
    ]),
  },
  {
    table: s.honours,
    rows: withOrder([
      { title: "Sitara-e-Imtiaz", detail: "Civil award for policy analysis" },
      { title: "Sitara-e-Imtiaz (Military)", detail: "For services rendered in the PAF" },
      { title: "Joint Services Command & Staff College", detail: "United Kingdom" },
      { title: "PAF Air War College · F-16 Combat Commanders' Course · Flying Instructors' School", detail: "Pakistan Air Force" },
    ]),
  },
  {
    table: s.publications,
    rows: withOrder([
      { title: "[Publication title]", outlet: "[Outlet]", topic: "Arms control", published: false },
    ]),
  },
  {
    table: s.pages,
    rows: withOrder([
      {
        slug: "media-kit",
        title: "Media kit",
        summary: "Biographies and details for event organisers and journalists.",
        published: true,
        showInNav: false,
        body: `## Short bio (50 words)

Air Commodore (Retd) Khalid Banuri, SI, SI(M), is Senior Advisor to the Pakistan Air Force's Project Phoenix and teaches Use of Force and International Law at Quaid-i-Azam University. He was the founding Director General of Arms Control & Disarmament Affairs at the Strategic Plans Division.

## Long bio

Khalid Banuri is a practitioner and scholar with 49 years in public service, across aviation, nuclear politics and arms control, training reform, education, international law and outreach.

He began as a fighter pilot and flight instructor in the PAF, rising to Air Commodore. He was the founding Director General of the Arms Control & Disarmament Affairs Branch at the Strategic Plans Division (2012–17), and its first Advisor on Arms Control & Diplomacy (2017–21). He represented Pakistan at the IAEA, the Conference on Disarmament, the OPCW and throughout the Nuclear Security Summit process.

Since 2021 he has advised the PAF on training rejuvenation through Project Phoenix, and helped set up the Jinnah Centre for Character & Leadership. He holds degrees from King's College London, the University of London, Quaid-i-Azam University, and the Universities of Karachi and Peshawar, and has received the Sitara-e-Imtiaz (civil) and Sitara-e-Imtiaz (Military).

## Booking

Please use the [contact form](/#contact).`,
      },
    ]),
  },
];

async function main() {
  const reset = process.argv.includes("--reset");
  const { db, close } = connect();
  try {
    if (reset) {
      for (const { table } of content) await db.delete(table);
      await db.delete(s.siteSettings);
      console.log("• Cleared site content");
    }

    const existing = await db.select({ n: count() }).from(s.siteSettings);
    if (Number(existing[0]?.n ?? 0) === 0) {
      await db.insert(s.siteSettings).values(settings);
      console.log("✓ site_settings");
    }

    for (const { table, rows } of content) {
      const [{ n }] = await db.select({ n: count() }).from(table);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const name = (table as any)[Symbol.for("drizzle:Name")] as string;
      if (Number(n) > 0) {
        console.log(`• ${name}: already has data, skipped`);
        continue;
      }
      await db.insert(table).values(rows);
      console.log(`✓ ${name}: ${rows.length} rows`);
    }
  } finally {
    await close();
  }
}

main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
