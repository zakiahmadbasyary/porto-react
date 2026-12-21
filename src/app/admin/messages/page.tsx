import { MessagesManager } from "@/components/admin/MessagesManager";
import { requireAdminOrRedirect } from "@/lib/auth/admin";
import { getAdminMessagesData } from "@/lib/services/admin-cms";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  await requireAdminOrRedirect();
  const rows = await getAdminMessagesData();

  const items = rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
  }));

  return <MessagesManager items={items} />;
}
