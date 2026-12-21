"use client";

import dynamic from "next/dynamic";

// Three.js loads only in the browser, after the page is interactive.
const Globe = dynamic(() => import("./Globe"), { ssr: false });

export function HeroGlobe() {
  return (
    <div className="hero-globe">
      <Globe />
      <p className="globe-hint" aria-hidden="true">Drag to rotate</p>
    </div>
  );
}
