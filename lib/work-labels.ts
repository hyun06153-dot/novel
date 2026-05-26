import type { WorkId } from "@/lib/types";

export const WORK_LABELS: Record<WorkId, string> = {
  "romance-fantasy": "작품 1",
  modern: "작품 2",
  wuxia: "작품 3",
};

export function getWorkLabel(workId: WorkId): string {
  return WORK_LABELS[workId] ?? workId;
}
