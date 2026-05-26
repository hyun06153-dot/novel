import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const MIN_CHARS = 3000;
export const MAX_CHARS = 5000;
export const TARGET_CHARS = "3,000~5,000";

export function countChars(text: string): number {
  return text.replace(/\s/g, "").length;
}

export function isWeekday(date: Date = new Date()): boolean {
  const day = date.getDay();
  return day >= 1 && day <= 5;
}

export function getWeekdayLabel(date: Date = new Date()): string {
  const labels = ["일", "월", "화", "수", "목", "금", "토"];
  return labels[date.getDay()];
}

export function charCountStatus(count: number): "low" | "ok" | "high" {
  if (count < MIN_CHARS) return "low";
  if (count > MAX_CHARS) return "high";
  return "ok";
}

export function charCountColor(count: number): string {
  const status = charCountStatus(count);
  if (status === "low") return "text-amber-600";
  if (status === "high") return "text-destructive";
  return "text-emerald-600";
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function storageKey(
  type: "entry" | "review",
  workId: string,
  day: number,
  userId?: string
) {
  const uid = userId ?? "owner";
  return `writer-diary:${uid}:${type}:${workId}:${day}`;
}

export function userPrefKey(suffix: string, userId?: string) {
  const uid = userId ?? "owner";
  return `writer-diary:${uid}:${suffix}`;
}
