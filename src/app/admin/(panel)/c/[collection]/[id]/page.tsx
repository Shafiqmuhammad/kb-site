import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { getCollection } from "@/lib/collections";
import { FieldsForm } from "@/components/admin/FieldsForm";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteItem, saveItem, toggleEnquiryHandled } from "../../../../actions";

type Props = {
  params: Promise<{ collection: string; id: string }>;
  searchParams: Promise<{ saved?: string }>;
};

export default async function EditItem({ params, searchParams }: Props) {
  const { collection, id: idParam } = await params;
  const { saved } = await searchParams;
  const col = getCollection(collection);
  const id = Number(idParam);
  if (!col || !Number.isInteger(id) || id < 1) notFound();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = col.table as any;
  const [row] = (await db().select().from(t).where(eq(t.id, id)).limit(1)) as Record<string, unknown>[];
  if (!row) notFound();

  const back = (
    <p className="sub" style={{ marginBottom: 6 }}>
      <Link href={`/admin/c/${col.key}`}>← {col.label}</Link>
    </p>
  );

  if (col.readOnly) {
    // Enquiry view
    const handled = Boolean(row.handled);
    return (
      <>
        {back}
        <h1>{String(row.name)}</h1>
        <p className="sub">
          {String(row.type)} · {row.createdAt instanceof Date ? row.createdAt.toLocaleString("en-GB") : ""}
        </p>
        <div className="panel">
          <div>
            <b>Organisation:</b> {String(row.organisation || "—")}
          </div>
          <div>
            <b>Email:</b> <a href={`mailto:${String(row.email)}`}>{String(row.email)}</a>
          </div>
          <div className="msg">{String(row.message)}</div>
          <div className="form-actions">
            <a className="btn btn-primary" href={`mailto:${String(row.email)}?subject=${encodeURIComponent("Re: your " + String(row.type).toLowerCase())}`}>
              Reply by email
            </a>
            <form action={toggleEnquiryHandled.bind(null, id, !handled)} className="inline">
              <button className="btn btn-ghost" type="submit">
                {handled ? "Mark as not handled" : "Mark as handled"}
              </button>
            </form>
            <DeleteButton action={deleteItem.bind(null, col.key, id)} />
          </div>
        </div>
      </>
    );
  }

  const isPage = col.key === "pages";
  return (
    <>
      {back}
      <h1>Edit {col.singular.toLowerCase()}</h1>
      <p className="sub">
        {col.description}
        {isPage && row.published ? (
          <>
            {" "}
            <a href={`/${String(row.slug)}`} target="_blank" rel="noopener">View page ↗</a>
          </>
        ) : null}
      </p>
      <FieldsForm
        sections={[{ fields: col.fields }]}
        initial={row}
        action={saveItem.bind(null, col.key, id)}
        submitLabel="Save changes"
        savedMessage={saved ? "Created." : undefined}
        extraActions={<DeleteButton nested action={deleteItem.bind(null, col.key, id)} />}
      />
    </>
  );
}
