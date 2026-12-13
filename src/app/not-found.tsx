import Link from "next/link";

export default function NotFound() {
  return (
    <main className="wrap" style={{ padding: "120px 24px" }}>
      <p className="eyebrow">404</p>
      <h1 style={{ fontSize: 44, marginBottom: 16 }}>Page not found</h1>
      <p className="lead" style={{ marginBottom: 28 }}>The page you are looking for does not exist or is not published.</p>
      <Link className="btn btn-primary" href="/">Back to home</Link>
    </main>
  );
}
