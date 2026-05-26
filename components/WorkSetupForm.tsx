"use client";

import { WORKS } from "@/data/works";
import type { WorkSettings, WorkTopicSnapshot } from "@/lib/app-settings-types";
import type { WorkId } from "@/lib/types";
import { getWorkLabel } from "@/lib/work-labels";
import { WRITING_HINT_PREFIX } from "@/lib/writing-hints";
import { Dices, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  works: Record<WorkId, WorkSettings>;
  onChange: (workId: WorkId, patch: Partial<WorkSettings>) => void;
  readOnly?: boolean;
  /** 제목·시놉시스 등 주제 필드만 읽기 전용 */
  topicsReadOnly?: boolean;
  /** 저장 중 등으로 액션 버튼만 비활성화 */
  actionsDisabled?: boolean;
  /** 작품별 주제 랜덤 변경 */
  onRandomTopic?: (workId: WorkId) => void;
  randomizingWorkId?: WorkId | null;
  canRandomTopic?: (workId: WorkId) => boolean;
  remainingChanges?: (workId: WorkId) => number;
  /** 이전 주제 복원 */
  onRestoreTopic?: (workId: WorkId, historyIndex: number) => void;
  getTopicHistory?: (workId: WorkId) => WorkTopicSnapshot[];
  canRestoreTopic?: (workId: WorkId) => boolean;
  restoringWorkId?: WorkId | null;
};

export function WorkSetupForm({
  works,
  onChange,
  readOnly = false,
  topicsReadOnly = false,
  actionsDisabled = false,
  onRandomTopic,
  randomizingWorkId = null,
  canRandomTopic,
  remainingChanges,
  onRestoreTopic,
  getTopicHistory,
  canRestoreTopic,
  restoringWorkId = null,
}: Props) {
  const fieldsLocked = readOnly || topicsReadOnly;

  return (
    <>
      {WORKS.map((w) => {
        const workId = w.id as WorkId;
        const cfg = works[workId];
        const canRandom = onRandomTopic && (canRandomTopic?.(workId) ?? true);
        const canRestore =
          onRestoreTopic && (canRestoreTopic?.(workId) ?? true);
        const remaining = remainingChanges?.(workId);
        const history = getTopicHistory?.(workId) ?? [];

        return (
          <Card key={workId} className="mt-4">
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <CardTitle className="text-base">
                    {getWorkLabel(workId)}
                  </CardTitle>
                  <p className="mt-1 text-xs text-muted-foreground">
                    아래 주제·설정은 집필 참고 힌트입니다. 그대로 따르지
                    않아도 됩니다.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {onRandomTopic && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={
                        actionsDisabled ||
                        !canRandom ||
                        randomizingWorkId === workId ||
                        restoringWorkId === workId
                      }
                      onClick={() => onRandomTopic(workId)}
                    >
                      <Dices data-icon="inline-start" />
                      {randomizingWorkId === workId
                        ? "배정 중…"
                        : remaining != null
                          ? `주제 랜덤 (${remaining}회)`
                          : "주제 랜덤"}
                    </Button>
                  )}
                </div>
              </div>

              {history.length > 0 && onRestoreTopic && (
                <div className="mt-3 rounded-lg border border-dashed bg-muted/30 p-3">
                  <p className="mb-2 text-xs font-medium text-muted-foreground">
                    이전 주제 복원 (횟수 차감 없음)
                  </p>
                  <div className="flex flex-col gap-2">
                    {history.map((item, index) => (
                      <div
                        key={`${item.title}-${index}`}
                        className="flex flex-wrap items-center justify-between gap-2"
                      >
                        <span className="text-sm font-medium">
                          {item.title || "—"}
                        </span>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          disabled={
                            actionsDisabled ||
                            !canRestore ||
                            restoringWorkId === workId ||
                            randomizingWorkId === workId
                          }
                          onClick={() => onRestoreTopic(workId, index)}
                        >
                          <RotateCcw data-icon="inline-start" />
                          {restoringWorkId === workId
                            ? "복원 중…"
                            : "이 주제로 복원"}
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                value={cfg?.title ?? ""}
                onChange={(e) => onChange(workId, { title: e.target.value })}
                placeholder="작품 제목"
                disabled={fieldsLocked}
                readOnly={topicsReadOnly}
                className={topicsReadOnly ? "bg-muted/40" : undefined}
              />
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                  시놉시스 · 주제 힌트
                </p>
                <Textarea
                  value={cfg?.synopsis ?? ""}
                  onChange={(e) =>
                    onChange(workId, { synopsis: e.target.value })
                  }
                  rows={6}
                  placeholder="줄거리·갈등·감정선 힌트"
                  disabled={fieldsLocked}
                  readOnly={topicsReadOnly}
                  className={topicsReadOnly ? "bg-muted/40 text-sm" : "text-sm"}
                />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                  등장인물 힌트
                </p>
                <Textarea
                  value={cfg?.characters ?? ""}
                  onChange={(e) =>
                    onChange(workId, { characters: e.target.value })
                  }
                  placeholder="인물·관계 참고"
                  rows={5}
                  disabled={fieldsLocked}
                  readOnly={topicsReadOnly}
                  className={topicsReadOnly ? "bg-muted/40 text-sm" : "text-sm"}
                />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                  세계관 · 배경 힌트
                </p>
                <Textarea
                  value={cfg?.world ?? ""}
                  onChange={(e) => onChange(workId, { world: e.target.value })}
                  placeholder="배경·분위기·규칙 참고"
                  rows={4}
                  disabled={fieldsLocked}
                  readOnly={topicsReadOnly}
                  className={topicsReadOnly ? "bg-muted/40 text-sm" : "text-sm"}
                />
              </div>
              <div>
                <p className="mb-1.5 text-xs font-medium text-muted-foreground">
                  집필 안내 (본인만 보는 메모)
                </p>
                <Textarea
                  value={cfg?.writingGuide ?? ""}
                  onChange={(e) =>
                    onChange(workId, { writingGuide: e.target.value })
                  }
                  placeholder={WRITING_HINT_PREFIX}
                  rows={4}
                  disabled={fieldsLocked}
                  readOnly={topicsReadOnly}
                  className={topicsReadOnly ? "bg-muted/40 text-sm" : "text-sm"}
                />
              </div>
            </CardContent>
          </Card>
        );
      })}
    </>
  );
}
