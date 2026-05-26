"use client";

import { useApp } from "@/components/AppProvider";
import { SetupGuard } from "@/components/SetupGuard";
import { getPhaseForDay } from "@/lib/prompts";
import { loadEntry } from "@/lib/storage";
import type { WorkId } from "@/lib/types";
import { getWorkLabel } from "@/lib/work-labels";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, ChevronLeft, Circle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

function CalendarContent() {
  const { works } = useApp();
  const searchParams = useSearchParams();
  const initialWork =
    (searchParams.get("work") as WorkId) || (works[0]?.id as WorkId) || "romance-fantasy";
  const [workId, setWorkId] = useState<WorkId>(initialWork);
  const [statusMap, setStatusMap] = useState<Record<number, "done" | "empty">>({});
  const [mounted, setMounted] = useState(false);

  const work = works.find((w) => w.id === workId);

  useEffect(() => {
    if (!work) return;
    setMounted(true);
    const map: Record<number, "done" | "empty"> = {};
    for (let d = 1; d <= work.totalDays; d++) {
      const entry = loadEntry(workId, d);
      map[d] = entry?.mainContent.trim() ? "done" : "empty";
    }
    setStatusMap(map);
  }, [workId, work]);

  if (!work || !mounted) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-full max-w-md" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const doneCount = Object.values(statusMap).filter((s) => s === "done").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <Button variant="ghost" size="sm" className="mb-4 -ml-2" render={<Link href="/" />}>
        <ChevronLeft data-icon="inline-start" />
        대시보드
      </Button>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">100일 캘린더</h1>
          <p className="mt-1 text-muted-foreground">월~금 집필 · 각 Day 클릭으로 이동</p>
        </div>
        <Badge variant="secondary">{doneCount} / {work.totalDays}일 완료</Badge>
      </div>

      <Tabs value={workId} onValueChange={(v) => setWorkId(v as WorkId)}>
        <TabsList>
          {works.map((w) => (
            <TabsTrigger key={w.id} value={w.id}>
              {getWorkLabel(w.id as WorkId)}
            </TabsTrigger>
          ))}
        </TabsList>

        {works.map((w) => (
          <TabsContent key={w.id} value={w.id} className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>{w.title}</CardTitle>
                <CardDescription>
                  {getWorkLabel(w.id as WorkId)} · 100일 집필 캘린더
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
                  {Array.from({ length: w.totalDays }, (_, i) => i + 1).map((day) => {
                    const status = statusMap[day] ?? "empty";
                    const phase = getPhaseForDay(workId, day);

                    return (
                      <Button
                        key={day}
                        variant={status === "done" ? "secondary" : "outline"}
                        size="sm"
                        className={`h-12 ${
                          status === "done"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                            : "hover:border-primary/30 hover:bg-accent"
                        }`}
                        render={<Link href={`/write/${workId}/${day}`} title={`Day ${day} · ${phase}`} />}
                      >
                        {day}
                      </Button>
                    );
                  })}
                </div>

                <div className="mt-6 flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="size-4 text-emerald-600" />
                    작성 완료
                  </span>
                  <span className="flex items-center gap-2">
                    <Circle className="size-4" />
                    미작성
                  </span>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

export function CalendarPage() {
  return (
    <SetupGuard>
      <Suspense
        fallback={
          <div className="mx-auto max-w-6xl space-y-4 px-4 py-8 sm:px-6">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-64 w-full" />
          </div>
        }
      >
        <CalendarContent />
      </Suspense>
    </SetupGuard>
  );
}
