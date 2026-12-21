import { ProfileManager } from "@/components/admin/ProfileManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { getAdminProfileData } from "@/lib/services/admin-cms";
import { listPortfolioMedia } from "@/lib/services/media-service";
import { getPortfolioMediaPublicUrl } from "@/lib/storage-url";

export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  await requireAdminOrRedirect();

  const [profile, media] = await Promise.all([
    getAdminProfileData(),
    listPortfolioMedia("profile"),
  ]);

  const mappedProfile = profile
    ? {
        ...profile,
        portraits: profile.portraits.map((p) => ({
          ...p,
          publicUrl: getPortfolioMediaPublicUrl(p.storagePath),
        })),
      }
    : null;

  return (
    <ProfileManager
      initialProfile={mappedProfile}
      availableStoragePaths={media.items.map((i) => i.storagePath)}
    />
  );
}
