import "server-only";
import { randomUUID } from "node:crypto";
import {
  getPortfolioMediaPublicUrl,
  PORTFOLIO_MEDIA_BUCKET,
  STORAGE_FOLDERS,
  type StorageFolder,
} from "@/lib/storage-url";
import { getSupabaseAdminClient } from "@/lib/supabase-admin";

export {
  getPortfolioMediaPublicUrl,
  PORTFOLIO_MEDIA_BUCKET,
  STORAGE_FOLDERS,
  type StorageFolder,
};

export const MAX_MEDIA_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const ALLOWED_MEDIA_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
] as const;

export type AllowedMediaMimeType = (typeof ALLOWED_MEDIA_MIME_TYPES)[number];

const MIME_TO_EXTENSION: Record<AllowedMediaMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

/**
 * Verified admin actor context required before performing mutating storage
 * operations (upload / delete). Must come from an authenticated Supabase Auth
 * session verified against AdminUser in PostgreSQL.
 */
export interface AuthorizedAdminActor {
  adminUserId: string;
  email: string;
  isActive: true;
}

export interface UploadMediaInput {
  file: File;
  folder: StorageFolder;
  actor: AuthorizedAdminActor;
  subFolder?: string;
}

export interface UploadMediaResult {
  bucket: typeof PORTFOLIO_MEDIA_BUCKET;
  storagePath: string;
  publicUrl: string;
  mimeType: AllowedMediaMimeType;
  sizeBytes: number;
}

export class StorageValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageValidationError";
  }
}

export class StorageAuthorizationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "StorageAuthorizationError";
  }
}

function assertAuthorizedAdmin(actor: AuthorizedAdminActor | null | undefined): void {
  if (!actor || !actor.adminUserId?.trim() || !actor.email?.trim() || actor.isActive !== true) {
    throw new StorageAuthorizationError(
      "Unauthorized: an authenticated and active AdminUser is required for storage mutations."
    );
  }
}

function assertAllowedFolder(folder: string): asserts folder is StorageFolder {
  if (!(STORAGE_FOLDERS as readonly string[]).includes(folder)) {
    throw new StorageValidationError(
      `Invalid storage folder "${folder}". Allowed folders: ${STORAGE_FOLDERS.join(", ")}.`
    );
  }
}

function detectMimeFromMagicBytes(bytes: Uint8Array): AllowedMediaMimeType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  if (
    bytes.length >= 5 &&
    bytes[0] === 0x25 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x44 &&
    bytes[3] === 0x46 &&
    bytes[4] === 0x2d
  ) {
    return "application/pdf";
  }

  return null;
}

function sanitizeSegment(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function buildUniqueStoragePath(params: {
  folder: StorageFolder;
  originalName: string;
  mimeType: AllowedMediaMimeType;
  subFolder?: string;
}): string {
  assertAllowedFolder(params.folder);

  const baseName = params.originalName.replace(/\.[^/.]+$/, "");
  const cleanBase = sanitizeSegment(baseName) || "asset";
  const ext = MIME_TO_EXTENSION[params.mimeType];
  const uniqueId = `${Date.now()}-${randomUUID().slice(0, 8)}`;
  const fileName = `${uniqueId}-${cleanBase}.${ext}`;

  const cleanSubFolder = params.subFolder
    ? params.subFolder
        .split("/")
        .map(sanitizeSegment)
        .filter(Boolean)
        .join("/")
    : "";

  return cleanSubFolder
    ? `${params.folder}/${cleanSubFolder}/${fileName}`
    : `${params.folder}/${fileName}`;
}

export async function validateMediaFile(file: File): Promise<{
  buffer: Buffer;
  mimeType: AllowedMediaMimeType;
  sizeBytes: number;
}> {
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new StorageValidationError("No valid file provided.");
  }

  if (file.size <= 0) {
    throw new StorageValidationError("Uploaded file is empty.");
  }

  if (file.size > MAX_MEDIA_FILE_SIZE_BYTES) {
    throw new StorageValidationError(
      `File exceeds the maximum allowed size of ${MAX_MEDIA_FILE_SIZE_BYTES / (1024 * 1024)} MB.`
    );
  }

  const declaredMime = file.type as AllowedMediaMimeType;
  if (!(ALLOWED_MEDIA_MIME_TYPES as readonly string[]).includes(declaredMime)) {
    throw new StorageValidationError(
      "Unsupported file type. Allowed formats: JPEG, PNG, WebP, and PDF."
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.byteLength > MAX_MEDIA_FILE_SIZE_BYTES) {
    throw new StorageValidationError(
      `File exceeds the maximum allowed size of ${MAX_MEDIA_FILE_SIZE_BYTES / (1024 * 1024)} MB.`
    );
  }

  const detectedMime = detectMimeFromMagicBytes(buffer);
  if (!detectedMime || detectedMime !== declaredMime) {
    throw new StorageValidationError(
      "File content does not match the declared JPEG, PNG, WebP, or PDF format."
    );
  }

  return {
    buffer,
    mimeType: detectedMime,
    sizeBytes: buffer.byteLength,
  };
}

export function normalizeManagedStoragePath(storagePath: string): string {
  const normalized = storagePath.trim().replace(/^\/+/, "");
  if (!normalized || normalized.includes("..") || normalized.includes("\\")) {
    throw new StorageValidationError("Invalid storage path.");
  }

  const [rootFolder] = normalized.split("/");
  if (!rootFolder || !(STORAGE_FOLDERS as readonly string[]).includes(rootFolder)) {
    throw new StorageValidationError(
      `Storage path must start with one of: ${STORAGE_FOLDERS.join(", ")}.`
    );
  }

  return normalized;
}

export async function uploadPortfolioMedia(
  input: UploadMediaInput
): Promise<UploadMediaResult> {
  assertAuthorizedAdmin(input.actor);
  assertAllowedFolder(input.folder);

  const { buffer, mimeType, sizeBytes } = await validateMediaFile(input.file);
  const storagePath = buildUniqueStoragePath({
    folder: input.folder,
    originalName: input.file.name || "file",
    mimeType,
    subFolder: input.subFolder,
  });

  const supabase = getSupabaseAdminClient();
  const { error } = await supabase.storage
    .from(PORTFOLIO_MEDIA_BUCKET)
    .upload(storagePath, buffer, {
      contentType: mimeType,
      upsert: false,
      cacheControl: "31536000",
    });

  if (error) {
    throw new Error(`Supabase Storage upload failed: ${error.message}`);
  }

  return {
    bucket: PORTFOLIO_MEDIA_BUCKET,
    storagePath,
    publicUrl: getPortfolioMediaPublicUrl(storagePath),
    mimeType,
    sizeBytes,
  };
}

export async function deletePortfolioMedia(params: {
  storagePath: string;
  actor: AuthorizedAdminActor;
}): Promise<{ deletedPath: string }> {
  assertAuthorizedAdmin(params.actor);

  const normalizedPath = normalizeManagedStoragePath(params.storagePath);
  const supabase = getSupabaseAdminClient();
  const { error } = await supabase.storage
    .from(PORTFOLIO_MEDIA_BUCKET)
    .remove([normalizedPath]);

  if (error) {
    throw new Error(`Supabase Storage delete failed: ${error.message}`);
  }

  return { deletedPath: normalizedPath };
}
