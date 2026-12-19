import Link from "next/link";
import { getNavPages, getSettings } from "@/lib/content";
import { RevealObserver } from "@/components/RevealObserver";
import { GlassFX } from "@/components/GlassFX";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, navPages] = await Promise.all([getSettings(), getNavPages()]);

  return (
    <>
      {settings.showDraftBanner && (
        <div className="draft">DRAFT FOR REVIEW: content to be confirmed before publishing</div>
      )}
      <header>
        <nav className="wrap" aria-label="Main">
          <Link className="logo" href="/">
            {settings.fullName}
            <span>.</span>
          </Link>
          <ul className="links">
            <li><Link href="/#about">About</Link></li>
            <li><Link href="/#expertise">Expertise</Link></li>
            <li><Link href="/#speaking">Speaking</Link></li>
            <li><Link href="/#publications">Publications</Link></li>
            <li><Link href="/#teaching">Teaching</Link></li>
            {navPages.map((p) => (
              <li key={p.slug}>
                <Link href={`/${p.slug}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
          <Link className="btn btn-primary" href="/#contact">
            Get in touch
          </Link>
        </nav>
      </header>
      {children}
      <RevealObserver />
      <GlassFX />
      <footer>
        <div className="wrap">
          <span>
            © {new Date().getFullYear()} {settings.fullName}
          </span>
          <span>
            <Link href="/#about">Bio</Link> · <Link href="/#speaking">Speaking</Link>
            {settings.linkedinUrl && (
              <>
                {" · "}
                <a href={settings.linkedinUrl} target="_blank" rel="noopener noreferrer">LinkedIn</a>
              </>
            )}
            {settings.xUrl && (
              <>
                {" · "}
                <a href={settings.xUrl} target="_blank" rel="noopener noreferrer">X</a>
              </>
            )}
          </span>
        </div>
      </footer>
    </>
  );
}
