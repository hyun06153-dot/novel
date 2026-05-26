import { NextResponse } from "next/server";
import type { ReviewResult } from "@/lib/types";
import {
  buildEnhancedFallback,
  buildSystemPrompt,
  buildUserPrompt,
  validateReviewResult,
  type AnalyzeContext,
} from "@/lib/analyze-prompts";

type AnalyzeRequest = AnalyzeContext;

async function analyzeWithOpenAI(ctx: AnalyzeContext): Promise<ReviewResult> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("No API key");

  const model = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
  const systemPrompt = buildSystemPrompt(ctx.genre);
  const userPrompt = buildUserPrompt(ctx);

  const res = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: { type: "json_object" },
      temperature: 0.35,
      max_tokens: 4096,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`OpenAI error: ${res.status} ${err}`);
  }

  const data = await res.json();
  const content = data.choices?.[0]?.message?.content;
  const parsed = JSON.parse(content);
  const validated = validateReviewResult(parsed);

  if (!validated) throw new Error("Invalid AI response shape");
  return validated;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as AnalyzeRequest;

    if (!body.mainContent?.trim()) {
      return NextResponse.json(
        { error: "분석할 메인글이 없습니다." },
        { status: 400 }
      );
    }

    let result: ReviewResult;
    let source: "ai" | "fallback" = "ai";

    try {
      result = await analyzeWithOpenAI(body);
    } catch {
      result = buildEnhancedFallback(body);
      source = "fallback";
    }

    return NextResponse.json({ ...result, source });
  } catch {
    return NextResponse.json(
      { error: "분석 중 오류가 발생했습니다." },
      { status: 500 }
    );
  }
}
