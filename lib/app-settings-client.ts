"use client";

import { createDefaultAppSettings } from "@/lib/app-settings-defaults";
import type { AppSettings, UserProfile } from "@/lib/app-settings-types";

const CACHE_KEY = "writer-diary:app-settings-cache";
const SETUP_FLAG_KEY = "writer-diary:setup-complete";

export function markSetupCompleteLocal(): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(SETUP_FLAG_KEY, "1");
}

export function clearSetupCompleteLocal(): void {
  if (typeof window === "undefined") return;
  localStorage.removeItem(SETUP_FLAG_KEY);
  localStorage.removeItem(CACHE_KEY);
}

export function isSetupCompleteLocal(): boolean {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(SETUP_FLAG_KEY) === "1";
}

export function readCachedAppSettings(): AppSettings | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(CACHE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AppSettings;
  } catch {
    return null;
  }
}

function mergeWithCache(server: AppSettings): AppSettings {
  const cached = readCachedAppSettings();
  if (!cached) return server;

  // 서버가 초기값(미설정)인데 로컬에 완료된 설정이 있으면 로컬 우선
  if (cached.setupComplete && !server.setupComplete) {
    const merged: AppSettings = {
      ...server,
      ...cached,
      setupComplete: true,
      updatedAt: cached.updatedAt || server.updatedAt,
    };
    localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
    return merged;
  }

  // 서버가 더 최신이면 서버 우선
  if (server.setupComplete && server.updatedAt >= (cached.updatedAt ?? "")) {
    return server;
  }

  return cached.setupComplete ? cached : server;
}

export async function fetchAppSettings(): Promise<AppSettings> {
  const cached = readCachedAppSettings();

  try {
    const res = await fetch("/api/settings", { cache: "no-store" });
    if (!res.ok) throw new Error("fetch failed");
    const data = (await res.json()) as AppSettings;
    const merged = mergeWithCache(data);
    if (typeof window !== "undefined") {
      localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
      if (merged.setupComplete) markSetupCompleteLocal();
    }
    return merged;
  } catch {
    if (cached) return cached;
    if (isSetupCompleteLocal() && cached) return cached;
    return createDefaultAppSettings();
  }
}

export async function saveAppSettings(settings: AppSettings): Promise<void> {
  if (typeof window !== "undefined") {
    localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
    if (settings.setupComplete) markSetupCompleteLocal();
  }

  try {
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error ?? "설정 저장 실패");
  } catch (e) {
    // API 실패해도 로컬·브라우저 집필은 가능 (정적/오프라인 대비)
    if (!settings.setupComplete) throw e;
  }
}

export async function registerOwner(
  name: string,
  email: string
): Promise<UserProfile> {
  const res = await fetch("/api/settings/register-owner", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error ?? "소유자 등록 실패");

  const user = data.user as UserProfile;
  const settings = await fetchAppSettings();
  if (typeof window !== "undefined") {
    localStorage.setItem(CACHE_KEY, JSON.stringify(settings));
  }
  return user;
}

export function getStorageModeLabel(mode: AppSettings["storageMode"]): string {
  switch (mode) {
    case "browser":
      return "각 참여자 브라우저(로컬 저장)";
    case "notion":
      return "Notion 원고 백업";
    case "browser-and-notion":
      return "브라우저 + Notion 함께";
    default:
      return mode;
  }
}
