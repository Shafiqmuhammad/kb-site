import { FieldsForm } from "@/components/admin/FieldsForm";
import type { Field } from "@/lib/collections";
import { changePassword } from "../../actions";

const fields: Field[] = [
  { name: "current", label: "Current password", type: "password", required: true },
  { name: "next", label: "New password", type: "password", required: true, help: "At least 10 characters." },
  { name: "confirm", label: "Confirm new password", type: "password", required: true },
];

export default function AccountPage() {
  return (
    <>
      <h1>Change password</h1>
      <p className="sub">Use a long, unique password.</p>
      <FieldsForm sections={[{ fields }]} initial={{}} action={changePassword} submitLabel="Change password" />
    </>
  );
}
