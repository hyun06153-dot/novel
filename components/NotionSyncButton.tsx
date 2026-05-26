"use client";

import { useApp } from "@/components/AppProvider";
import { getAllEntries, getCompletedDays } from "@/lib/storage";
import { notionPageUrl } from "@/lib/constants";
import type { WorkId } from "@/lib/types";
import { useState } from "react";
import { CloudUpload, ExternalLink, Settings2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type Props = {
  workId: WorkId;
};

export function NotionSyncButton({ workId }: Props) {
  const { works, currentUser } = useApp();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const work = works.find((w) => w.id === workId);
  if (!work) return null;

  const totalDays = work.totalDays;
  const completed = getCompletedDays(workId, totalDays);
  const notionPageId = currentUser?.notionPageId;

  async function handleSync() {
    if (!notionPageId) {
      setError("Notion 페이지가 설정되지 않았습니다. 저장 안내 설정을 완료해 주세요.");
      return;
    }

    setLoading(true);
    setError("");
    setMessage("");

    const entries = getAllEntries(workId, totalDays);

    if (entries.length === 0) {
      setError("업로드할 원고가 없습니다. 먼저 Day를 작성해 주세요.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/notion/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ workId, entries, notionPageId }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "업로드 실패");

      setMessage(
        `${data.synced}개 Day 원고(텍스트+PDF)를 Notion에 업로드했습니다.` +
          (data.errors?.length ? ` (일부 오류: ${data.errors.length}건)` : "")
      );
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Notion 업로드 실패. .env.local에 NOTION_API_KEY를 설정하고, Notion 페이지를 Integration에 연결했는지 확인하세요."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleSetup() {
    if (!notionPageId) {
      setError("Notion 페이지가 설정되지 않았습니다.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/notion/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ setup: true, notionPageId }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "설정 실패");
      setMessage("Notion 페이지에 작가 되기 습관 만들기 안내를 추가했습니다.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Notion 설정 실패");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Notion 원고 백업</CardTitle>
        <CardDescription>
          {notionPageId
            ? `설정된 Notion 페이지에 작성한 원고 ${completed.length}일분을 업로드합니다.`
            : "Notion 페이지 URL을 저장 안내 설정에서 먼저 등록해 주세요."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={handleSync}
            disabled={loading || completed.length === 0 || !notionPageId}
          >
            <CloudUpload data-icon="inline-start" />
            {loading ? "업로드 중…" : "Notion 업로드"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleSetup}
            disabled={loading || !notionPageId}
          >
            <Settings2 data-icon="inline-start" />
            페이지 안내 설정
          </Button>
        </div>
        {message && (
          <Alert className="border-emerald-200 bg-emerald-50 text-emerald-900">
            <AlertDescription>{message}</AlertDescription>
          </Alert>
        )}
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </CardContent>
      {notionPageId && (
        <CardFooter>
          <Button
            variant="link"
            size="sm"
            render={
              <a
                href={notionPageUrl(notionPageId)}
                target="_blank"
                rel="noopener noreferrer"
              />
            }
          >
            내 Notion 저장 페이지
            <ExternalLink data-icon="inline-end" />
          </Button>
        </CardFooter>
      )}
    </Card>
  );
}
