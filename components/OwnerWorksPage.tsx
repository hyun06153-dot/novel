"use client";

import { useApp } from "@/components/AppProvider";
import { StorageInfoBanner } from "@/components/StorageInfoBanner";
import { WorksTopicChangeSection } from "@/components/WorksTopicChangeSection";
import {
  getActiveWorkId,
  getCompletedDays,
  getNextIncompleteDay,
  setActiveWorkId,
} from "@/lib/storage";
import { isWeekday, getWeekdayLabel } from "@/lib/utils";
import { NotionSyncButton } from "@/components/NotionSyncButton";
import type { WorkId } from "@/lib/types";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookMarked,
  CalendarDays,
  PenLine,
  Sparkles,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress, ProgressValue } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { getWorkLabel } from "@/lib/work-labels";

export function OwnerWorksPage() {
  const { works, currentUser, loading: appLoading } = useApp();
  const defaultWorkId = works[0]?.id ?? "romance-fantasy";
  const [activeWorkId, setActiveWorkIdState] = useState<string>(defaultWorkId);
  const [completed, setCompleted] = useState<number[]>([]);
  const [mounted, setMounted] = useState(false);

  const activeWork = works.find((w) => w.id === activeWorkId);

  useEffect(() => {
    setMounted(true);
    const id = getActiveWorkId(defaultWorkId);
    const validId = works.some((w) => w.id === id) ? id : defaultWorkId;
    setActiveWorkIdState(validId);
    setActiveWorkId(validId);
    const work = works.find((w) => w.id === validId);
    if (work) setCompleted(getCompletedDays(validId, work.totalDays));
  }, [works, defaultWorkId, currentUser?.id]);

  useEffect(() => {
    if (!mounted || !activeWork) return;
    setCompleted(getCompletedDays(activeWorkId, activeWork.totalDays));
  }, [currentUser?.id, activeWorkId, mounted, activeWork?.id, activeWork?.totalDays]);

  const nextDay = activeWork
    ? getNextIncompleteDay(activeWorkId, activeWork.totalDays)
    : 1;
  const progress = activeWork
    ? Math.round((completed.length / activeWork.totalDays) * 100)
    : 0;
  const todayWeekday = isWeekday();
  const weekdayLabel = getWeekdayLabel();

  function handleWorkChange(id: string) {
    setActiveWorkId(id);
    setActiveWorkIdState(id);
    const work = works.find((w) => w.id === id);
    if (work) setCompleted(getCompletedDays(id, work.totalDays));
  }

  if (appLoading || !mounted || !activeWork || works.length === 0) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-12 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
          <Skeleton className="h-40" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <section className="mb-8">
        <Badge variant="secondary" className="mb-3 border-orange-200/60 bg-orange-50 text-orange-900 dark:border-orange-800/40 dark:bg-orange-950/40 dark:text-orange-100">
          <Sparkles />
          오늘은 {weekdayLabel}요일
        </Badge>
        <h1 className="flex flex-wrap items-center gap-2 text-3xl font-bold tracking-tight sm:text-4xl">
          <span className="text-4xl sm:text-5xl" aria-hidden>
            📖✏️
          </span>
          나의 3작품 로드맵
        </h1>
        <p className="mt-3 max-w-2xl leading-relaxed text-muted-foreground">
          원하는 작품부터 자유롭게 선택해 집필하세요. 순서에 구애받지 않아도
          됩니다.
        </p>
        {currentUser && (
          <p className="mt-2 text-sm text-muted-foreground">
            집필자: <strong>{currentUser.name}</strong> (소유자)
          </p>
        )}
      </section>

      <StorageInfoBanner />

      {!todayWeekday && (
        <Alert className="mb-8 border-amber-200 bg-amber-50 text-amber-950 dark:border-amber-900/40 dark:bg-amber-950/20 dark:text-amber-100">
          <CalendarDays />
          <AlertTitle>오늘은 주말입니다</AlertTitle>
          <AlertDescription>
            집필은 월~금이 원칙이지만, 미완성 Day가 있다면 보충 작성은 언제든
            가능합니다.
          </AlertDescription>
        </Alert>
      )}

      <section className="mb-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wider text-muted-foreground uppercase">
            작품 선택
          </h2>
          <Badge variant="outline">{works.length}작품</Badge>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {works.map((work) => {
            const done = getCompletedDays(work.id, work.totalDays);
            const workProgress = Math.round(
              (done.length / work.totalDays) * 100
            );
            const isActive = work.id === activeWorkId;

            return (
              <Card
                key={work.id}
                size="sm"
                className={`cursor-pointer transition-all ${
                  isActive
                    ? "border-primary/30 bg-accent/40 ring-2 ring-primary/15"
                    : "hover:border-primary/20 hover:shadow-sm"
                }`}
                onClick={() => handleWorkChange(work.id)}
              >
                <CardHeader>
                  <Badge variant={isActive ? "default" : "secondary"}>
                    {isActive ? "선택됨" : "선택하기"}
                  </Badge>
                  <CardTitle>{work.title}</CardTitle>
                  <CardDescription>
                    {getWorkLabel(work.id as WorkId)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="line-clamp-2 text-sm text-muted-foreground">
                    {work.description}
                  </p>
                  <Progress value={workProgress}>
                    <div className="flex w-full items-center justify-between text-xs text-muted-foreground">
                      <span>
                        {done.length} / {work.totalDays}일
                      </span>
                      <ProgressValue />
                    </div>
                  </Progress>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <WorksTopicChangeSection show={!!currentUser?.worksConfigured} />

      <Card className="mb-10">
        <CardHeader>
          <Badge variant="secondary" className="w-fit">
            <BookMarked />
            현재 작품
          </Badge>
          <CardTitle className="text-2xl">{activeWork.title}</CardTitle>
          <CardDescription>{activeWork.synopsis}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 sm:max-w-md">
            <div className="rounded-xl border bg-muted/40 p-4 text-center">
              <p className="text-3xl font-bold text-primary">{progress}%</p>
              <p className="mt-1 text-xs text-muted-foreground">진행률</p>
            </div>
            <div className="rounded-xl border bg-muted/40 p-4 text-center">
              <p className="text-3xl font-bold">{completed.length}</p>
              <p className="mt-1 text-xs text-muted-foreground">완료 일수</p>
            </div>
            <div className="rounded-xl border bg-muted/40 p-4 text-center">
              <p className="text-3xl font-bold">Day {nextDay}</p>
              <p className="mt-1 text-xs text-muted-foreground">다음 집필</p>
            </div>
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-end">
          <Button size="lg" render={<Link href={`/write/${activeWorkId}/${nextDay}`} />}>
            <PenLine data-icon="inline-start" />
            Day {nextDay} 집필 시작
          </Button>
          {completed.length > 0 && (
            <Button
              variant="outline"
              size="lg"
              render={
                <Link
                  href={`/review/${activeWorkId}/${completed[completed.length - 1]}`}
                />
              }
            >
              최근 원고 교정 보기
            </Button>
          )}
        </CardFooter>
      </Card>

      <section className="mb-10">
        <NotionSyncButton workId={activeWorkId as WorkId} />
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">최근 작성</h2>
          <Button variant="link" size="sm" render={<Link href={`/calendar?work=${activeWorkId}`} />}>
            100일 전체 보기
            <ArrowRight data-icon="inline-end" />
          </Button>
        </div>
        {completed.length === 0 ? (
          <Card className="border-dashed shadow-none">
            <CardContent className="py-10 text-center text-muted-foreground">
              아직 작성한 Day가 없습니다. 위에서 작품을 선택하고 시작해 보세요.
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {completed
              .slice(-8)
              .reverse()
              .map((day) => (
                <Card key={day} size="sm" className="transition-colors hover:border-primary/20">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Day {day}</CardTitle>
                  </CardHeader>
                  <CardFooter className="gap-2 border-0 bg-transparent p-4 pt-0">
                    <Button
                      variant="ghost"
                      size="xs"
                      render={<Link href={`/write/${activeWorkId}/${day}`} />}
                    >
                      원고
                    </Button>
                    <Separator orientation="vertical" className="h-4" />
                    <Button
                      variant="ghost"
                      size="xs"
                      className="text-primary"
                      render={<Link href={`/review/${activeWorkId}/${day}`} />}
                    >
                      교정
                    </Button>
                  </CardFooter>
                </Card>
              ))}
          </div>
        )}
      </section>
    </div>
  );
}
