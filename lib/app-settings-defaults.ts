import { WORKS } from "@/data/works";
import { ADMIN_EMAIL } from "@/lib/constants";
import type { AppSettings, WorkSettings } from "@/lib/app-settings-types";
import type { WorkId } from "@/lib/types";
import { getAdminWorkPreset, getOwnerWorkPreset } from "@/lib/work-presets";

export function createDefaultAppSettings(
  adminName = "관리자",
  adminEmail = ADMIN_EMAIL
): AppSettings {
  return {
    version: 2,
    setupComplete: false,
    adminName,
    adminEmail,
    storageMode: "browser",
    storageNotes: "",
    users: [
      {
        id: "admin",
        name: adminName,
        email: adminEmail.toLowerCase(),
        role: "admin",
        storageConfigured: false,
        worksConfigured: false,
      },
    ],
    works: getAdminWorkPreset(),
    userWorks: {},
    updatedAt: new Date().toISOString(),
  };
}

export function createOwnerWorkSettings(
  ownerIndex: number
): Record<WorkId, WorkSettings> {
  return getOwnerWorkPreset(ownerIndex);
}

/** @deprecated use getAdminWorkPreset from work-presets */
export function createDefaultWorkSettings(): Record<WorkId, WorkSettings> {
  return getAdminWorkPreset();
}

export { getAdminWorkPreset, getOwnerWorkPreset };
