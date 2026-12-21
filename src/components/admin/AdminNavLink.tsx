"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNavLink({ href, children }: { href: string; children: React.ReactNode }) {
  const path = usePathname();
  const active = href === "/admin" ? path === "/admin" : path === href || path.startsWith(href + "/");
  return (
    <Link
      className={`nav${active ? " active" : ""}`}
      href={href}
      aria-current={active ? "page" : undefined}
      onClick={() => {
        const t = document.getElementById("adm-menu") as HTMLInputElement | null;
        if (t) t.checked = false; // close the mobile menu after choosing
      }}
    >
      {children}
    </Link>
  );
}
