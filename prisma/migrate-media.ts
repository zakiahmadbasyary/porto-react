import fs from "node:fs";
import path from "node:path";
import { PrismaClient, ProjectSection } from "@prisma/client";
import {
  getPortfolioMediaPublicUrl,
  uploadPortfolioMedia,
  type AuthorizedAdminActor,
  type StorageFolder,
} from "../src/lib/storage-core";

const prisma = new PrismaClient();

function getMimeFromFilename(fileName: string): "image/jpeg" | "image/png" | "image/webp" | null {
  const ext = path.extname(fileName).toLowerCase();
  if (ext === ".jpg" || ext === ".jpeg") return "image/jpeg";
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  return null;
}

function isLocalPublicImage(storagePath: string): boolean {
  return storagePath.trim().startsWith("/images/");
}

async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastError: unknown;
  for (let i = 1; i <= attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < attempts) {
        await new Promise((resolve) => setTimeout(resolve, i * 1500));
      }
    }
  }
  throw lastError;
}

async function verifyPublicUrl(url: string): Promise<{ ok: boolean; status: number }> {
  for (let i = 1; i <= 3; i++) {
    try {
      const res = await fetch(url, { method: "HEAD" });
      if (res.ok) {
        return { ok: true, status: res.status };
      }
      const getRes = await fetch(url, { method: "GET" });
      if (getRes.ok) {
        return { ok: true, status: getRes.status };
      }
      if (i === 3) return { ok: false, status: getRes.status };
    } catch {
      if (i === 3) return { ok: false, status: 0 };
    }
    await new Promise((resolve) => setTimeout(resolve, i * 1500));
  }
  return { ok: false, status: 0 };
}

async function migrateRecord(params: {
  label: string;
  currentPath: string;
  folder: StorageFolder;
  subFolder?: string;
  actor: AuthorizedAdminActor;
  updateDb: (newStoragePath: string) => Promise<void>;
}) {
  const { label, currentPath, folder, subFolder, actor, updateDb } = params;

  if (!isLocalPublicImage(currentPath)) {
    const publicUrl = getPortfolioMediaPublicUrl(currentPath);
    const verified = await verifyPublicUrl(publicUrl);
    return {
      label,
      action: "skipped_already_migrated" as const,
      storagePath: currentPath,
      urlOk: verified.ok,
      httpStatus: verified.status,
    };
  }

  const relativePublicPath = currentPath.trim().replace(/^\/+/, "");
  const localFilePath = path.join(process.cwd(), "public", relativePublicPath);

  if (!fs.existsSync(localFilePath)) {
    return {
      label,
      action: "failed" as const,
      storagePath: currentPath,
      error: `Local file not found: ${relativePublicPath}`,
    };
  }

  const mimeType = getMimeFromFilename(localFilePath);
  if (!mimeType) {
    return {
      label,
      action: "failed" as const,
      storagePath: currentPath,
      error: `Unsupported image extension for ${relativePublicPath}`,
    };
  }

  const buffer = fs.readFileSync(localFilePath);
  const fileName = path.basename(localFilePath);
  const file = new File([buffer], fileName, { type: mimeType });

  try {
    const uploaded = await withRetry(() =>
      uploadPortfolioMedia({
        file,
        folder,
        subFolder,
        actor,
      })
    );

    await withRetry(() => updateDb(uploaded.storagePath));
    const verified = await verifyPublicUrl(uploaded.publicUrl);

    return {
      label,
      action: "migrated" as const,
      from: currentPath,
      storagePath: uploaded.storagePath,
      urlOk: verified.ok,
      httpStatus: verified.status,
    };
  } catch (err) {
    return {
      label,
      action: "failed" as const,
      storagePath: currentPath,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

async function main() {
  const activeAdmin = await withRetry(() =>
    prisma.adminUser.findFirst({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
      select: { id: true, email: true, isActive: true },
    })
  );

  if (!activeAdmin || !activeAdmin.isActive) {
    throw new Error("No active AdminUser found in database to authorize media migration.");
  }

  const actor: AuthorizedAdminActor = {
    adminUserId: activeAdmin.id,
    email: activeAdmin.email,
    isActive: true,
  };

  const portraits = await prisma.profilePortrait.findMany({
    orderBy: { sortOrder: "asc" },
    select: { id: true, storagePath: true, caption: true, alt: true },
  });

  const projectImages = await prisma.projectImage.findMany({
    orderBy: [{ project: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    select: {
      id: true,
      storagePath: true,
      project: { select: { slug: true, sectionType: true, title: true } },
    },
  });

  const results = [];

  for (const portrait of portraits) {
    const result = await migrateRecord({
      label: `ProfilePortrait: ${portrait.caption || portrait.alt}`,
      currentPath: portrait.storagePath,
      folder: "profile",
      actor,
      updateDb: async (newStoragePath) => {
        await prisma.profilePortrait.update({
          where: { id: portrait.id },
          data: { storagePath: newStoragePath },
        });
      },
    });
    results.push(result);
  }

  for (const img of projectImages) {
    const folder: StorageFolder =
      img.project.sectionType === ProjectSection.PLAYGROUND
        ? "playground"
        : "projects";

    const result = await migrateRecord({
      label: `ProjectImage: ${img.project.title}`,
      currentPath: img.storagePath,
      folder,
      subFolder: img.project.slug,
      actor,
      updateDb: async (newStoragePath) => {
        await prisma.projectImage.update({
          where: { id: img.id },
          data: { storagePath: newStoragePath },
        });
      },
    });
    results.push(result);
  }

  const migrated = results.filter((r) => r.action === "migrated").length;
  const skipped = results.filter((r) => r.action === "skipped_already_migrated").length;
  const failed = results.filter((r) => r.action === "failed").length;
  const urlVerified = results.filter((r) => "urlOk" in r && r.urlOk).length;

  console.log(
    JSON.stringify(
      {
        summary: {
          totalRecords: results.length,
          migrated,
          skippedAlreadyMigrated: skipped,
          failed,
          publicUrlVerified: urlVerified,
        },
        results,
      },
      null,
      2
    )
  );

  if (failed > 0) {
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error("Media migration failed:", error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
