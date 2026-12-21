import { MediaManager } from "@/components/admin/MediaManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { listPortfolioMedia } from "@/lib/services/media-service";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  await requireAdminOrRedirect();
  const { items, storageError } = await listPortfolioMedia();
  return <MediaManager items={items} storageError={storageError} />;
}
