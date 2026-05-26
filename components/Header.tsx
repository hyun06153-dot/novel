"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { BookOpen, CalendarDays, LayoutDashboard, LogOut, Settings, Undo2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function Header() {
  const { isAdmin, settings, currentUser, logout, loggedIn, isImpersonating, exitImpersonation } = useApp();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push("/login");
  }

  function handleExitImpersonation() {
    exitImpersonation();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-orange-100/80 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80 dark:border-orange-900/30">
      {isImpersonating && currentUser && (
        <Alert className="rounded-none border-x-0 border-t-0 border-amber-200 bg-amber-50 py-2 text-amber-950 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-100">
          <AlertDescription className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 sm:px-6">
            <span className="text-sm">
              <strong>{currentUser.name}</strong> 소유자 화면 미리보기 중
            </span>
            <Button type="button" variant="outline" size="sm" onClick={handleExitImpersonation}>
              <Undo2 data-icon="inline-start" />
              관리자로 돌아가기
            </Button>
          </AlertDescription>
        </Alert>
      )}
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-3 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href={isAdmin ? "/" : "/works"}
            className="group flex min-w-0 items-center gap-3"
          >
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-[1.35rem] shadow-sm ring-1 ring-primary/20"
              aria-hidden
            >
              📖✏️
            </span>
            <div className="min-w-0">
              <p className="truncate text-base font-semibold tracking-tight transition-colors group-hover:text-primary">
                작가 되기 습관 만들기
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {currentUser
                  ? `${currentUser.name} · ${isImpersonating ? "소유자 미리보기" : isAdmin ? "관리자" : "소유자"}`
                  : "웹 집필 · 100일 × 3작품"}
              </p>
            </div>
          </Link>

          <nav className="flex shrink-0 items-center gap-1">
            {isAdmin && !isImpersonating && (
              <Button variant="ghost" size="sm" render={<Link href="/" />}>
                <LayoutDashboard data-icon="inline-start" />
                <span className="hidden sm:inline">대시보드</span>
              </Button>
            )}
            {!isAdmin && loggedIn && (
              <Button variant="ghost" size="sm" render={<Link href="/works" />}>
                <LayoutDashboard data-icon="inline-start" />
                <span className="hidden sm:inline">내 작품</span>
              </Button>
            )}
            <Button variant="ghost" size="sm" render={<Link href="/calendar" />}>
              <CalendarDays data-icon="inline-start" />
              <span className="hidden sm:inline">캘린더</span>
            </Button>
            {isAdmin && settings?.setupComplete && !isImpersonating && (
              <Button variant="ghost" size="sm" render={<Link href="/settings" />}>
                <Settings data-icon="inline-start" />
                <span className="hidden sm:inline">설정</span>
              </Button>
            )}
            {loggedIn && (
              <Button variant="ghost" size="sm" render={<Link href="/onboarding" />}>
                <span className="hidden sm:inline">저장 설정</span>
              </Button>
            )}
            {loggedIn && (
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut data-icon="inline-start" />
                <span className="hidden sm:inline">로그아웃</span>
              </Button>
            )}
            <Separator orientation="vertical" className="mx-1 hidden h-5 sm:block" />
            <Badge variant="secondary" className="hidden sm:inline-flex">
              <BookOpen />
              웹 집필
            </Badge>
          </nav>
        </div>
      </div>
    </header>
  );
}
