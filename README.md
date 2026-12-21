# Khalid Banuri — personal website

A personal website for Air Commodore (Retd) Khalid Banuri, SI, SI(M), with an admin panel for editing every part of the site.

**Stack:** Next.js 15 (App Router) · TypeScript · Drizzle ORM · Neon Postgres · deployed on Vercel.

## Features

- **Public site** — hero, highlights, career stages, timeline, education and honours, expertise, talks, publications, teaching, and a contact form. Everything is loaded from the database.
- **Extra pages** — create pages in Markdown at `/your-slug`, with publish and show-in-menu switches and SEO fields. A `/media-kit` page is included.
- **Admin panel at `/admin`** — sign in with email and password, then create, edit and delete:
  - Site settings (name, headings, intro text, links, SEO, draft banner)
  - Pages, Highlights, Career stages, Timeline, Expertise, Talks
  - Publications, Teaching & leadership, Education, Honours & courses
  - Enquiries inbox (read, mark handled, reply by email, delete)
  - Change password
- **Security**
  - Passwords hashed with bcrypt (cost 12)
  - Sessions are signed JWTs in an httpOnly cookie, valid for 7 days
  - Middleware guards `/admin`, and every server action checks the session again
  - Login is rate-limited (best effort) and doesn't reveal whether an email exists
  - Markdown pages escape raw HTML and allow only safe links
  - The contact form validates input and includes a spam honeypot

## Project structure

```
src/
  app/
    (site)/            public pages: home, [slug], layout with header/footer
    admin/             login, actions (CRUD, auth), (panel)/ admin screens
    actions/contact.ts contact-form server action
  components/          ContactForm, admin form/nav/delete components
  db/schema.ts         Drizzle tables
  db/index.ts          DB client (Neon HTTP driver, or node-postgres for local)
  lib/collections.ts   admin collection definitions (fields drive the CRUD forms)
  lib/auth.ts, session.ts, form.ts, markdown.ts, content.ts
  middleware.ts        protects /admin
drizzle/               SQL migrations
scripts/               migrate, seed (content from the Sep 2026 CV), create-admin
```

To add a new editable section, add a table to `src/db/schema.ts`, add an entry to `src/lib/collections.ts`, run `npm run db:generate && npm run db:migrate`, and render it on the home page. The admin screens are generated from the collection definition.

## Setup

### 1. Create a Neon database

1. Sign in at [neon.tech](https://neon.tech) and create a project.
2. Copy the **pooled** connection string from *Connection Details*.

### 2. Configure the app locally

```bash
npm install
cp .env.example .env.local
# edit .env.local: DATABASE_URL, AUTH_SECRET (openssl rand -base64 48), ADMIN_EMAIL, ADMIN_PASSWORD
```

### 3. Create the tables, load the content and create an admin

```bash
npm run db:migrate     # creates the tables
npm run db:seed        # loads the CV content (only fills empty tables)
npm run admin:create   # creates the admin from ADMIN_EMAIL / ADMIN_PASSWORD
npm run dev            # http://localhost:3000  and  http://localhost:3000/admin
```

After the admin exists, delete `ADMIN_PASSWORD` from `.env.local`. To reload all starter content, run `npm run db:seed -- --reset`. This wipes the site content tables, but not admins or enquiries.

### 4. Deploy to Vercel

1. Import this GitHub repo in Vercel.
2. Add the environment variables `DATABASE_URL` and `AUTH_SECRET`.
3. Deploy. Migrations and seeding run from your machine against the same Neon database (step 3), so the build doesn't need to touch the database.

## Troubleshooting a deployed site

Open **`/api/health`** on the live site (for example `https://your-site.vercel.app/api/health`). It reports, without showing any secrets:

- whether `DATABASE_URL` and `AUTH_SECRET` are set (and whether they were pasted with quotes, which the app now strips automatically);
- whether the database answers, and which tables are missing;
- whether content and an admin account exist;
- a plain-English next step for each problem.

If the site itself fails, visitors see a "temporarily unavailable" page with a reference number instead of a blank error.

## Theme art and motion

- `public/art/hero-sky.svg`: night sky with animated flight paths, map contours and a travelling aircraft (hero background)
- `public/art/orbits.svg`: radar rings and a rotating sweep (Speaking section)
- `public/art/contours.svg`: subtle map-contour texture (About and Teaching)
- `public/og.png`: 1200×630 social-share image; `src/app/icon.svg`: favicon
- Glass surfaces (`.glass`, `.glass-light`), drifting light orbs, a floating portrait card, scroll-reveal (`data-reveal`, `data-reveal-stagger`) and hover lift and sheen

All of it is code-generated vector art, so it stays sharp and small. Every animation stops for visitors who have "reduce motion" turned on.

## 3D hero globe

`src/components/globe/Globe.tsx` draws an interactive Three.js globe behind the hero photo. It has dotted land from `public/globe-land.json` and animated arcs from Islamabad to Geneva, Vienna, The Hague, New York, Washington DC and Seoul. Visitors can drag it to rotate it.

- Three.js is loaded only in the browser, after the page is ready, so it doesn't slow the first paint.
- The globe pauses when it's off-screen or the tab is hidden, and stays still for "reduce motion".
- Without WebGL, the animated SVG sky shows instead.
- To change the cities, edit the `CITIES` list in `Globe.tsx`.
- The cards in About, Expertise and Speaking tilt in 3D under the mouse, with layered depth.

## Responsive design

Tested at 320, 375, 414, 768, 1024, 1280 and 1920 px wide, with no sideways scrolling at any width.

- **Phones and tablets (860px and below):** a menu button replaces the top links and opens a frosted-glass menu (closes on Escape, after choosing a link, or tapping outside). The globe sits behind the photo, without city labels.
- **Phones (560px and below):** career and expertise cards stack in one column, the highlights become tidy rows, and the buttons sit side by side.
- **Very small phones (380px and below):** the "Get in touch" button moves into the menu.
- **Large screens (1600px and up):** the content uses a slightly wider column.
- **Touch screens:** hover-only effects are turned off.
- **Admin panel on phones:** the sidebar folds into a Menu button, and tables scroll sideways.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and server |
| `npm run typecheck` | TypeScript check |
| `npm run db:generate` | Create a migration after changing `schema.ts` |
| `npm run db:migrate` | Apply migrations |
| `npm run db:seed` | Load starter content |
| `npm run admin:create` | Create an admin, or reset its password |

## Before going live

- [ ] Get Khalid Banuri's approval of all content
- [ ] Add a headshot URL in **Admin → Site settings**
- [ ] Replace the `[Year]` timeline entry and the placeholder publication
- [ ] Turn off the draft banner in **Site settings**
- [ ] Connect a custom domain in Vercel
- [ ] Optional: email notifications for new enquiries (for example, Resend)
