"use client";

import { useApp } from "@/components/AppProvider";
import { getDayPrompt } from "@/lib/prompts";
import { getWorkPromptMeta } from "@/lib/works-config";
import { loadEntry, saveEntry } from "@/lib/storage";
import { getWorkLabel } from "@/lib/work-labels";
import { WRITING_HINT_PREFIX } from "@/lib/writing-hints";
import type { DiaryEntry, WorkId } from "@/lib/types";
import {
  MIN_CHARS,
  MAX_CHARS,
  TARGET_CHARS,
  charCountColor,
  countChars,
} from "@/lib/utils";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Lightbulb,
  MapPin,
  Save,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Progress, ProgressIndicator, ProgressTrack } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

export function WritingPage() {
  const { works, settings, currentUser } = useApp();
  const params = useParams();
  const router = useRouter();
  const workId = params.workId as WorkId;
  const day = Number(params.day);

  const work = works.find((w) => w.id === workId);
  const promptMeta = getWorkPromptMeta(workId, settings, currentUser);
  const prompt = getDayPrompt(workId, day);

  const [logline, setLogline] = useState("");
  const [mainContent, setMainContent] = useState("");
  const [saved, setSaved] = useState(false);
  const [mounted, setMounted] = useState(false);

  const charCount = countChars(mainContent);

  useEffect(() => {
    setMounted(true);
    const existing = loadEntry(workId, day);
    if (existing) {
      setLogline(existing.logline);
      setMainContent(existing.mainContent);
    }
  }, [workId, day]);

  function handleSave() {
    const entry: DiaryEntry = {
      workId,
      day,
      logline,
      mainContent,
      savedAt: new Date().toISOString(),
      charCount,
    };
    saveEntry(entry);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  if (!work || !prompt) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-muted-foreground">작품 또는 Day를 찾을 수 없습니다.</p>
        <Button className="mt-4" variant="link" render={<Link href="/" />}>
          대시보드로
        </Button>
      </div>
    );
  }

  if (!mounted) return null;

  const progressPercent = Math.min(100, (charCount / MAX_CHARS) * 100);
  const progressColor =
    charCount < MIN_CHARS
      ? "bg-amber-400"
      : charCount > MAX_CHARS
        ? "bg-destructive"
        : "bg-emerald-500";

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8 lg:py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <Button variant="ghost" size="sm" className="mb-2 -ml-2" render={<Link href="/" />}>
            <ChevronLeft data-icon="inline-start" />
            대시보드
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold">
              Day {day} · {getWorkLabel(workId)} · {work.title}
            </h1>
            <Badge variant="secondary">{prompt.phaseLabel}</Badge>
          </div>
        </div>
        <Button variant="outline" render={<Link href={`/review/${workId}/${day}`} />}>
          <WandSparkles data-icon="inline-start" />
          교정 페이지
        </Button>
      </div>

      <div className="lg:grid lg:grid-cols-[minmax(300px,360px)_1fr] lg:items-start lg:gap-8">
        <aside className="mb-8 space-y-4 lg:sticky lg:top-24 lg:mb-0 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-1">
          <Alert className="border-sky-200 bg-sky-50 text-sky-950">
            <Lightbulb />
            <AlertTitle>참고 안내</AlertTitle>
            <AlertDescription>{WRITING_HINT_PREFIX}</AlertDescription>
          </Alert>

          <Alert className="border-amber-200 bg-amber-50 text-amber-950">
            <Lightbulb />
            <AlertTitle>오늘의 팁</AlertTitle>
            <AlertDescription>{prompt.writingTip}</AlertDescription>
          </Alert>

          <div className="grid gap-2">
            {prompt.pov && (
              <Card size="sm">
                <CardHeader className="pb-2">
                  <CardDescription>시점</CardDescription>
                  <CardTitle className="text-sm font-normal">{prompt.pov}</CardTitle>
                </CardHeader>
              </Card>
            )}
            {prompt.setting && (
              <Card size="sm">
                <CardHeader className="pb-2">
                  <CardDescription className="flex items-center gap-1">
                    <MapPin className="size-3.5" />
                    장소 · 배경 힌트
                  </CardDescription>
                  <CardTitle className="text-sm leading-relaxed font-normal whitespace-pre-wrap">
                    {prompt.setting}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    위 장소·분위기는 참고용입니다. 다른 배경으로 써도 됩니다.
                  </p>
                </CardHeader>
              </Card>
            )}
            {prompt.mood && (
              <Card size="sm">
                <CardHeader className="pb-2">
                  <CardDescription>분위기</CardDescription>
                  <CardTitle className="text-sm font-normal">{prompt.mood}</CardTitle>
                </CardHeader>
              </Card>
            )}
          </div>

          {prompt.mustInclude && prompt.mustInclude.length > 0 && (
            <Card className="border-primary/15 bg-accent/30">
              <CardHeader>
                <CardDescription className="flex items-center gap-1 text-primary">
                  <Sparkles className="size-3.5" />
                  필수 장면
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2">
                {prompt.mustInclude.map((item, i) => (
                  <div key={i} className="flex gap-2 text-sm">
                    <Badge variant="outline" className="shrink-0">
                      {i + 1}
                    </Badge>
                    <span>{item}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          <Accordion className="rounded-xl border px-4">
            <AccordionItem value="meta">
              <AccordionTrigger>
                <span className="flex items-center gap-2">
                  <BookOpen className="size-4" />
                  작품 설정 · 등장인물
                </span>
              </AccordionTrigger>
              <AccordionContent className="space-y-3 text-muted-foreground">
                <p className="text-xs text-foreground/80">{WRITING_HINT_PREFIX}</p>
                {promptMeta.writingGuide ? (
                  <p className="rounded-lg border border-primary/15 bg-accent/30 p-3 text-sm leading-relaxed whitespace-pre-wrap text-foreground">
                    {promptMeta.writingGuide}
                  </p>
                ) : null}
                {promptMeta.characters ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {promptMeta.characters}
                  </p>
                ) : null}
                {promptMeta.world ? (
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {promptMeta.world}
                  </p>
                ) : null}
              </AccordionContent>
            </AccordionItem>
          </Accordion>

          <Card size="sm">
            <CardHeader>
              <CardDescription>로그라인 주제 (참고 힌트)</CardDescription>
              <CardTitle className="text-sm font-normal">{prompt.loglineTopic}</CardTitle>
            </CardHeader>
          </Card>

          <Card size="sm">
            <CardHeader>
              <CardDescription>메인글 소재 (참고 힌트)</CardDescription>
              <CardTitle className="text-sm leading-relaxed font-normal whitespace-pre-wrap">
                {prompt.mainMaterial}
              </CardTitle>
            </CardHeader>
          </Card>
        </aside>

        <div className="min-w-0">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="text-base">로그라인 작성</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={logline}
                onChange={(e) => setLogline(e.target.value)}
                placeholder="한 문장 또는 두 문장으로 오늘의 핵심 장면을 요약하세요..."
                rows={3}
                className="resize-none"
              />
            </CardContent>
          </Card>

          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <CardTitle className="text-base">
                  메인글 ({TARGET_CHARS}자)
                </CardTitle>
                <Badge variant="outline" className={charCountColor(charCount)}>
                  {charCount.toLocaleString()}자
                  {charCount < MIN_CHARS && ` · ${MIN_CHARS - charCount}자 더`}
                  {charCount > MAX_CHARS && ` · ${charCount - MAX_CHARS}자 초과`}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <Textarea
                value={mainContent}
                onChange={(e) => setMainContent(e.target.value)}
                placeholder="소재를 바탕으로 자유롭게 집필하세요. 원고는 그대로 보존됩니다..."
                className="writer-editor min-h-96 font-serif text-[17px] leading-[1.85]"
              />
              <Progress value={progressPercent} className="gap-0">
                <ProgressTrack className="h-1.5">
                  <ProgressIndicator className={progressColor} />
                </ProgressTrack>
              </Progress>
            </CardContent>
          </Card>

          <div className="flex flex-wrap items-center gap-3 pb-8">
            <Button type="button" size="lg" onClick={handleSave}>
              <Save data-icon="inline-start" />
              {saved ? "저장됨 ✓" : "원고 저장"}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => {
                handleSave();
                router.push(`/review/${workId}/${day}`);
              }}
              disabled={!mainContent.trim()}
            >
              저장 후 교정 받기
            </Button>
            <Separator orientation="vertical" className="mx-1 hidden h-6 sm:block" />
            {day > 1 && (
              <Button variant="ghost" size="sm" render={<Link href={`/write/${workId}/${day - 1}`} />}>
                <ArrowLeft data-icon="inline-start" />
                Day {day - 1}
              </Button>
            )}
            {day < work.totalDays && (
              <Button
                variant="ghost"
                size="sm"
                className="ml-auto"
                render={<Link href={`/write/${workId}/${day + 1}`} />}
              >
                Day {day + 1}
                <ArrowRight data-icon="inline-end" />
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
