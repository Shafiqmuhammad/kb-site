import type { Metadata } from "next";
import { ContactForm } from "@/components/ContactForm";
import { HeroGlobe } from "@/components/globe/HeroGlobe";
import { getHomeContent, getSettings } from "@/lib/content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    title: { absolute: s.seoTitle || s.fullName },
    description: s.seoDescription || undefined,
    openGraph: { title: s.seoTitle || s.fullName, description: s.seoDescription || undefined, type: "profile", images: [{ url: "/og.png", width: 1200, height: 630 }] },
  };
}

const DEFAULT_PHOTO = "/images/headshot.jpg";

const lines = (s: string) => s.split("\n").map((l) => l.trim()).filter(Boolean);

export default async function HomePage() {
  const c = await getHomeContent();
  const s = c.settings;
  const photo = s.headshotUrl || DEFAULT_PHOTO;

  const personLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: s.fullName,
    honorificSuffix: s.postNominals || undefined,
    description: s.seoDescription || undefined,
    alumniOf: c.education.map((e) => e.institution),
    award: c.honours.filter((h) => /sitara|award/i.test(h.title)).map((h) => h.title),
    sameAs: [s.linkedinUrl, s.xUrl].filter(Boolean),
  };

  return (
    <main id="top">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd).replace(/</g, "\\u003c") }} />

      <section className="hero">
        <div className="hero-art" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/hero-sky.svg" alt="" />
        </div>
        <HeroGlobe />
        <span className="orb a" aria-hidden="true" />
        <span className="orb b" aria-hidden="true" />
        <span className="orb c" aria-hidden="true" />
        <div className="wrap">
          <div className="hero-grid">
            <div className="hero-in">
              {s.heroEyebrow && <p className="eyebrow">{s.heroEyebrow}</p>}
              <h1>{s.fullName}</h1>
              {s.postNominals && <p className="post">{s.postNominals}</p>}
              <p className="lead">{s.heroLead}</p>
              <div className="ctas">
                <a className="btn btn-primary" href="#contact">Invite to speak</a>
                <a className="btn btn-ghost" href="#about">Read full bio</a>
              </div>
            </div>
            <div className="portrait-wrap" data-tilt>
              <span className="portrait-ring" aria-hidden="true" />
              <figure className="portrait-frame glass">
                <div className="portrait-photo">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photo} alt={`Portrait of ${s.fullName}`} width={1024} height={1280} fetchPriority="high" />
                </div>
                <figcaption className="portrait-caption">
                  <b>{s.fullName}</b>
                  {s.postNominals && <span>{s.postNominals}</span>}
                </figcaption>
              </figure>
              {c.stats[0] && (
                <div className="float-badge glass" aria-hidden="true">
                  <b>{c.stats[0].value}</b>
                  <span>{c.stats[0].label}</span>
                </div>
              )}
              {c.stats[3] && (
                <div className="float-chip glass" aria-hidden="true">
                  <i />
                  <span>
                    {c.stats[3].value} · {c.stats[3].label}
                  </span>
                </div>
              )}
            </div>
          </div>
          {c.stats.length > 0 && (
            <div className="stats" data-reveal>
              {c.stats.map((st) => (
                <div className="stat" key={st.id}>
                  <b>{st.value}</b>
                  <small>{st.label}</small>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section id="about">
        <div className="wrap">
          <p className="eyebrow">About</p>
          <h2>{s.aboutTitle}</h2>
          {s.aboutLead && <p className="lead">{s.aboutLead}</p>}
          {c.phases.length > 0 && (
            <div className="phases" data-reveal-stagger>
              {c.phases.map((p) => (
                <article className="phase" key={p.id} data-tilt="card">
                  <div className="num">{p.kicker}</div>
                  <h3>{p.title}</h3>
                  {p.years && <div className="yrs">{p.years}</div>}
                  <ul>
                    {lines(p.points).map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          )}
          {c.timeline.length > 0 && (
            <div className="timeline" aria-label="Career timeline" data-reveal-stagger>
              {c.timeline.map((t) => (
                <div className="t-item" key={t.id}>
                  <div className="when">{t.whenLabel}</div>
                  <h3>{t.title}</h3>
                  {t.description && <p>{t.description}</p>}
                </div>
              ))}
            </div>
          )}
          {(c.education.length > 0 || c.honours.length > 0) && (
            <div className="two" style={{ marginTop: 24 }} data-reveal>
              <div>
                <p className="eyebrow">Education</p>
                <ul className="list">
                  {c.education.map((e) => (
                    <li key={e.id}>
                      <b>{e.qualification}</b>
                      <span>
                        {e.institution}
                        {e.year ? ` · ${e.year}` : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="eyebrow">Honours &amp; professional courses</p>
                <ul className="list">
                  {c.honours.map((h) => (
                    <li key={h.id}>
                      <b>{h.title}</b>
                      {h.detail && <span>{h.detail}</span>}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      <section id="expertise">
        <div className="wrap">
          <p className="eyebrow">Expertise</p>
          <h2>{s.expertiseTitle}</h2>
          {s.expertiseLead && <p className="lead">{s.expertiseLead}</p>}
          <div className="areas" data-reveal-stagger>
            {c.expertise.map((e) => (
              <div className="area" key={e.id} data-tilt="card">
                <h3>{e.title}</h3>
                <p>{e.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="speaking" className="band">
        <div className="band-art" aria-hidden="true">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/art/orbits.svg" alt="" />
        </div>
        <div className="wrap">
          <p className="eyebrow">Speaking</p>
          <h2>{s.speakingTitle}</h2>
          {s.speakingLead && <p className="lead">{s.speakingLead}</p>}
          <div className="talks" data-reveal-stagger>
            {c.talks.map((t) => (
              <div className="talk glass" key={t.id} data-tilt="card">
                <h3>{t.title}</h3>
                <p>{t.description}</p>
              </div>
            ))}
          </div>
          {s.speakingForums && (
            <p className="events">
              <b>Forums:</b> {s.speakingForums}
            </p>
          )}
        </div>
      </section>

      <section id="publications">
        <div className="wrap">
          <div className="two" data-reveal>
            <div>
              <p className="eyebrow">Publications</p>
              <h2>Writing</h2>
              {s.publicationsLead && <p className="lead">{s.publicationsLead}</p>}
            </div>
            <ul className="list">
              {c.publications.length === 0 && (
                <li>
                  <span>Publications will be listed here soon.</span>
                </li>
              )}
              {c.publications.map((p) => (
                <li key={p.id}>
                  {p.topic && <span className="tag">{p.topic}</span>}
                  <b>
                    {p.url ? (
                      <a href={p.url} target="_blank" rel="noopener noreferrer">
                        {p.title}
                      </a>
                    ) : (
                      p.title
                    )}
                  </b>
                  <span>{[p.outlet, p.year].filter(Boolean).join(" · ")}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="teaching">
        <div className="wrap">
          <div className="two" data-reveal>
            <div>
              <p className="eyebrow">Teaching &amp; leadership</p>
              <h2>{s.teachingTitle}</h2>
              {s.teachingLead && <p className="lead">{s.teachingLead}</p>}
            </div>
            <ul className="list">
              {c.teaching.map((t) => (
                <li key={t.id}>
                  <b>{t.title}</b>
                  <span>{t.detail}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="contact">
        <div className="wrap">
          <div className="two" data-reveal>
            <div>
              <p className="eyebrow">Contact</p>
              <h2>{s.contactTitle}</h2>
              {s.contactLead && <p className="lead">{s.contactLead}</p>}
              <p style={{ marginTop: 24, display: "flex", gap: 12, flexWrap: "wrap" }}>
                {s.linkedinUrl && (
                  <a className="btn btn-ghost" href={s.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
                )}
                {s.xUrl && (
                  <a className="btn btn-ghost" href={s.xUrl} target="_blank" rel="noopener noreferrer">X</a>
                )}
                {s.publicEmail && (
                  <a className="btn btn-ghost" href={`mailto:${s.publicEmail}`}>Email</a>
                )}
              </p>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  );
}
