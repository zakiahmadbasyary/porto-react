import { EducationManager } from "@/components/admin/EducationManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { getAdminEducationsData } from "@/lib/services/admin-cms";

export const dynamic = "force-dynamic";

export default async function AdminEducationPage() {
  await requireAdminOrRedirect();
  const items = await getAdminEducationsData();
  return <EducationManager items={items} />;
}
