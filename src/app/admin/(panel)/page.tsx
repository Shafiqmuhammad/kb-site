import Link from "next/link";
import { count, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { collections } from "@/lib/collections";

export default async function Dashboard() {
  const d = db();
  const counts = await Promise.all(
    collections.map(async (c) => {
      const [row] = await d.select({ n: count() }).from(c.table);
      return { key: c.key, label: c.label, n: Number(row?.n ?? 0) };
    }),
  );
  const [open] = await d.select({ n: count() }).from(schema.enquiries).where(eq(schema.enquiries.handled, false));
  const unhandled = Number(open?.n ?? 0);

  return (
    <>
      <h1>Dashboard</h1>
      <p className="sub">Edit any part of the website. Changes appear on the live site as soon as you save.</p>
      {unhandled > 0 && (
        <div className="notice">
          You have <b>{unhandled}</b> unhandled {unhandled === 1 ? "enquiry" : "enquiries"}.{" "}
          <Link href="/admin/c/enquiries">Open the inbox →</Link>
        </div>
      )}
      <div className="cards">
        <Link className="card" href="/admin/settings">
          <b>⚙</b>
          <span>Site settings: name, headings, links, SEO</span>
        </Link>
        {counts.map((c) => (
          <Link className="card" key={c.key} href={`/admin/c/${c.key}`}>
            <b>{c.n}</b>
            <span>{c.label}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
