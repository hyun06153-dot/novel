export type RichScenario = {
  loglineTopic: string;
  mainMaterial: string;
  writingTip: string;
  pov: string;
  setting: string;
  mood: string;
  mustInclude: string[];
  avoid?: string[];
  dialogueHint?: string;
};

export type PhaseData = {
  label: string;
  arcSummary: string;
  days: RichScenario[];
};

export type WorkPromptMeta = {
  workId: string;
  characters: string;
  world: string;
};
