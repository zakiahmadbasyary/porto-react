import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DEFAULT_ADMIN_UID = "af624933-5a56-4aa0-8d87-6f05a9e1b708";
const DEFAULT_ADMIN_EMAIL = "zakibasyary@gmail.com";

async function main() {
  const adminUid = process.env.ADMIN_AUTH_UID?.trim() || DEFAULT_ADMIN_UID;
  const adminEmail = (
    process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL
  ).toLowerCase();

  const adminUser = await prisma.adminUser.upsert({
    where: { id: adminUid },
    update: {
      email: adminEmail,
      isActive: true,
    },
    create: {
      id: adminUid,
      email: adminEmail,
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  const totalAdminUsers = await prisma.adminUser.count();

  console.log(
    JSON.stringify(
      {
        synced: true,
        totalAdminUsers,
        adminUser,
      },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error("Failed to sync AdminUser:", error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
