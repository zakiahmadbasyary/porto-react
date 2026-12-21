import { CertificatesManager } from "@/components/admin/CertificatesManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { getAdminCertificatesData } from "@/lib/services/admin-cms";

export const dynamic = "force-dynamic";

export default async function AdminCertificatesPage() {
  await requireAdminOrRedirect();
  const items = await getAdminCertificatesData();
  return <CertificatesManager items={items} />;
}
