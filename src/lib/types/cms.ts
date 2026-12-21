import type { StorageFolder } from "@/lib/storage-url";

export const CONTENT_STATUS = {
  DRAFT: "DRAFT",
  PUBLISHED: "PUBLISHED",
  ARCHIVED: "ARCHIVED",
} as const;

export type ContentStatusValue =
  (typeof CONTENT_STATUS)[keyof typeof CONTENT_STATUS];

export const PROJECT_SECTION = {
  SELECTED_WORK: "SELECTED_WORK",
  PLAYGROUND: "PLAYGROUND",
} as const;

export type ProjectSectionValue =
  (typeof PROJECT_SECTION)[keyof typeof PROJECT_SECTION];

export const MESSAGE_STATUS = {
  UNREAD: "UNREAD",
  READ: "READ",
  ARCHIVED: "ARCHIVED",
} as const;

export type MessageStatusValue =
  (typeof MESSAGE_STATUS)[keyof typeof MESSAGE_STATUS];

export interface PublicPortrait {
  id: string;
  url: string;
  alt: string;
  caption: string;
}

export interface MediaAssetItem {
  storagePath: string;
  folder: StorageFolder;
  name: string;
  publicUrl: string;
  mimeType: string | null;
  sizeBytes: number | null;
  updatedAt: string | null;
  inUseBy: string[];
}
