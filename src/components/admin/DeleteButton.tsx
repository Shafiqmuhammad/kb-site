"use client";

type Props = {
  action: () => Promise<void>;
  label?: string;
  /** Set when rendered inside another <form>: uses formAction instead of a nested form. */
  nested?: boolean;
};

const confirmDelete = (e: React.MouseEvent | React.FormEvent) => {
  if (!window.confirm("Delete this item? This can't be undone.")) e.preventDefault();
};

export function DeleteButton({ action, label = "Delete", nested }: Props) {
  if (nested) {
    return (
      <button className="btn btn-sm btn-danger" type="submit" formAction={action} formNoValidate onClick={confirmDelete}>
        {label}
      </button>
    );
  }
  return (
    <form className="inline" action={action} onSubmit={confirmDelete}>
      <button className="btn btn-sm btn-danger" type="submit">{label}</button>
    </form>
  );
}
