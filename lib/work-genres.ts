/** 3작품 공통 장르 선택 예시 (트랙·완성 조건과 무관) */
export const GENRE_OPTIONS = [
  "로맨스",
  "로맨스 판타지",
  "현대 로맨스",
  "판타지",
  "무협",
  "미스터리",
  "힐링",
  "청춘",
  "가족",
  "SF",
] as const;

export type GenreOption = (typeof GENRE_OPTIONS)[number];

export const GENRE_PLACEHOLDER = "장르를 선택하여주세요";

export function isGenreSelected(genre?: string): boolean {
  return !!genre?.trim();
}
