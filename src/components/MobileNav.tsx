"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

type Item = { href: string; label: string };

/** Menu button and glass drop-down panel for phones and tablets (hidden on desktop by CSS). */
export function MobileNav({ items }: { items: Item[] }) {
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [mounted, setMounted] = useState(false);
  const [top, setTop] = useState(72);

  useEffect(() => setMounted(true), []);

  // The panel lives outside the header (whose blur would otherwise show the page through it),
  // so position it just below the header whenever it opens or the page scrolls.
  useEffect(() => {
    if (!open) return;
    const place = () => {
      const h = buttonRef.current?.closest("header");
      if (h) setTop(Math.max(8, h.getBoundingClientRect().bottom + 8));
    };
    place();
    window.addEventListener("scroll", place, { passive: true });
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place);
      window.removeEventListener("resize", place);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    const onClick = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !buttonRef.current?.contains(t)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    panelRef.current?.querySelector<HTMLAnchorElement>("a")?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={`menu-toggle${open ? " open" : ""}`}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((v) => !v)}
      >
        <span />
        <span />
        <span />
      </button>
      {mounted &&
        createPortal(
          <div id="mobile-menu" ref={panelRef} className={`mobile-menu${open ? " open" : ""}`} hidden={!open} style={{ top }}>
            <nav aria-label="Mobile">
              {items.map((it) => (
                <Link key={it.href} href={it.href} onClick={() => setOpen(false)}>
                  {it.label}
                </Link>
              ))}
              <Link className="btn btn-primary" href="/#contact" onClick={() => setOpen(false)}>
                Get in touch
              </Link>
            </nav>
          </div>,
          document.body,
        )}
    </>
  );
}
