import { SettingsManager } from "@/components/admin/SettingsManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { getAdminSettingsData } from "@/lib/services/admin-cms";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  await requireAdminOrRedirect();
  const { settings, socialLinks } = await getAdminSettingsData();
  return <SettingsManager settings={settings} socialLinks={socialLinks} />;
}
