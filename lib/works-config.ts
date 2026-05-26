import { WORKS } from "@/data/works";
import { WORK_PROMPT_META } from "@/lib/prompts";
import type { AppSettings, UserProfile, WorkSettings } from "@/lib/app-settings-types";
import type { Work, WorkId } from "@/lib/types";

export function getConfiguredWorks(
  settings: AppSettings | null,
  user?: UserProfile | null
): Work[] {
  const workSettings = getWorkSettingsForUser(settings, user);
  return WORKS.filter((w) => {
    const cfg = workSettings[w.id as WorkId];
    return cfg?.enabled !== false;
  }).map((w) => mergeWork(w, workSettings));
}

export function getWorkSettingsForUser(
  settings: AppSettings | null,
  user?: UserProfile | null
): Record<WorkId, WorkSettings> {
  if (!settings) {
    return {} as Record<WorkId, WorkSettings>;
  }
  if (user?.role === "admin") {
    return settings.works;
  }
  if (user?.id && settings.userWorks[user.id]) {
    return settings.userWorks[user.id];
  }
  return settings.works;
}

function mergeWork(work: Work, workSettings: Record<WorkId, WorkSettings>): Work {
  const cfg = workSettings[work.id as WorkId];
  if (!cfg) return work;
  return {
    ...work,
    title: cfg.title?.trim() || work.title,
    genre: cfg.genre?.trim() || "",
    description: cfg.description?.trim() || work.description,
    synopsis: cfg.synopsis?.trim() || work.synopsis,
  };
}

export function getWorkPromptMeta(
  workId: WorkId,
  settings: AppSettings | null,
  user?: UserProfile | null
): { characters: string; world: string; writingGuide: string } {
  const workSettings = getWorkSettingsForUser(settings, user);
  const cfg = workSettings[workId];
  const base = WORK_PROMPT_META[workId];
  return {
    characters: cfg?.characters?.trim() || base?.characters || "",
    world: cfg?.world?.trim() || base?.world || "",
    writingGuide: cfg?.writingGuide?.trim() ?? "",
  };
}
