import { modernPhases, modernMeta } from "./prompt-data/modern";
import { romanceFantasyPhases, romanceFantasyMeta } from "./prompt-data/romance-fantasy";
import { wuxiaPhases, wuxiaMeta } from "./prompt-data/wuxia";
import type { PhaseData } from "./prompt-data/types";
import type { DayPrompt, WorkId } from "./types";

function flattenPhases(phases: PhaseData[]): DayPrompt[] {
  const days: DayPrompt[] = [];
  let dayNum = 1;

  for (const phase of phases) {
    for (const scenario of phase.days) {
      days.push({
        day: dayNum,
        phase: phase.label,
        phaseLabel: phase.label,
        arcSummary: phase.arcSummary,
        loglineTopic: scenario.loglineTopic,
        mainMaterial: scenario.mainMaterial,
        writingTip: scenario.writingTip,
        pov: scenario.pov,
        setting: scenario.setting,
        mood: scenario.mood,
        mustInclude: scenario.mustInclude,
        avoid: scenario.avoid,
        dialogueHint: scenario.dialogueHint,
      });
      dayNum++;
    }
  }

  return days;
}

const PROMPTS: Record<WorkId, DayPrompt[]> = {
  "romance-fantasy": flattenPhases(romanceFantasyPhases),
  modern: flattenPhases(modernPhases),
  wuxia: flattenPhases(wuxiaPhases),
};

export const WORK_PROMPT_META: Record<
  WorkId,
  { characters: string; world: string }
> = {
  "romance-fantasy": romanceFantasyMeta,
  modern: modernMeta,
  wuxia: wuxiaMeta,
};

export function getDayPrompt(workId: WorkId, day: number): DayPrompt | undefined {
  return PROMPTS[workId]?.[day - 1];
}

export function getAllPrompts(workId: WorkId): DayPrompt[] {
  return PROMPTS[workId] ?? [];
}

export function getPhaseForDay(workId: WorkId, day: number): string {
  return getDayPrompt(workId, day)?.phaseLabel ?? "";
}

export function getAllPromptsFlat(): { workId: WorkId; prompts: DayPrompt[] }[] {
  return (Object.keys(PROMPTS) as WorkId[]).map((workId) => ({
    workId,
    prompts: PROMPTS[workId],
  }));
}
