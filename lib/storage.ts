"use client";

import { getCurrentUserId } from "@/lib/current-user";
import type { DiaryEntry, ReviewRecord } from "@/lib/types";
import { storageKey, userPrefKey } from "@/lib/utils";

const MIGRATION_FLAG = "writer-diary:migrated-user-scope-v1";
const ADMIN_MIGRATION_FLAG = "writer-diary:migrated-owner-to-admin-v2";

/** 기존 owner id → admin id 이전 */
function migrateOwnerIdToAdmin(): void {
  if (typeof window === "undefined") return;
  if (localStorage.getItem(ADMIN_MIGRATION_FLAG)) return;

  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    if (key.includes(":owner:")) {
      const newKey = key.replace(":owner:", ":admin:");
      if (!localStorage.getItem(newKey)) {
        localStorage.setItem(newKey, localStorage.getItem(key)!);
      }
    }
  }
  const activeOwner = localStorage.getItem("writer-diary:owner:active-work");
  if (activeOwner && !localStorage.getItem("writer-diary:admin:active-work")) {
    localStorage.setItem("writer-diary:admin:active-work", activeOwner);
  }
  localStorage.setItem(ADMIN_MIGRATION_FLAG, "1");
}

function uid(): string {
  return getCurrentUserId();
}

/** 기존(사용자 구분 없음) 키 → owner 계정으로 이전 */
function migrateLegacyStorageOnce(): void {
  if (typeof window === "undefined") return;
  migrateOwnerIdToAdmin();
  if (localStorage.getItem(MIGRATION_FLAG)) return;

  const prefixes = ["writer-diary:entry:", "writer-diary:review:"];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (!key) continue;
    const isLegacy = prefixes.some(
      (p) => key.startsWith(p) && !key.startsWith("writer-diary:owner:")
    );
    if (isLegacy && !key.includes(":owner:")) {
      const newKey = key.replace("writer-diary:", "writer-diary:owner:");
      if (!localStorage.getItem(newKey)) {
        localStorage.setItem(newKey, localStorage.getItem(key)!);
      }
    }
  }
  const active = localStorage.getItem("writer-diary:active-work");
  if (active && !localStorage.getItem(userPrefKey("active-work", "owner"))) {
    localStorage.setItem(userPrefKey("active-work", "owner"), active);
  }
  localStorage.setItem(MIGRATION_FLAG, "1");
}

export function saveEntry(entry: DiaryEntry): void {
  migrateLegacyStorageOnce();
  const key = storageKey("entry", entry.workId, entry.day, uid());
  localStorage.setItem(key, JSON.stringify(entry));
}

export function loadEntry(workId: string, day: number): DiaryEntry | null {
  if (typeof window === "undefined") return null;
  migrateLegacyStorageOnce();
  const raw = localStorage.getItem(storageKey("entry", workId, day, uid()));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as DiaryEntry;
  } catch {
    return null;
  }
}

export function saveReview(record: ReviewRecord): void {
  migrateLegacyStorageOnce();
  const key = storageKey("review", record.workId, record.day, uid());
  localStorage.setItem(key, JSON.stringify(record));
}

export function loadReview(workId: string, day: number): ReviewRecord | null {
  if (typeof window === "undefined") return null;
  migrateLegacyStorageOnce();
  const raw = localStorage.getItem(storageKey("review", workId, day, uid()));
  if (!raw) return null;
  try {
    return JSON.parse(raw) as ReviewRecord;
  } catch {
    return null;
  }
}

export function getCompletedDays(workId: string, totalDays: number): number[] {
  const completed: number[] = [];
  for (let day = 1; day <= totalDays; day++) {
    const entry = loadEntry(workId, day);
    if (entry && entry.mainContent.trim().length > 0) {
      completed.push(day);
    }
  }
  return completed;
}

export function getActiveWorkId(fallback = "romance-fantasy"): string {
  if (typeof window === "undefined") return fallback;
  migrateLegacyStorageOnce();
  return localStorage.getItem(userPrefKey("active-work", uid())) ?? fallback;
}

export function setActiveWorkId(workId: string): void {
  migrateLegacyStorageOnce();
  localStorage.setItem(userPrefKey("active-work", uid()), workId);
}

export function getAllEntries(workId: string, totalDays: number): DiaryEntry[] {
  const entries: DiaryEntry[] = [];
  for (let day = 1; day <= totalDays; day++) {
    const entry = loadEntry(workId, day);
    if (entry?.mainContent.trim()) entries.push(entry);
  }
  return entries;
}

export function getNextIncompleteDay(workId: string, totalDays: number): number {
  for (let day = 1; day <= totalDays; day++) {
    const entry = loadEntry(workId, day);
    if (!entry || !entry.mainContent.trim()) return day;
  }
  return totalDays;
}

const ALL_WORK_IDS = ["romance-fantasy", "modern", "wuxia"] as const;

/** 3작품 중 하나라도 Day 1 본문을 작성했으면 true */
export function hasStartedDay1Writing(): boolean {
  if (typeof window === "undefined") return false;
  return ALL_WORK_IDS.some((workId) => {
    const entry = loadEntry(workId, 1);
    return !!entry?.mainContent.trim();
  });
}
