/** 집필 참고 힌트 앞에 붙이는 안내 문구 */
export const WRITING_HINT_PREFIX =
  "※ 아래 내용은 집필을 돕기 위한 참고 힌트입니다. 그대로 따르지 않아도 되며, 자유롭게 변형·생략·재해석해도 됩니다.";

export function withWritingHint(...sections: string[]): string {
  return [WRITING_HINT_PREFIX, ...sections.filter(Boolean)].join("\n\n");
}
