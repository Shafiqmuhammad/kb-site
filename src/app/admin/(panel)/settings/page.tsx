import { FieldsForm } from "@/components/admin/FieldsForm";
import { getSettings } from "@/lib/content";
import { settingsFields } from "@/lib/collections";
import { saveSettings } from "../../actions";

export default async function SettingsPage() {
  const settings = await getSettings();
  return (
    <>
      <h1>Site settings</h1>
      <p className="sub">Name, section headings, contact links and SEO.</p>
      <FieldsForm
        sections={settingsFields}
        initial={settings as unknown as Record<string, unknown>}
        action={saveSettings}
        submitLabel="Save settings"
      />
    </>
  );
}
