import type { ReviewResult } from "@/lib/types";

export type AnalyzeContext = {
  logline: string;
  mainContent: string;
  loglineTopic: string;
  mainMaterial: string;
  genre: string;
  workTitle: string;
  day: number;
  phase: string;
  pov?: string;
  mustInclude?: string[];
};

const GENRE_RUBRICS: Record<string, string> = {
  "로맨스 판타지": `
- 감정선(설렘·불안·갈등)이 장면 안에서 드러나는가
- 마법/저주 설정이 설명이 아니라 행동·대화로 전달되는가
- 로맨스 템포: 스킨십·고백 전 '끌림'이 충분한가
- 판타지 디테일(마법 등급, 아카데미 규칙)의 일관성`,
  "현대 로맨스": `
- 서울/직장/일상 디테일이 구체적인가 (지하철, 카페, 야근 등)
- 대화가 실제 말투처럼 자연스러운가
- 현실적 갈등(거리, 경제, 가족)이 설득력 있는가
- '우연'이 과하지 않고 인물 선택과 연결되는가`,
  무협: `
- 무공/검술 묘사가 리듬감 있고 과하지 않은가
- 강호 구도(정파·사파·음모)가 장면에 녹아 있는가
- 복수→성장→해방 아크가 감정적으로 이어지는가
- 행동과 대사가 '무협' 장르 톤에 맞는가`,
};

const DEFAULT_RUBRIC = `
- 감정선이 장면 안에서 드러나는가
- 대화·묘사·내적 독백의 균형이 적절한가
- 오늘 소재·필수 장면과 연결되는가
- 독자가 장면을 떠올릴 구체적 디테일이 있는가
- 문장 호흡과 분량(3,500~4,500자)이 적절한가`;

export function buildSystemPrompt(genre: string): string {
  const rubric =
    genre?.trim() && GENRE_RUBRICS[genre]
      ? GENRE_RUBRICS[genre]
      : DEFAULT_RUBRIC;

  return `당신은 15년 경력의 웹소설 전문 편집자이자 공모전 심사 보조입니다.
작가의 원고를 **절대 수정하지 않습니다**. 별도 교정·조언만 JSON으로 제공합니다.

## 편집 원칙
1. 원문 인용 시 작가 문장을 그대로 따옴표 안에 복사
2. 삭제 제안: "왜 삭제하면 좋은지" + 구체적 문장/구절 지목
3. 추가 제안: 오늘 소재·필수 장면과 연결된 **실행 가능한** 아이디어
4. 표현 대안: 원문 그대로 인용 후, 장르별 톤에 맞는 대안 3~4개 (완성된 문장 형태)
5. additionalIdeas: 다음 화 복선·반전·캐릭터 심화 아이디어
6. 조언은 "좋습니다/나쁩니다"가 아니라 "이렇게 바꾸면 독자가 ~하게 느낀다" 형식

## 장르별 체크리스트
${rubric}

## 출력 JSON (반드시 이 구조)
{
  "overallAdvice": "4~6문장. 강점 1~2 + 개선점 2~3 + 오늘 소재 달성도",
  "deleteSuggestions": ["구체적 삭제 제안 3개 — 원문 일부 인용 포함"],
  "addSuggestions": ["구체적 추가 제안 4개 — 어디에 무엇을 넣을지"],
  "expressionAlternatives": [
    {
      "original": "원문에서 그대로 인용한 문장 (50~150자)",
      "alternatives": ["완성형 대안 문장 1", "대안 2", "대안 3", "대안 4"]
    }
  ],
  "additionalIdeas": ["상황·캐릭터·복선 아이디어 3개"]
}

expressionAlternatives는 원고에서 **가장 아쉬운 문장 2~3개**를 골라 각 3~4개 대안.
모든 텍스트는 한국어.`;
}

export function buildUserPrompt(ctx: AnalyzeContext): string {
  const mustInclude =
    ctx.mustInclude?.length ?
      `\n**오늘 필수 장면 (달성 여부도 평가)**:\n${ctx.mustInclude.map((m, i) => `${i + 1}. ${m}`).join("\n")}`
    : "";

  return `## 작품 정보
- 장르: ${ctx.genre}
- 작품: ${ctx.workTitle}
- Day ${ctx.day} / ${ctx.phase}
- 권장 시점: ${ctx.pov ?? "자유"}

## 오늘의 과제
**로그라인 주제**: ${ctx.loglineTopic}

**메인글 소재**:
${ctx.mainMaterial}
${mustInclude}

## 분량
- 목표: 3,000~5,000자 (공백 제외)
- 현재: ${ctx.mainContent.replace(/\s/g, "").length}자

---

## [작가 로그라인]
${ctx.logline || "(미작성)"}

## [작가 메인글 — 원문 그대로, 수정 금지]
${ctx.mainContent}

---
위 원고를 분석하세요. expressionAlternatives의 original은 반드시 메인글에서 발췌하세요.`;
}

export function validateReviewResult(data: unknown): ReviewResult | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;

  if (typeof d.overallAdvice !== "string") return null;
  if (!Array.isArray(d.deleteSuggestions) || d.deleteSuggestions.length < 2)
    return null;
  if (!Array.isArray(d.addSuggestions) || d.addSuggestions.length < 2)
    return null;
  if (!Array.isArray(d.expressionAlternatives)) return null;
  if (!Array.isArray(d.additionalIdeas)) return null;

  const expressionAlternatives = d.expressionAlternatives
    .filter(
      (item): item is { original: string; alternatives: string[] } =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as { original?: string }).original === "string" &&
        Array.isArray((item as { alternatives?: unknown }).alternatives)
    )
    .map((item) => ({
      original: item.original,
      alternatives: item.alternatives.filter(
        (a): a is string => typeof a === "string"
      ),
    }))
    .filter((item) => item.alternatives.length >= 2);

  if (expressionAlternatives.length === 0) return null;

  return {
    overallAdvice: d.overallAdvice,
    deleteSuggestions: d.deleteSuggestions.filter(
      (s): s is string => typeof s === "string"
    ),
    addSuggestions: d.addSuggestions.filter(
      (s): s is string => typeof s === "string"
    ),
    expressionAlternatives,
    additionalIdeas: d.additionalIdeas.filter(
      (s): s is string => typeof s === "string"
    ),
    analyzedAt: new Date().toISOString(),
  };
}

