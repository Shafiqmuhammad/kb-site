import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedPage } from "@/lib/content";
import { renderMarkdown } from "@/lib/markdown";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { title: "Not found" };
  const page = await getPublishedPage(slug);
  if (!page) return { title: "Not found" };
  return {
    title: page.seoTitle || page.title,
    description: page.seoDescription || page.summary || undefined,
  };
}

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export default async function CmsPage({ params }: Props) {
  const { slug } = await params;
  if (!SLUG.test(slug)) notFound(); // e.g. favicon.ico, robots.txt: no database lookup
  const page = await getPublishedPage(slug);
  if (!page) notFound();

  return (
    <main>
      <section className="page-hero">
        <div className="wrap">
          <h1>{page.title}</h1>
          {page.summary && <p className="lead">{page.summary}</p>}
        </div>
      </section>
      <div className="wrap">
        <article className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(page.body) }} />
      </div>
    </main>
  );
}
