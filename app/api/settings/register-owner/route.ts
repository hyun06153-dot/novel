import { NextResponse } from "next/server";
import { registerOwnerAccount } from "@/lib/settings-server";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { name?: string; email?: string };
    const user = await registerOwnerAccount(body.name ?? "", body.email ?? "");
    return NextResponse.json({ ok: true, user });
  } catch (e) {
    const message = e instanceof Error ? e.message : "소유자 등록 실패";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