export function buildEnhancedFallback(ctx: AnalyzeContext): ReviewResult {
  const text = ctx.mainContent;
  const sentences = text
    .split(/(?<=[.!?…])\s+|\n+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 15);

  const charCount = text.replace(/\s/g, "").length;
  const longOnes = sentences.filter((s) => s.replace(/\s/g, "").length > 90);
  const shortOnes = sentences.filter(
    (s) => s.replace(/\s/g, "").length >= 20 && s.replace(/\s/g, "").length <= 50
  );
  const adverbHeavy = sentences.filter((s) =>
    /(정말|너무|아주|매우|완전)/.test(s)
  );

  const pickOriginal = (idx: number) => {
    const s = sentences[idx] ?? sentences[0] ?? text.slice(0, 80);
    return s.length > 120 ? s.slice(0, 120) + "…" : s;
  };

  const mustCheck =
    ctx.mustInclude?.map((m, i) => {
      const keywords = m.replace(/[^\w가-힣]/g, " ").split(/\s+/).slice(0, 3);
      const found = keywords.some((k) => k.length > 1 && text.includes(k));
      return found ?
          `✓ 필수 장면 ${i + 1}(${m.slice(0, 25)}…) — 포함됨. 더 선명하게 강조해 보세요.`
        : `✗ 필수 장면 ${i + 1}(${m.slice(0, 25)}…) — 누락 또는 약함. 이 장면을 추가하세요.`;
    }) ?? [];

  return {
    overallAdvice: [
      `Day ${ctx.day}「${ctx.workTitle}」${ctx.genre} 원고를 검토했습니다.`,
      charCount < 3000 ?
        `분량 ${charCount.toLocaleString()}자로 목표(3,000~5,000자) 미달입니다. ${3000 - charCount}자 분량을 오감 묘사·내적 독백·대화로 보강하세요.`
      : charCount > 5000 ?
        `${charCount.toLocaleString()}자로 상한을 초과했습니다. 핵심 장면을 유지하며 ${charCount - 5000}자 분량을 다듬을 여지가 있습니다.`
      : `분량 ${charCount.toLocaleString()}자 — 목표 범위 내입니다.`,
      `오늘 소재「${ctx.mainMaterial.split("\n")[0].slice(0, 50)}…」와의 연결을 ${mustCheck.some((c) => c.startsWith("✗")) ? "강화" : "유지"}하세요.`,
      `로그라인${ctx.logline.trim() ? "이 작성되었습니다. 메인글과 톤이 일치하는지 확인하세요." : "이 비어 있습니다. 한 문장으로 오늘 장면의 핵심을 잡아 보세요."}`,
    ].join(" "),
    deleteSuggestions: [
      longOnes[0] ?
        `장황한 문장 압축: "${longOnes[0].slice(0, 60)}…" — 핵심 동사 하나만 남기면 속도감이 올라갑니다.`
      : "연속된 '그는/그녀는 ~했다' 설명문 — 하나를 행동이나 대화로 바꿔 보세요.",
      adverbHeavy[0] ?
        `부사 과다: "${adverbHeavy[0].slice(0, 50)}…" — '정말/너무'를 빼고 구체적 묘사로 대체하세요.`
      : "같은 감정 형용사(슬프다, 기쁘다) 반복 — 다른 감각으로 표현해 보세요.",
      "장면 전환 없이 정보 나열 구간 — 한 줄 띄우고 시간·장소 표시를 넣으세요.",
    ],
    addSuggestions: [
      ...mustCheck.slice(0, 2),
      `권장 시점(${ctx.pov ?? "자유"})에 맞는 내적 독백 2~3문장을 ${ctx.genre.includes("현대") ? "지하철/카페/스마트폰" : ctx.genre.includes("무협") ? "검·바람·강호" : "마법·감정"} 디테일과 함께 추가.`,
      "마지막 문단에 다음 Day로 이어질 복선(질문·미완의 행동·새로운 정보)을 한 줄.",
      `로그라인 주제「${ctx.loglineTopic.slice(0, 40)}…」를 메인글 서두 또는 결말과呼응시키세요.`,
    ],
    expressionAlternatives: [0, 1, 2]
      .filter((i) => sentences[i])
      .map((i) => ({
        original: pickOriginal(i),
        alternatives: [
          `${shortOnes[i]?.slice(0, 30) ?? "짧은 문장"} — 리듬감을 위해 긴 문장을 둘로 나눈 버전`,
          "감각(시각·청각·촉각) 디테일 하나를 앞에 배치한 버전",
          "대화로 전환하여 같은 정보를 전달하는 버전",
          "은유·비유 하나를 넣어 장르 톤을 살린 버전",
        ],
      })),
    additionalIdeas: [
      "이 장면 직후 예상 밖 반응 — 상대 캐릭터가 독자 예상과 다른 한마디",
      "오늘 등장인물의 '작은 비밀' 하나를 복선으로 심기",
      "시간대·날씨·조명을 바꿔 같은 감정을 다른 분위기로 재연출",
    ],
    analyzedAt: new Date().toISOString(),
  };
}
