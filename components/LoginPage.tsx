"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { registerOwner } from "@/lib/app-settings-client";
import { isValidEmail } from "@/lib/constants";
import { isActiveUser, canRecoverUser, getActiveOwners } from "@/lib/user-management";
import { getPostLoginPath } from "@/lib/works-setup";
import { MAX_OWNERS } from "@/lib/app-settings-types";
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

type Mode = "login" | "register";

export function LoginPage() {
  const router = useRouter();
  const { settings, setCurrentUser, refreshSettings, loading } = useApp();
  const [mode, setMode] = useState<Mode>("login");
  const [email, setEmail] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const activeOwnerCount = settings ? getActiveOwners(settings.users).length : 0;
  const ownerSlotsFull = activeOwnerCount >= MAX_OWNERS;

  function handleLogin() {
    const normalized = email.trim().toLowerCase();
    if (!normalized) {
      setError("이메일을 입력해 주세요.");
      return;
    }
    if (!isValidEmail(normalized)) {
      setError("올바른 이메일 형식으로 입력해 주세요.");
      return;
    }
    if (!settings) {
      setError("설정을 불러오는 중입니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    const user = settings.users.find(
      (u) => u.email.toLowerCase() === normalized
    );
    if (!user) {
      setError(
        "등록되지 않은 이메일입니다. 소유자라면 아래 '소유자 등록'에서 이름과 이메일을 등록해 주세요."
      );
      return;
    }
    if (!isActiveUser(user)) {
      if (user.deletedAt && canRecoverUser(user)) {
        setError(
          "이 계정은 삭제 예정 상태입니다. 관리자에게 복구를 요청하세요."
        );
      } else {
        setError("삭제된 계정입니다. 관리자에게 문의하세요.");
      }
      return;
    }

    setCurrentUser(user);
    router.replace(getPostLoginPath(user));
  }

  async function handleRegister() {
    const name = ownerName.trim();
    const normalized = email.trim().toLowerCase();
    if (!name) {
      setError("이름을 입력해 주세요.");
      return;
    }
    if (!normalized) {
      setError("이메일을 입력해 주세요.");
      return;
    }
    if (!isValidEmail(normalized)) {
      setError("올바른 이메일 형식으로 입력해 주세요.");
      return;
    }
    if (ownerSlotsFull) {
      setError(`소유자는 최대 ${MAX_OWNERS}명까지 등록할 수 있습니다.`);
      return;
    }

    setBusy(true);
    setError("");
    try {
      const user = await registerOwner(name, normalized);
      await refreshSettings();
      setCurrentUser(user);
      router.replace(getPostLoginPath(user));
    } catch (e) {
      setError(e instanceof Error ? e.message : "등록 실패");
    } finally {
      setBusy(false);
    }
  }

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
  }

  if (loading) return null;

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <p className="text-4xl" aria-hidden>
          📖✏️
        </p>
        <h1 className="mt-3 text-2xl font-bold">작가 되기 습관 만들기</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {mode === "login"
            ? "등록된 이메일로 로그인하세요"
            : "소유자 이름과 이메일을 등록하세요"}
        </p>
      </div>

      <div className="mb-4 flex rounded-lg border p-1">
        <Button
          type="button"
          variant={mode === "login" ? "default" : "ghost"}
          size="sm"
          className="flex-1"
          onClick={() => switchMode("login")}
        >
          로그인
        </Button>
        <Button
          type="button"
          variant={mode === "register" ? "default" : "ghost"}
          size="sm"
          className="flex-1"
          onClick={() => switchMode("register")}
        >
          소유자 등록
        </Button>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {mode === "login" ? (
        <Card>
          <CardHeader>
            <CardTitle>로그인</CardTitle>
            <CardDescription>
              등록된 이메일로 로그인합니다. 관리자·소유자 모두 동일합니다.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <label htmlFor="login-email" className="mb-1.5 block text-sm font-medium">
              이메일
            </label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              onKeyDown={(e) => e.key === "Enter" && handleLogin()}
            />
          </CardContent>
          <CardFooter>
            <Button className="w-full" size="lg" onClick={handleLogin}>
              로그인
            </Button>
          </CardFooter>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>소유자 등록</CardTitle>
            <CardDescription>
              처음 참여하시는 소유자는 이름과 이메일을 등록해 주세요. (
              {activeOwnerCount}/{MAX_OWNERS}명 등록됨)
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label htmlFor="register-name" className="mb-1.5 block text-sm font-medium">
                이름
              </label>
              <Input
                id="register-name"
                autoComplete="name"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="예: 홍길동"
              />
            </div>
            <div>
              <label htmlFor="register-email" className="mb-1.5 block text-sm font-medium">
                이메일
              </label>
              <Input
                id="register-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@email.com"
                onKeyDown={(e) => e.key === "Enter" && !busy && handleRegister()}
              />
              <p className="mt-1.5 text-xs text-muted-foreground">
                등록 후 이 이메일로 로그인합니다.
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button
              className="w-full"
              size="lg"
              onClick={handleRegister}
              disabled={busy || ownerSlotsFull}
            >
              {ownerSlotsFull
                ? "등록 마감 (5명)"
                : busy
                  ? "등록 중…"
                  : "등록하고 시작하기"}
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
