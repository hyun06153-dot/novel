"use client";

import { getStorageModeLabel } from "@/lib/app-settings-client";
import {
  extractNotionPageId,
  notionPageUrl,
} from "@/lib/constants";
import type { StorageMode } from "@/lib/app-settings-types";
import { ExternalLink, HardDrive } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  storageMode: StorageMode;
  onStorageModeChange: (mode: StorageMode) => void;
  notionUri: string;
  onNotionUriChange: (uri: string) => void;
  storageNotes: string;
  onStorageNotesChange: (notes: string) => void;
  roleLabel?: string;
};

export function StorageSetupFields({
  storageMode,
  onStorageModeChange,
  notionUri,
  onNotionUriChange,
  storageNotes,
  onStorageNotesChange,
  roleLabel = "참여자",
}: Props) {
  return (
    <>
      <Alert className="border-orange-200/70 bg-orange-50/60">
        <HardDrive />
        <AlertTitle>원고는 어디에 저장되나요?</AlertTitle>
        <AlertDescription className="space-y-2">
          <p>
            집필 중 원고는 <strong>이 브라우저</strong>에 자동 저장됩니다.
          </p>
          <p>
            Notion을 설정하면 완성된 원고를 Notion 페이지에 백업할 수
            있습니다.
          </p>
        </AlertDescription>
      </Alert>

      <Card>
        <CardHeader>
          <CardTitle>저장 방식</CardTitle>
          <CardDescription>
            {roleLabel} 저장 설정 — 현재: {getStorageModeLabel(storageMode)}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {(
            [
              ["browser", "브라우저만 (로컬 저장)"],
              ["notion", "Notion 중심"],
              ["browser-and-notion", "브라우저 + Notion 함께"],
            ] as const
          ).map(([mode, label]) => (
            <label key={mode} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                checked={storageMode === mode}
                onChange={() => onStorageModeChange(mode)}
              />
              {label}
            </label>
          ))}

          {(storageMode === "notion" ||
            storageMode === "browser-and-notion") && (
            <div>
              <label
                htmlFor="notion-uri"
                className="mb-1.5 block text-sm font-medium"
              >
                Notion 페이지 URL
              </label>
              <Input
                id="notion-uri"
                value={notionUri}
                onChange={(e) => onNotionUriChange(e.target.value)}
                placeholder="https://www.notion.so/내-원고-페이지-abc123..."
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                Notion에서 원고를 저장할 페이지 URL을 붙여넣으세요.
              </p>
              {notionUri && extractNotionPageId(notionUri) && (
                <Button
                  variant="link"
                  size="sm"
                  className="mt-1 h-auto p-0"
                  render={
                    <a
                      href={notionPageUrl(extractNotionPageId(notionUri)!)}
                      target="_blank"
                      rel="noopener noreferrer"
                    />
                  }
                >
                  페이지 미리보기
                  <ExternalLink data-icon="inline-end" className="size-3" />
                </Button>
              )}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-sm font-medium">
              추가 안내 (선택)
            </label>
            <Textarea
              value={storageNotes}
              onChange={(e) => onStorageNotesChange(e.target.value)}
              rows={2}
              placeholder="저장 관련 메모"
            />
          </div>
        </CardContent>
      </Card>
    </>
  );
}
