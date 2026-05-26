"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { WorkSetupForm } from "@/components/WorkSetupForm";
import { saveAppSettings } from "@/lib/app-settings-client";
import type { AppSettings, WorkSettings } from "@/lib/app-settings-types";
import type { WorkId } from "@/lib/types";
import { getWorkLabel } from "@/lib/work-labels";
import { pickRandomWorkTopicForTrack } from "@/lib/work-presets";
import {
  getRestorableTopicHistory,
  pushTopicHistoryBeforeChange,
  restoreWorkTopicFromHistory,
} from "@/lib/work-topic-snapshots";
import {
  MAX_TOPIC_CHANGES,
  canChangeWorkTopicForWork,
  canRestoreWorkTopic,
  getRemainingTopicChangesForWork,
  getWorkTopicChangeCount,
  resolveEditableWorks,
} from "@/lib/works-setup";
import { hasStartedDay1Writing } from "@/lib/storage";
import { BookMarked, Lock, PenLine } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Props = {
  show?: boolean;
};

export function WorksTopicChangeSection({ show = true }: Props) {
  const { settings, currentUser, refreshSettings, isAdmin, isOwner } = useApp();
  const [draftWorks, setDraftWorks] = useState<Record<
    WorkId,
    WorkSettings
  > | null>(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [saving, setSaving] = useState(false);
  const [randomizingWorkId, setRandomizingWorkId] = useState<WorkId | null>(
    null
  );
  const [restoringWorkId, setRestoringWorkId] = useState<WorkId | null>(null);
  const [day1Started, setDay1Started] = useState(false);

  const canEdit = isAdmin || isOwner;
  const role =
    currentUser?.role === "admin" ? ("admin" as const) : ("owner" as const);

  useEffect(() => {
    setDay1Started(hasStartedDay1Writing());
  }, [currentUser?.id]);

  useEffect(() => {
    if (!settings || !currentUser) return;
    setDraftWorks(resolveEditableWorks(settings, currentUser));
  }, [settings, currentUser]);

  async function persistWorks(nextWorks: Record<WorkId, WorkSettings>) {
    if (!settings || !currentUser) return;

    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const payload: AppSettings = {
        ...settings,
        updatedAt: new Date().toISOString(),
      };

      if (currentUser.role === "admin") {
        payload.works = nextWorks;
      } else {
        payload.userWorks = {
          ...settings.userWorks,
          [currentUser.id]: nextWorks,
        };
      }

      await saveAppSettings(payload);
      await refreshSettings();
      setDay1Started(hasStartedDay1Writing());
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setSaving(false);
    }
  }

  async function handleRandomTopic(workId: WorkId) {
    if (!settings || !currentUser || !draftWorks) return;

    const current = draftWorks[workId];
    if (!canChangeWorkTopicForWork(current)) {
      setError(
        day1Started
          ? "Day 1 집필을 시작하여 주제를 변경할 수 없습니다."
          : "이 작품의 주제 변경 횟수를 모두 사용했습니다."
      );
      return;
    }

    const randomWork = pickRandomWorkTopicForTrack(workId, current, role);

    if (!randomWork) {
      setError("다른 주제를 찾을 수 없습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    const label = getWorkLabel(workId);
    const remaining = getRemainingTopicChangesForWork(current);

    if (
      !confirm(
        `${label} 주제를 랜덤으로 바꾸시겠습니까?\n\n새 제목: ${randomWork.title}\n\n남은 변경: ${remaining}회 → ${remaining - 1}회\n\n※ 바꾸기 전 주제는 아래「이전 주제 복원」에서 횟수 없이 되돌릴 수 있습니다.`
      )
    ) {
      return;
    }

    setRandomizingWorkId(workId);

    const nextCount = getWorkTopicChangeCount(current) + 1;
    const withPrevious: WorkSettings = {
      ...randomWork,
      topicHistory: pushTopicHistoryBeforeChange(current),
      previousTitle: current.title,
      previousSynopsis: current.synopsis,
      topicChangeCount: nextCount,
    };

    const nextWorks: Record<WorkId, WorkSettings> = {
      ...draftWorks,
      [workId]: withPrevious,
    };

    await persistWorks(nextWorks);
    setDraftWorks(nextWorks);
    setSuccess(
      `${label} 주제가 변경되었습니다. (남은 ${MAX_TOPIC_CHANGES - nextCount}회)`
    );
    setRandomizingWorkId(null);
  }

  async function handleRestoreTopic(workId: WorkId, historyIndex: number) {
    if (!settings || !currentUser || !draftWorks) return;

    const current = draftWorks[workId];
    if (!canRestoreWorkTopic(current)) {
      setError("Day 1 집필을 시작하여 주제를 복원할 수 없습니다.");
      return;
    }

    const history = getRestorableTopicHistory(current, workId, role);
    const target = history[historyIndex];
    if (!target?.title) {
      setError("복원할 이전 주제를 찾을 수 없습니다.");
      return;
    }

    const label = getWorkLabel(workId);

    if (
      !confirm(
        `${label} 주제를「${target.title}」(으)로 복원하시겠습니까?\n\n랜덤 변경 횟수는 차감되지 않습니다.`
      )
    ) {
      return;
    }

    setRestoringWorkId(workId);

    const restored = restoreWorkTopicFromHistory(
      current,
      workId,
      role,
      historyIndex
    );

    if (!restored) {
      setError("주제 복원에 실패했습니다.");
      setRestoringWorkId(null);
      return;
    }

    const nextWorks: Record<WorkId, WorkSettings> = {
      ...draftWorks,
      [workId]: restored,
    };

    await persistWorks(nextWorks);
    setDraftWorks(nextWorks);
    setSuccess(`${label} 주제를「${target.title}」(으)로 복원했습니다.`);
    setRestoringWorkId(null);
  }

  if (!show || !canEdit || !currentUser?.worksConfigured || !settings) {
    return null;
  }

  return (
    <section className="mb-10">
      <Card className="border-dashed">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <PenLine className="size-4 text-primary" />
                작품별 주제 설정
              </CardTitle>
              <CardDescription className="mt-1">
                각 작품마다 주제를 따로 랜덤 변경할 수 있습니다. 마음에 들지
                않으면「이전 주제 복원」으로 횟수 차감 없이 되돌릴 수 있습니다.
              </CardDescription>
            </div>
            {day1Started ? (
              <Badge variant="secondary" className="gap-1">
                <Lock className="size-3" />
                Day 1 집필 후 주제 잠금
              </Badge>
            ) : null}
          </div>
        </CardHeader>

        <CardContent className="space-y-4 border-t pt-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          {success && (
            <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
              <AlertDescription>{success}</AlertDescription>
            </Alert>
          )}

          {day1Started && (
            <Alert className="border-amber-200 bg-amber-50 text-amber-950">
              <Lock />
              <AlertTitle>주제 변경 불가</AlertTitle>
              <AlertDescription>
                Day 1 집필을 시작하여 글 흐름상 주제를 바꿀 수 없습니다.
              </AlertDescription>
            </Alert>
          )}

          {!day1Started && draftWorks && (
            <Alert className="border-orange-200/70 bg-orange-50/60">
              <BookMarked />
              <AlertDescription>
                Day 1 집필 시작 전까지 작품마다 주제를 최대 {MAX_TOPIC_CHANGES}
                번 랜덤 변경할 수 있습니다. 변경 전 주제는 복원 목록에
                저장되며, 복원은 횟수에 포함되지 않습니다.
              </AlertDescription>
            </Alert>
          )}

          {draftWorks && (
            <WorkSetupForm
              works={draftWorks}
              onChange={() => {}}
              topicsReadOnly
              actionsDisabled={saving}
              onRandomTopic={handleRandomTopic}
              randomizingWorkId={randomizingWorkId}
              canRandomTopic={(workId) =>
                canChangeWorkTopicForWork(draftWorks[workId])
              }
              remainingChanges={(workId) =>
                getRemainingTopicChangesForWork(draftWorks[workId])
              }
              onRestoreTopic={handleRestoreTopic}
              getTopicHistory={(workId) =>
                getRestorableTopicHistory(draftWorks[workId], workId, role)
              }
              canRestoreTopic={(workId) =>
                canRestoreWorkTopic(draftWorks[workId])
              }
              restoringWorkId={restoringWorkId}
            />
          )}
        </CardContent>
      </Card>
    </section>
  );
}
