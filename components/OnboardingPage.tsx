"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { StorageSetupFields } from "@/components/StorageSetupFields";
import { saveAppSettings } from "@/lib/app-settings-client";
import {
  extractNotionPageId,
  isValidEmail,
  notionPageUrl,
} from "@/lib/constants";
import type { AppSettings, StorageMode } from "@/lib/app-settings-types";
import {
  getPostLoginPath,
  needsInitialSetup,
  needsStorageSetup,
} from "@/lib/works-setup";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardFooter,
} from "@/components/ui/card";

export function OnboardingPage() {
  const router = useRouter();
  const { settings, currentUser, refreshSettings, isAdmin, loading, loggedIn } =
    useApp();
  const [notionUri, setNotionUri] = useState("");
  const [storageNotes, setStorageNotes] = useState("");
  const [storageMode, setStorageMode] = useState<StorageMode>("browser-and-notion");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const isFirstTimeSetup = currentUser ? needsStorageSetup(currentUser) : false;

  useEffect(() => {
    if (!loading && !loggedIn) {
      router.replace("/login");
      return;
    }
    if (currentUser && !needsInitialSetup(currentUser)) {
      router.replace(getPostLoginPath(currentUser));
      return;
    }
    if (currentUser?.notionPageId) {
      setNotionUri(notionPageUrl(currentUser.notionPageId));
    }
    if (settings?.storageNotes) {
      setStorageNotes(settings.storageNotes);
    }
    if (settings?.storageMode) {
      setStorageMode(settings.storageMode);
    }
  }, [loading, loggedIn, currentUser, router, settings]);

  async function handleComplete() {
    if (!settings || !currentUser) return;

    const pageId = extractNotionPageId(notionUri);
    if (
      (storageMode === "notion" || storageMode === "browser-and-notion") &&
      !pageId
    ) {
      setError(
        "Notion 페이지 URL 또는 ID를 입력해 주세요. (예: https://www.notion.so/abc123...)"
      );
      return;
    }

    setSaving(true);
    setError("");

    try {
      const updatedUsers = settings.users.map((u) =>
        u.id === currentUser.id
          ? {
              ...u,
              notionPageId: pageId ?? u.notionPageId,
              storageConfigured: true,
            }
          : u
      );

      const payload: AppSettings = {
        ...settings,
        storageMode,
        storageNotes: storageNotes.trim(),
        users: updatedUsers,
        updatedAt: new Date().toISOString(),
      };

      if (isAdmin) {
        payload.adminName = currentUser.name;
        if (isValidEmail(currentUser.email)) {
          payload.adminEmail = currentUser.email.toLowerCase();
        }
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

  if (loading || !currentUser) return null;

  return (
    <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-4xl" aria-hidden>
          💾
        </p>
        {isFirstTimeSetup ? (
          <>
            <Badge variant="secondary" className="mt-3">
              처음 설정 1 / 2
            </Badge>
            <h1 className="mt-3 text-2xl font-bold">저장 안내</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {currentUser.name}님, 먼저 집필 원고 저장 방법을 선택해 주세요.
              <br />
              다음 단계에서 3작품 주제를 배정합니다.
            </p>
          </>
        ) : (
          <>
            <h1 className="mt-3 text-2xl font-bold">저장 설정</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {currentUser.name}님, 집필 원고 저장 방법을 변경할 수 있습니다
            </p>
          </>
        )}
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <StorageSetupFields
        storageMode={storageMode}
        onStorageModeChange={setStorageMode}
        notionUri={notionUri}
        onNotionUriChange={setNotionUri}
        storageNotes={storageNotes}
        onStorageNotesChange={setStorageNotes}
        roleLabel={isAdmin ? "관리자" : "소유자"}
      />

      <Card className="mt-6">
        <CardFooter className="flex-col gap-2">
          <Button className="w-full" size="lg" onClick={handleComplete} disabled={saving}>
            {saving
              ? "저장 중…"
              : isFirstTimeSetup
                ? "다음 — 3작품 주제 배정"
                : "저장"}
          </Button>
          {isFirstTimeSetup && (
            <p className="text-center text-xs text-muted-foreground">
              저장 방식을 선택한 뒤 다음 단계로 이동합니다.
            </p>
          )}
        </CardFooter>
      </Card>
    </div>
  );
}
