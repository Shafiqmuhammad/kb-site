"use client";

import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="wrap" style={{ padding: "120px 24px", maxWidth: 720 }}>
      <p className="eyebrow">Temporarily unavailable</p>
      <h1 style={{ fontSize: 40, marginBottom: 16 }}>The site couldn&apos;t load its content</h1>
      <p className="lead" style={{ marginBottom: 24 }}>
        Please try again in a moment. If you manage this site, open <a href="/api/health">/api/health</a> to see what
        needs fixing.
      </p>
      {error.digest && <p className="help">Reference: {error.digest}</p>}
      <button className="btn btn-primary" onClick={reset} style={{ marginTop: 20 }}>
        Try again
      </button>
    </main>
  );
}
