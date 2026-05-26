"use client";

import { useApp } from "@/components/AppProvider";
import { getDayPrompt } from "@/lib/prompts";
import { loadEntry, loadReview, saveReview } from "@/lib/storage";
import type { DiaryEntry, ReviewResult, WorkId } from "@/lib/types";
import { formatDate } from "@/lib/utils";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  Lightbulb,
  Minus,
  PenLine,
  Plus,
  Sparkles,
  Trash2,
  WandSparkles,
} from "lucide-react";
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
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

export function ReviewPage() {
  const { works } = useApp();
  const params = useParams();
  const workId = params.workId as WorkId;
  const day = Number(params.day);

  const work = works.find((w) => w.id === workId);
  const prompt = getDayPrompt(workId, day);

  const [entry, setEntry] = useState<DiaryEntry | null>(null);
  const [review, setReview] = useState<ReviewResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);
  const [reviewSource, setReviewSource] = useState<"ai" | "fallback" | null>(null);

  useEffect(() => {
    setMounted(true);
    setEntry(loadEntry(workId, day));
    const saved = loadReview(workId, day);
    if (saved) setReview(saved.result);
  }, [workId, day]);

  async function handleAnalyze() {
    if (!entry?.mainContent.trim() || !work || !prompt) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logline: entry.logline,
          mainContent: entry.mainContent,
          loglineTopic: prompt.loglineTopic,
          mainMaterial: prompt.mainMaterial,
          genre: work.genre?.trim() || work.title || "자유",
          workTitle: work.title,
          day,
          phase: prompt.phaseLabel,
          pov: prompt.pov,
          mustInclude: prompt.mustInclude,
        }),
      });

      if (!res.ok) throw new Error("분석 실패");

      const data = await res.json();
      const { source, ...result } = data as ReviewResult & { source?: "ai" | "fallback" };
      setReview(result);
      setReviewSource(source ?? null);
      saveReview({ workId, day, result });
    } catch {
      setError("교정 분석 중 오류가 발생했습니다. 다시 시도해 주세요.");
    } finally {
      setLoading(false);
    }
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

  if (!entry?.mainContent.trim()) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <Card className="border-dashed shadow-none">
          <CardContent className="space-y-4 py-10">
            <p className="text-muted-foreground">Day {day} 원고가 아직 없습니다.</p>
            <Button render={<Link href={`/write/${workId}/${day}`} />}>
              <PenLine data-icon="inline-start" />
              집필하러 가기
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
      <div className="mb-6">
        <Button
          variant="ghost"
          size="sm"
          className="mb-2 -ml-2"
          render={<Link href={`/write/${workId}/${day}`} />}
        >
          <ChevronLeft data-icon="inline-start" />
          Day {day} 원고로
        </Button>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold">교정 · 조언 · 아이디어</h1>
          <Badge variant="secondary">참고용</Badge>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">
          원고는 수정하지 않습니다. 아래는 참고용 조언입니다.
          {entry.savedAt && (
            <span className="ml-2 text-muted-foreground/70">
              저장: {formatDate(entry.savedAt)}
            </span>
          )}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-2">
              <Badge variant="outline">보존</Badge>
              원고 (수정 불가)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {entry.logline && (
              <>
                <div className="mb-4">
                  <p className="mb-1 text-xs font-medium text-muted-foreground">로그라인</p>
                  <p className="font-medium">{entry.logline}</p>
                </div>
                <Separator className="mb-4" />
              </>
            )}
            <p className="mb-2 text-xs font-medium text-muted-foreground">메인글</p>
            <div className="max-h-[600px] overflow-y-auto whitespace-pre-wrap font-serif text-sm leading-relaxed">
              {entry.mainContent}
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Sparkles className="size-4 text-primary" />
              <h2 className="font-semibold">AI 교정 · 조언</h2>
            </div>
            <Button type="button" onClick={handleAnalyze} disabled={loading} size="sm">
              <WandSparkles data-icon="inline-start" />
              {loading ? "분석 중..." : review ? "다시 분석" : "교정 받기"}
            </Button>
          </div>

          {reviewSource && (
            <Badge variant="outline">
              {reviewSource === "ai"
                ? "AI 편집자 분석"
                : "기본 편집 조언 (OPENAI_API_KEY 설정 시 AI 분석)"}
            </Badge>
          )}

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {loading && (
            <div className="space-y-3">
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </div>
          )}

          {!review && !loading && (
            <Card className="border-dashed shadow-none">
              <CardContent className="space-y-2 py-12 text-center text-muted-foreground">
                <p>「교정 받기」를 누르면 조언, 삭제·추가 제안, 표현 대안을 받을 수 있습니다.</p>
                <p className="text-xs">
                  OPENAI_API_KEY 설정 시 AI 분석, 미설정 시 기본 조언이 제공됩니다.
                </p>
              </CardContent>
            </Card>
          )}

          {review && !loading && (
            <div className="space-y-4">
              <Card className="border-primary/15 bg-accent/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base text-primary">
                    <Lightbulb className="size-4" />
                    전체 조언
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">
                    {review.overallAdvice}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Trash2 className="size-4" />
                    삭제 제안
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {review.deleteSuggestions.map((s, i) => (
                    <div key={i} className="border-l-2 border-muted pl-4 text-sm">
                      {s}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Plus className="size-4" />
                    추가 제안
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {review.addSuggestions.map((s, i) => (
                    <div key={i} className="border-l-2 border-emerald-300 pl-4 text-sm">
                      {s}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Minus className="size-4" />
                    표현 대안
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {review.expressionAlternatives.map((item, i) => (
                    <div key={i} className="rounded-lg bg-muted/50 p-4">
                      <p className="mb-1 text-xs text-muted-foreground">원문</p>
                      <p className="mb-3 text-sm italic">&ldquo;{item.original}&rdquo;</p>
                      <p className="mb-2 text-xs text-muted-foreground">대안 표현</p>
                      <ol className="space-y-1.5">
                        {item.alternatives.map((alt, j) => (
                          <li key={j} className="text-sm">
                            <span className="mr-2 font-medium text-primary">{j + 1}.</span>
                            {alt}
                          </li>
                        ))}
                      </ol>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <Sparkles className="size-4" />
                    추가 아이디어
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {review.additionalIdeas.map((s, i) => (
                    <div key={i} className="border-l-2 border-amber-300 pl-4 text-sm">
                      {s}
                    </div>
                  ))}
                </CardContent>
              </Card>

              <p className="text-right text-xs text-muted-foreground">
                분석 시각: {formatDate(review.analyzedAt)}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8 pb-12">
        <Button variant="link" render={<Link href={`/write/${workId}/${day}`} />}>
          원고 수정하러 가기 (원고 페이지에서만 수정)
        </Button>
      </div>
    </div>
  );
}
