import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { collections } from "@/lib/collections";
import { AdminNavLink } from "@/components/admin/AdminNavLink";
import { logout } from "../actions";

export const dynamic = "force-dynamic";
export const metadata = { title: "Admin", robots: { index: false, follow: false } };

const GROUPS = ["Pages", "Home sections", "Profile", "Inbox"] as const;

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  return (
    <div className="admin">
      <aside>
        <div className="adm-top">
          <Link className="brand" href="/admin">Site admin</Link>
          <label htmlFor="adm-menu" className="adm-menu-btn">Menu</label>
        </div>
        <input type="checkbox" id="adm-menu" className="adm-toggle" aria-label="Show admin menu" />
        <div className="adm-links">
        <div className="who">Signed in as {session.email}</div>
        <AdminNavLink href="/admin">Dashboard</AdminNavLink>
        <AdminNavLink href="/admin/settings">Site settings</AdminNavLink>
        {GROUPS.map((g) => (
          <div key={g}>
            <h4>{g}</h4>
            {collections
              .filter((c) => c.group === g)
              .map((c) => (
                <AdminNavLink key={c.key} href={`/admin/c/${c.key}`}>
                  {c.label}
                </AdminNavLink>
              ))}
          </div>
        ))}
        <h4>Account</h4>
        <AdminNavLink href="/admin/account">Change password</AdminNavLink>
        <a className="nav" href="/" target="_blank" rel="noopener">View site ↗</a>
        <form action={logout}>
          <button type="submit">Sign out</button>
        </form>
        </div>
      </aside>
      <main>{children}</main>
    </div>
  );
}
