"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { WorkSetupForm } from "@/components/WorkSetupForm";
import { saveAppSettings } from "@/lib/app-settings-client";
import type { AppSettings, WorkSettings } from "@/lib/app-settings-types";
import type { WorkId } from "@/lib/types";
import { isValidEmail } from "@/lib/constants";
import { pickRandomWorkTopicForTrack } from "@/lib/work-presets";
import { getWorkLabel } from "@/lib/work-labels";
import {
  getPostLoginPath,
  needsInitialSetup,
  needsWorksSetup,
  resolveEditableWorks,
  validateWorkSettings,
} from "@/lib/works-setup";
import { BookMarked } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function WorksSetupPage() {
  const router = useRouter();
  const { settings, currentUser, refreshSettings, isAdmin, loading, loggedIn } =
    useApp();
  const [draftWorks, setDraftWorks] = useState<Record<
    WorkId,
    WorkSettings
  > | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [randomizingWorkId, setRandomizingWorkId] = useState<WorkId | null>(
    null
  );

  useEffect(() => {
    if (!loading && !loggedIn) {
      router.replace("/login");
      return;
    }
    if (currentUser && !needsInitialSetup(currentUser)) {
      router.replace(getPostLoginPath(currentUser));
      return;
    }
    if (currentUser && !currentUser.storageConfigured) {
      router.replace("/onboarding");
      return;
    }
    if (settings && currentUser && !draftWorks) {
      setDraftWorks(resolveEditableWorks(settings, currentUser));
    }
  }, [
    loading,
    loggedIn,
    currentUser,
    settings,
    router,
    draftWorks,
  ]);

  function updateWork(workId: WorkId, patch: Partial<WorkSettings>) {
    setDraftWorks((prev) =>
      prev
        ? {
            ...prev,
            [workId]: { ...prev[workId], enabled: true, ...patch },
          }
        : prev
    );
  }

  function handleRandomTopic(workId: WorkId) {
    if (!draftWorks || !currentUser) return;
    setRandomizingWorkId(workId);
    setError("");
    const randomWork = pickRandomWorkTopicForTrack(
      workId,
      draftWorks[workId],
      currentUser.role === "admin" ? "admin" : "owner"
    );
    if (!randomWork) {
      setError(`${getWorkLabel(workId)}: 다른 주제를 찾을 수 없습니다.`);
    } else {
      setDraftWorks((prev) =>
        prev ? { ...prev, [workId]: randomWork } : prev
      );
    }
    setRandomizingWorkId(null);
  }

  async function handleConfirm() {
    if (!settings || !currentUser || !draftWorks) return;

    const validationError = validateWorkSettings(draftWorks);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (
      !confirm(
        "3작품 주제를 확정하고 시작하시겠습니까?\n\n확정 후 Day 1 집필 시작 전까지 각 작품마다 주제를 최대 3번 더 랜덤 변경할 수 있습니다."
      )
    ) {
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updatedUsers = settings.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              worksConfigured: true,
            }
          : u
      );

      const payload: AppSettings = {
        ...settings,
        users: updatedUsers,
        setupComplete: true,
        updatedAt: new Date().toISOString(),
      };

      if (isAdmin) {
        payload.adminName = currentUser.name;
        if (isValidEmail(currentUser.email)) {
          payload.adminEmail = currentUser.email.toLowerCase();
        }
        payload.works = draftWorks;
      } else {
        payload.userWorks = {
          ...settings.userWorks,
          [currentUser.id]: draftWorks,
        };
      }

      await saveAppSettings(payload);
      await refreshSettings();

      const updatedUser = updatedUsers.find((u) => u.id === currentUser.id)!;
      router.replace(getPostLoginPath(updatedUser));
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setSaving(false);
    }
  }

  if (loading || !currentUser || !draftWorks) return null;

  if (!needsInitialSetup(currentUser)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <Card>
          <CardHeader>
            <CardTitle>초기 설정 완료</CardTitle>
          </CardHeader>
          <CardFooter>
            <Button
              className="w-full"
              onClick={() => router.replace(getPostLoginPath(currentUser))}
            >
              돌아가기
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-4xl" aria-hidden>
          📚
        </p>
        {needsWorksSetup(currentUser) && (
          <Badge variant="secondary" className="mt-3">
            처음 설정 2 / 2
          </Badge>
        )}
        <h1 className="mt-3 text-2xl font-bold">3작품 주제 배정</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {currentUser.name}님, 작품 1·2·3 주제를 확인해 주세요
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Alert className="mb-6 border-orange-200/70 bg-orange-50/60">
        <BookMarked />
        <AlertTitle>주제 안내</AlertTitle>
        <AlertDescription>
          작품 1·2·3에 각각 주제(제목·시놉시스·설정 힌트)가 배정됩니다. 마음에
          들지 않는 작품만「주제 랜덤」으로 바꿀 수 있습니다. 시놉시스·등장인물·
          세계관 문구는 집필 참고용이며, 꼭 그대로 쓰지 않아도 됩니다.
        </AlertDescription>
      </Alert>

      <WorkSetupForm
        works={draftWorks}
        onChange={updateWork}
        topicsReadOnly
        onRandomTopic={handleRandomTopic}
        randomizingWorkId={randomizingWorkId}
      />

      <Card className="mt-8">
        <CardFooter className="flex-col gap-2 pt-6">
          <Button
            className="w-full"
            size="lg"
            onClick={handleConfirm}
            disabled={saving}
          >
            {saving ? "저장 중…" : "설정 완료하고 시작하기"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            다른 참여자와 서로 다른 주제가 제공됩니다.
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
