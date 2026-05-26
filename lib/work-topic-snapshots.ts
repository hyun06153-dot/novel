import type { WorkTopicSnapshot, WorkSettings } from "@/lib/app-settings-types";
import type { WorkId } from "@/lib/types";
import { findTopicPresetByTitle } from "@/lib/work-presets";

export function snapshotWorkTopic(work: WorkSettings): WorkTopicSnapshot {
  return {
    title: work.title?.trim() ?? "",
    synopsis: work.synopsis?.trim() ?? "",
    characters: work.characters?.trim() ?? "",
    world: work.world?.trim() ?? "",
    writingGuide: work.writingGuide?.trim() ?? "",
    description: work.description?.trim() ?? "",
  };
}

export function applyWorkTopicSnapshot(
  work: WorkSettings,
  snapshot: WorkTopicSnapshot
): WorkSettings {
  return {
    ...work,
    enabled: true,
    title: snapshot.title,
    synopsis: snapshot.synopsis,
    characters: snapshot.characters,
    world: snapshot.world,
    writingGuide: snapshot.writingGuide,
    description: snapshot.description,
  };
}

/** 복원 가능한 주제 이력 (오래된 순). previousTitle만 있는 구 데이터도 보완 */
export function getRestorableTopicHistory(
  work: WorkSettings,
  workId: WorkId,
  role: "admin" | "owner"
): WorkTopicSnapshot[] {
  const history = [...(work.topicHistory ?? [])].filter((h) => h.title?.trim());

  if (history.length === 0 && work.previousTitle?.trim()) {
    const fromPreset = findTopicPresetByTitle(
      workId,
      work.previousTitle,
      role
    );
    if (fromPreset) {
      history.push(fromPreset);
    } else {
      history.push({
        title: work.previousTitle,
        synopsis: work.previousSynopsis,
      });
    }
  }

  return history;
}

export function hasRestorableTopicHistory(
  work: WorkSettings,
  workId: WorkId,
  role: "admin" | "owner"
): boolean {
  return getRestorableTopicHistory(work, workId, role).length > 0;
}

/** 이력에서 선택한 주제로 복원. 랜덤 변경 횟수는 차감하지 않음 */
export function restoreWorkTopicFromHistory(
  work: WorkSettings,
  workId: WorkId,
  role: "admin" | "owner",
  historyIndex: number
): WorkSettings | null {
  const history = getRestorableTopicHistory(work, workId, role);
  if (historyIndex < 0 || historyIndex >= history.length) return null;

  const target = history[historyIndex];
  const remainingHistory = history.filter((_, i) => i !== historyIndex);
  const currentSnapshot = snapshotWorkTopic(work);

  return {
    ...applyWorkTopicSnapshot(work, target),
    topicHistory: [...remainingHistory, currentSnapshot],
    previousTitle: work.title,
    previousSynopsis: work.synopsis,
    topicChangeCount: work.topicChangeCount,
  };
}

/** 랜덤 변경 직전: 현재 주제를 이력에 저장 */
export function pushTopicHistoryBeforeChange(
  work: WorkSettings
): WorkTopicSnapshot[] {
  const snapshot = snapshotWorkTopic(work);
  if (!snapshot.title) return work.topicHistory ?? [];
  const history = [...(work.topicHistory ?? [])];
  const last = history[history.length - 1];
  if (last?.title === snapshot.title) return history;
  return [...history, snapshot];
}
