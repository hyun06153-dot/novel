"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import {
  saveAppSettings,
  getStorageModeLabel,
  clearSetupCompleteLocal,
} from "@/lib/app-settings-client";
import { createDefaultAppSettings, createOwnerWorkSettings } from "@/lib/app-settings-defaults";
import { ADMIN_EMAIL, isValidEmail } from "@/lib/constants";
import type { AppSettings, StorageMode } from "@/lib/app-settings-types";
import { MAX_OWNERS, OWNER_DELETION_RECOVERY_DAYS } from "@/lib/app-settings-types";
import {
  getActiveOwners,
  getPendingDeletionOwners,
  softDeleteUser,
  restoreUser,
  getRecoveryDaysRemaining,
  canRecoverUser,
} from "@/lib/user-management";
import { ChevronLeft, Save } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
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

export function SettingsPage() {
  const router = useRouter();
  const { settings, refreshSettings, isAdmin, loading } = useApp();
  const [draft, setDraft] = useState<AppSettings | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [ownerName, setOwnerName] = useState("");
  const [ownerEmail, setOwnerEmail] = useState("");

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.replace("/works");
    }
  }, [loading, isAdmin, router]);

  useEffect(() => {
    if (settings) {
      setDraft({ ...settings, userWorks: settings.userWorks ?? {} });
    }
  }, [settings]);

  if (loading || !draft || !isAdmin) {
    return null;
  }

  const owners = getActiveOwners(draft.users);
  const pendingOwners = getPendingDeletionOwners(draft.users);

  function validateEmails(users: AppSettings["users"]): string | null {
    const emails = users.map((u) => u.email.toLowerCase().trim());
    const seen = new Set<string>();
    for (const email of emails) {
      if (!email) return "모든 사용자에게 이메일이 필요합니다.";
      if (!isValidEmail(email)) return `올바르지 않은 이메일: ${email}`;
      if (seen.has(email)) return "중복된 이메일이 있습니다.";
      seen.add(email);
    }
    return null;
  }

  async function handleSave() {
    if (!draft) return;
    const emailError = validateEmails(draft.users);
    if (emailError) {
      setError(emailError);
      return;
    }
    setSaving(true);
    setError("");
    setMessage("");
    try {
      await saveAppSettings({ ...draft, setupComplete: true });
      await refreshSettings();
      setMessage("설정을 저장했습니다.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setSaving(false);
    }
  }

  function addOwner() {
    if (!draft) return;
    const name = ownerName.trim();
    const email = ownerEmail.trim().toLowerCase();
    if (!name || !email) {
      setError("소유자 이름과 이메일을 모두 입력해 주세요.");
      return;
    }
    if (!isValidEmail(email)) {
      setError("올바른 이메일 형식으로 입력해 주세요.");
      return;
    }
    if (draft.users.some((u) => u.email.toLowerCase() === email)) {
      setError("이미 등록된 이메일입니다.");
      return;
    }
    if (email === ADMIN_EMAIL.toLowerCase()) {
      setError("관리자 이메일은 소유자로 등록할 수 없습니다.");
      return;
    }
    if (owners.length >= MAX_OWNERS) {
      setError(`소유자는 최대 ${MAX_OWNERS}명까지 등록할 수 있습니다.`);
      return;
    }

    const newId = `owner-${Date.now().toString(36)}`;
    const ownerIndex = owners.length;
    setDraft({
      ...draft,
      users: [
        ...draft.users,
        {
          id: newId,
          name,
          email,
          role: "owner",
          storageConfigured: false,
          worksConfigured: false,
        },
      ],
      userWorks: {
        ...draft.userWorks,
        [newId]: createOwnerWorkSettings(ownerIndex),
      },
    });
    setOwnerName("");
    setOwnerEmail("");
    setError("");
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <Button variant="ghost" size="sm" className="mb-4" render={<Link href="/" />}>
        <ChevronLeft data-icon="inline-start" />
        대시보드
      </Button>
      <h1 className="text-2xl font-bold">관리자 설정</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        소유자는 로그인 화면에서 직접 등록 · 관리자는 여기서 등록/수정도 가능 (최대 {MAX_OWNERS}명)
      </p>

      {message && (
        <Alert className="mt-4 border-emerald-200 bg-emerald-50 text-emerald-900">
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}
      {error && (
        <Alert variant="destructive" className="mt-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Alert className="mt-6 border-orange-200/70 bg-orange-50/60">
        <AlertDescription>
          3작품 주제는 관리자·소유자 각자 첫 로그인 시 본인이 직접 설정하며,
          확정 후에는 변경할 수 없습니다. 참여자마다 서로 다른 추천 주제가
          제공됩니다.
        </AlertDescription>
      </Alert>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>관리자</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <label className="mb-1 block text-sm font-medium">이름</label>
            <Input
              value={draft.adminName}
              onChange={(e) => {
                const name = e.target.value;
                setDraft({
                  ...draft,
                  adminName: name,
                  users: draft.users.map((u) =>
                    u.id === "admin" ? { ...u, name } : u
                  ),
                });
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>소유자 등록</CardTitle>
          <CardDescription>
            {owners.length}/{MAX_OWNERS}명 · 소유자가 로그인 화면에서 직접 등록 가능 · 관리자도 여기서 추가 가능
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {owners.map((u) => (
            <div key={u.id} className="rounded-lg border p-3 space-y-2">
              <div className="flex gap-2">
                <Input
                  value={u.name}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      users: draft.users.map((x) =>
                        x.id === u.id ? { ...x, name: e.target.value } : x
                      ),
                    })
                  }
                  placeholder="이름"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (
                      !confirm(
                        `${u.name} 계정을 삭제하시겠습니까? ${OWNER_DELETION_RECOVERY_DAYS}일 이내 대시보드에서 복구할 수 있습니다.`
                      )
                    ) {
                      return;
                    }
                    setDraft({
                      ...draft,
                      users: draft.users.map((x) =>
                        x.id === u.id ? softDeleteUser(x) : x
                      ),
                    });
                  }}
                >
                  삭제
                </Button>
              </div>
              <Input
                type="email"
                value={u.email}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    users: draft.users.map((x) =>
                      x.id === u.id
                        ? { ...x, email: e.target.value.toLowerCase() }
                        : x
                    ),
                  })
                }
                placeholder="이메일"
              />
            </div>
          ))}
          <div className="flex flex-col gap-2 sm:flex-row">
            <Input
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="소유자 이름"
            />
            <Input
              type="email"
              value={ownerEmail}
              onChange={(e) => setOwnerEmail(e.target.value)}
              placeholder="소유자 이메일"
            />
            <Button type="button" variant="outline" onClick={addOwner}>
              추가
            </Button>
          </div>
        </CardContent>
      </Card>

      {pendingOwners.length > 0 && (
        <Card className="mt-6 border-amber-200/80">
          <CardHeader>
            <CardTitle>삭제 예정 소유자</CardTitle>
            <CardDescription>
              대시보드에서 복구하거나 영구 삭제할 수 있습니다
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {pendingOwners.map((u) => (
              <div
                key={u.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200/60 bg-amber-50/40 p-3 dark:border-amber-900/40 dark:bg-amber-950/20"
              >
                <div>
                  <p className="font-medium">{u.name}</p>
                  <p className="text-sm text-muted-foreground">{u.email}</p>
                  {u.deletedAt && (
                    <p className="text-xs text-amber-800 dark:text-amber-200">
                      {canRecoverUser(u)
                        ? `복구 가능 · ${getRecoveryDaysRemaining(u.deletedAt)}일 남음`
                        : "복구 기간 만료"}
                    </p>
                  )}
                </div>
                {canRecoverUser(u) && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setDraft({
                        ...draft,
                        users: draft.users.map((x) =>
                          x.id === u.id ? restoreUser(x) : x
                        ),
                      })
                    }
                  >
                    복구
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="mt-6">
        <CardHeader>
          <CardTitle>저장 장소 안내</CardTitle>
          <CardDescription>현재: {getStorageModeLabel(draft.storageMode)}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {(
            [
              ["browser", "브라우저만"],
              ["notion", "Notion 중심"],
              ["browser-and-notion", "브라우저 + Notion"],
            ] as const
          ).map(([mode, label]) => (
            <label key={mode} className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                checked={draft.storageMode === mode}
                onChange={() =>
                  setDraft({ ...draft, storageMode: mode as StorageMode })
                }
              />
              {label}
            </label>
          ))}
          <Textarea
            value={draft.storageNotes ?? ""}
            onChange={(e) => setDraft({ ...draft, storageNotes: e.target.value })}
            rows={3}
            placeholder="참여자용 추가 안내"
          />
        </CardContent>
      </Card>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button onClick={handleSave} disabled={saving}>
          <Save data-icon="inline-start" />
          {saving ? "저장 중…" : "설정 저장"}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            if (confirm("설정을 처음부터 다시 하시겠습니까?")) {
              clearSetupCompleteLocal();
              saveAppSettings(createDefaultAppSettings()).then(() =>
                router.push("/setup")
              );
            }
          }}
        >
          최초 설정 다시 하기
        </Button>
      </div>
    </div>
  );
}
