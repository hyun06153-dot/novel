import { NextResponse } from "next/server";
import { readAppSettings, writeAppSettings } from "@/lib/settings-server";
import type { AppSettings } from "@/lib/app-settings-types";
import { MAX_USERS } from "@/lib/app-settings-types";

export async function GET() {
  const settings = await readAppSettings();
  return NextResponse.json(settings);
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const version = body.version as number | undefined;
    if (!body || (version !== 1 && version !== 2)) {
      return NextResponse.json({ error: "잘못된 설정 형식입니다." }, { status: 400 });
    }
    const settings = body as unknown as AppSettings;
    if (!Array.isArray(settings.users) || settings.users.length === 0) {
      return NextResponse.json({ error: "사용자를 1명 이상 등록하세요." }, { status: 400 });
    }
    if (settings.users.length > MAX_USERS) {
      return NextResponse.json(
        { error: `최대 ${MAX_USERS}명(소유자 포함)까지 등록할 수 있습니다.` },
        { status: 400 }
      );
    }
    await writeAppSettings(settings);
    return NextResponse.json({ ok: true });
  } catch (e) {
    const message = e instanceof Error ? e.message : "설정 저장 실패";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
