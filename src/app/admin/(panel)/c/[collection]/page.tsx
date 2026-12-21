import Link from "next/link";
import { notFound } from "next/navigation";
import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import { getCollection, type Collection } from "@/lib/collections";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { deleteItem } from "../../../actions";

type Props = {
  params: Promise<{ collection: string }>;
  searchParams: Promise<{ deleted?: string }>;
};

function cell(col: Collection, name: string, value: unknown) {
  const field = col.fields.find((f) => f.name === name);
  if (typeof value === "boolean" || field?.type === "boolean") {
    return <span className={`pill ${value ? "yes" : "no"}`}>{value ? "Yes" : "No"}</span>;
  }
  if (value instanceof Date) return value.toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" });
  const s = value === null || value === undefined ? "" : String(value);
  return s.length > 90 ? s.slice(0, 90) + "…" : s;
}

function headerFor(col: Collection, name: string) {
  if (name === "createdAt") return "Received";
  if (name === "sortOrder") return "Order";
  return col.fields.find((f) => f.name === name)?.label ?? name;
}

export default async function CollectionList({ params, searchParams }: Props) {
  const { collection } = await params;
  const { deleted } = await searchParams;
  const col = getCollection(collection);
  if (!col) notFound();

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const t = col.table as any;
  const order = col.newestFirst ? [desc(t.createdAt)] : t.sortOrder ? [asc(t.sortOrder), asc(t.id)] : [asc(t.id)];
  const rows = (await db().select().from(t).orderBy(...order)) as Record<string, unknown>[];
  const titleField = col.listFields[0];

  return (
    <>
      <div className="toolbar">
        <div>
          <h1>{col.label}</h1>
          <p className="sub">{col.description}</p>
        </div>
        {!col.readOnly && (
          <Link className="btn btn-primary" href={`/admin/c/${col.key}/new`}>
            + New {col.singular.toLowerCase()}
          </Link>
        )}
      </div>
      {deleted && <p className="ok" role="status" style={{ marginBottom: 14 }}>Deleted.</p>}

      {rows.length === 0 ? (
        <div className="panel">
          <p>No {col.label.toLowerCase()} yet.</p>
        </div>
      ) : (
        <div className="tbl-wrap">
        <table className="tbl">
          <thead>
            <tr>
              {col.listFields.map((f) => (
                <th key={f}>{headerFor(col, f)}</th>
              ))}
              <th />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const id = Number(r.id);
              return (
                <tr key={id}>
                  {col.listFields.map((f) => (
                    <td key={f}>
                      {f === titleField ? <Link href={`/admin/c/${col.key}/${id}`}>{cell(col, f, r[f]) || "(untitled)"}</Link> : cell(col, f, r[f])}
                    </td>
                  ))}
                  <td className="actions">
                    <Link className="btn btn-sm btn-ghost" href={`/admin/c/${col.key}/${id}`} style={{ marginRight: 8 }}>
                      {col.readOnly ? "Open" : "Edit"}
                    </Link>
                    <DeleteButton action={deleteItem.bind(null, col.key, id)} />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      )}
    </>
  );
}
