"use client";

import { useApp } from "@/components/AppProvider";
import { getStorageModeLabel } from "@/lib/app-settings-client";
import { notionPageUrl } from "@/lib/constants";
import { HardDrive, ExternalLink } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export function StorageInfoBanner() {
  const { settings, currentUser } = useApp();
  if (!settings?.setupComplete || !currentUser) return null;

  return (
    <Alert className="mb-8 border-orange-200/70 bg-orange-50/60 dark:border-orange-900/40 dark:bg-orange-950/25">
      <HardDrive />
      <AlertTitle>저장 안내</AlertTitle>
      <AlertDescription className="space-y-1">
        <p>
          <strong>{getStorageModeLabel(settings.storageMode)}</strong> —{" "}
          {currentUser.name}님의 원고가 이 브라우저에 저장됩니다.
        </p>
        {settings.storageNotes ? (
          <p className="text-sm">{settings.storageNotes}</p>
        ) : null}
        {currentUser.notionPageId &&
          (settings.storageMode === "notion" ||
            settings.storageMode === "browser-and-notion") && (
            <Button
              variant="link"
              size="sm"
              className="h-auto p-0 text-sm"
              render={
                <a
                  href={notionPageUrl(currentUser.notionPageId)}
                  target="_blank"
                  rel="noopener noreferrer"
                />
              }
            >
              내 Notion 저장 페이지
              <ExternalLink data-icon="inline-end" className="size-3" />
            </Button>
          )}
      </AlertDescription>
    </Alert>
  );
}
