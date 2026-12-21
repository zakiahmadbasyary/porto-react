import { SkillsManager } from "@/components/admin/SkillsManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { getAdminSkillsData } from "@/lib/services/admin-cms";

export const dynamic = "force-dynamic";

export default async function AdminSkillsPage() {
  await requireAdminOrRedirect();
  const categories = await getAdminSkillsData();
  return <SkillsManager categories={categories} />;
}
