import Link from "next/link";
import { getNavPages, getSettings } from "@/lib/content";
import { RevealObserver } from "@/components/RevealObserver";
import { GlassFX } from "@/components/GlassFX";
import { MobileNav } from "@/components/MobileNav";

export const dynamic = "force-dynamic";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [settings, navPages] = await Promise.all([getSettings(), getNavPages()]);
  const navItems = [
    { href: "/#about", label: "About" },
    { href: "/#expertise", label: "Expertise" },
    { href: "/#speaking", label: "Speaking" },
    { href: "/#publications", label: "Publications" },
    { href: "/#teaching", label: "Teaching" },
    ...navPages.map((p) => ({ href: `/${p.slug}`, label: p.title })),
  ];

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
            {navItems.map((it) => (
              <li key={it.href}>
                <Link href={it.href}>{it.label}</Link>
              </li>
            ))}
          </ul>
          <Link className="btn btn-primary header-cta" href="/#contact">
            Get in touch
          </Link>
          <MobileNav items={navItems} />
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
