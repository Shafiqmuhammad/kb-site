import Link from "next/link";
import { notFound } from "next/navigation";
import { FieldsForm } from "@/components/admin/FieldsForm";
import { getCollection } from "@/lib/collections";
import { saveItem } from "../../../../actions";

type Props = { params: Promise<{ collection: string }> };

export default async function NewItem({ params }: Props) {
  const { collection } = await params;
  const col = getCollection(collection);
  if (!col || col.readOnly) notFound();

  const defaults: Record<string, unknown> = { sortOrder: 0 };
  if (col.key === "publications") defaults.published = true;

  return (
    <>
      <p className="sub" style={{ marginBottom: 6 }}>
        <Link href={`/admin/c/${col.key}`}>← {col.label}</Link>
      </p>
      <h1>New {col.singular.toLowerCase()}</h1>
      <p className="sub">{col.description}</p>
      <FieldsForm
        sections={[{ fields: col.fields }]}
        initial={defaults}
        action={saveItem.bind(null, col.key, null)}
        submitLabel={`Create ${col.singular.toLowerCase()}`}
      />
    </>
  );
}
