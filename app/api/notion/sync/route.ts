import { NextResponse } from "next/server";
import type { DiaryEntry } from "@/lib/types";
import { setupNotionIndexPage, syncEntriesToNotion } from "@/lib/notion-sync";
import { generateEntryPdf, generateWorkPdf } from "@/lib/pdf-export";
import { getWork } from "@/data/works";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { workId, entries, setup, notionPageId } = body as {
      workId: string;
      entries: DiaryEntry[];
      setup?: boolean;
      notionPageId?: string;
    };

    if (setup) {
      const index = await setupNotionIndexPage(notionPageId);
      return NextResponse.json({ ok: true, index });
    }

    if (!workId || !Array.isArray(entries)) {
      return NextResponse.json({ error: "workId와 entries가 필요합니다." }, { status: 400 });
    }

    const result = await syncEntriesToNotion(workId, entries, notionPageId);
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    const message = e instanceof Error ? e.message : "Notion 동기화 실패";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const workId = searchParams.get("workId");
  const day = searchParams.get("day");

  if (!workId) {
    return NextResponse.json({ error: "workId 필요" }, { status: 400 });
  }

  return NextResponse.json({
    message: "PDF export는 POST /api/notion/sync 또는 클라이언트 export 사용",
    endpoints: {
      sync: "POST /api/notion/sync { workId, entries }",
      setup: "POST /api/notion/sync { setup: true }",
    },
  });
}
