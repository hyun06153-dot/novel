import {
  MAX_TOPIC_CHANGES,
  type AppSettings,
  type UserProfile,
  type WorkSettings,
} from "@/lib/app-settings-types";
import type { WorkId } from "@/lib/types";
import { getAdminWorkPreset, getOwnerWorkPreset } from "@/lib/work-presets";
import { getActiveOwners } from "@/lib/user-management";
import { hasStartedDay1Writing } from "@/lib/storage";
import { getWorkSettingsForUser } from "@/lib/works-config";

export { MAX_TOPIC_CHANGES };

const WORK_IDS: WorkId[] = ["romance-fantasy", "modern", "wuxia"];

/** @deprecated 작품별 topicChangeCount 사용 */
export function getTopicChangeCount(user: UserProfile): number {
  return user.topicChangeCount ?? 0;
}

export function getWorkTopicChangeCount(work: WorkSettings): number {
  return work.topicChangeCount ?? 0;
}

export function getRemainingTopicChangesForWork(work: WorkSettings): number {
  return Math.max(0, MAX_TOPIC_CHANGES - getWorkTopicChangeCount(work));
}

/** @deprecated 작품별 변경 횟수 사용 */
export function getRemainingTopicChanges(user: UserProfile): number {
  return Math.max(0, MAX_TOPIC_CHANGES - getTopicChangeCount(user));
}

export function canChangeWorkTopicForWork(work: WorkSettings): boolean {
  return (
    getRemainingTopicChangesForWork(work) > 0 && !hasStartedDay1Writing()
  );
}

export function canRestoreWorkTopic(work: WorkSettings): boolean {
  return !hasStartedDay1Writing();
}

/** @deprecated canChangeWorkTopicForWork 사용 */
export function canChangeWorkTopics(user: UserProfile): boolean {
  return getRemainingTopicChanges(user) > 0 && !hasStartedDay1Writing();
}

export function getOwnerSlotIndex(
  settings: AppSettings,
  userId: string
): number {
  const owners = getActiveOwners(settings.users);
  const idx = owners.findIndex((u) => u.id === userId);
  return idx >= 0 ? idx : owners.length;
}

export function getSuggestedWorksForUser(
  settings: AppSettings,
  user: UserProfile
): Record<WorkId, WorkSettings> {
  return user.role === "admin"
    ? getAdminWorkPreset()
    : getOwnerWorkPreset(getOwnerSlotIndex(settings, user.id));
}

/** 편집용: 저장된 설정 또는 사용자별 추천 프리셋 */
export function resolveEditableWorks(
  settings: AppSettings,
  user: UserProfile
): Record<WorkId, WorkSettings> {
  const existing = getWorkSettingsForUser(settings, user);
  const hasContent = Object.values(existing).some(
    (w) => w?.title?.trim() || w?.synopsis?.trim()
  );
  if (hasContent) {
    return {
      "romance-fantasy": { ...existing["romance-fantasy"], enabled: true },
      modern: { ...existing.modern, enabled: true },
      wuxia: { ...existing.wuxia, enabled: true },
    };
  }
  return getSuggestedWorksForUser(settings, user);
}

export function needsInitialSetup(user: UserProfile): boolean {
  return !user.storageConfigured || !user.worksConfigured;
}

export function needsStorageSetup(user: UserProfile): boolean {
  return !user.storageConfigured;
}

export function needsWorksSetup(user: UserProfile): boolean {
  return !user.worksConfigured;
}

export function getPostLoginPath(user: UserProfile): string {
  if (!user.storageConfigured) return "/onboarding";
  if (!user.worksConfigured) return "/works-setup";
  return user.role === "admin" ? "/" : "/works";
}

export function validateWorkSettings(
  works: Record<WorkId, WorkSettings>
): string | null {
  for (const id of WORK_IDS) {
    const w = works[id];
    if (!w?.title?.trim()) {
      return "3개 작품 모두 제목을 입력해 주세요.";
    }
    if (!w?.synopsis?.trim()) {
      return "3개 작품 모두 시놉시스(주제 힌트)를 확인해 주세요.";
    }
  }
  return null;
}
