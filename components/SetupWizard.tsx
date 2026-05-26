"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createDefaultAppSettings } from "@/lib/app-settings-defaults";
import { saveAppSettings } from "@/lib/app-settings-client";
import { ADMIN_EMAIL } from "@/lib/constants";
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
import { Input } from "@/components/ui/input";

export function SetupWizard() {
  const router = useRouter();
  const [adminName, setAdminName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleStart() {
    const name = adminName.trim();
    if (!name) {
      setError("관리자 이름을 입력해 주세요.");
      return;
    }

    setSaving(true);
    setError("");
    try {
      const payload = createDefaultAppSettings(name, ADMIN_EMAIL);
      payload.setupComplete = true;
      await saveAppSettings(payload);
      router.replace("/login");
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-4xl" aria-hidden>
          📖✏️
        </p>
        <h1 className="mt-3 text-2xl font-bold">작가 되기 습관 만들기</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          관리자 계정을 설정합니다
        </p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader>
          <CardTitle>관리자 설정</CardTitle>
          <CardDescription>
            관리자 이름만 설정합니다. 이메일은 사전에 등록된 계정으로 로그인합니다.
            소유자(최대 5명)는 로그인 화면에서 각자 이름과 이메일을 직접 등록합니다.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label htmlFor="admin-name" className="mb-1.5 block text-sm font-medium">
              관리자 이름
            </label>
            <Input
              id="admin-name"
              autoComplete="name"
              value={adminName}
              onChange={(e) => setAdminName(e.target.value)}
              placeholder="예: 김선생"
              onKeyDown={(e) => e.key === "Enter" && handleStart()}
            />
          </div>
        </CardContent>
        <CardFooter>
          <Button className="w-full" size="lg" onClick={handleStart} disabled={saving}>
            {saving ? "설정 중…" : "설정 완료"}
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
