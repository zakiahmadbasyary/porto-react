import { ExperienceManager } from "@/components/admin/ExperienceManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { getAdminExperiencesData } from "@/lib/services/admin-cms";

export const dynamic = "force-dynamic";

export default async function AdminExperiencePage() {
  await requireAdminOrRedirect();
  const rows = await getAdminExperiencesData();

  const items = rows.map((row) => ({
    ...row,
    responsibilities: Array.isArray(row.responsibilities)
      ? row.responsibilities.filter((r): r is string => typeof r === "string")
      : [],
  }));

  return <ExperienceManager items={items} />;
}
