import type { WorkId } from "@/lib/types";

export const MAX_USERS = 6;
export const MAX_OWNERS = 5;
/** 소유자 삭제 후 복구 가능 기간 (일) */
export const OWNER_DELETION_RECOVERY_DAYS = 3;
/** Day 1 집필 시작 전까지 허용되는 주제 변경 횟수 */
export const MAX_TOPIC_CHANGES = 3;

export type StorageMode = "browser" | "notion" | "browser-and-notion";

export type UserRole = "admin" | "owner";

export type UserProfile = {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  /** Notion 페이지 ID (저장 대상) */
  notionPageId?: string;
  /** 저장/Notion 안내 설정 완료 여부 */
  storageConfigured?: boolean;
  /** 3작품 주제 최초 설정 완료 여부 */
  worksConfigured?: boolean;
  /** @deprecated 작품별 topicChangeCount 사용. 하위 호환용 */
  topicChangeCount?: number;
  /** 관리자가 삭제한 시각 (ISO). 설정 시 3일 이내 복구 가능 */
  deletedAt?: string;
};

export type WorkTopicSnapshot = {
  title?: string;
  synopsis?: string;
  characters?: string;
  world?: string;
  writingGuide?: string;
  description?: string;
};

export type WorkSettings = {
  enabled: boolean;
  title?: string;
  /** @deprecated 장르 트랙 미사용. 하위 호환용 */
  genre?: string;
  /** 주제 변경 전 제목 (비교용) */
  previousTitle?: string;
  /** 주제 변경 전 시놉시스 (비교용) */
  previousSynopsis?: string;
  /** @deprecated 하위 호환용 */
  previousGenre?: string;
  /** 이 작품 주제 랜덤 변경 사용 횟수 (최대 MAX_TOPIC_CHANGES) */
  topicChangeCount?: number;
  /** 랜덤 변경 전 주제 이력 (복원용, 횟수 미차감) */
  topicHistory?: WorkTopicSnapshot[];
  description?: string;
  synopsis?: string;
  characters?: string;
  world?: string;
  /** 집필 안내 (집필 화면에 표시) */
  writingGuide?: string;
};

export type AppSettings = {
  version: 2;
  setupComplete: boolean;
  adminName: string;
  adminEmail: string;
  storageMode: StorageMode;
  storageNotes?: string;
  users: UserProfile[];
  /** 관리자용 3작품 설정 */
  works: Record<WorkId, WorkSettings>;
  /** 소유자별 3작품 설정 (userId → workId → settings) */
  userWorks: Record<string, Record<WorkId, WorkSettings>>;
  updatedAt: string;
};

/** v1 호환 필드 (마이그레이션용) */
export type LegacyAppSettings = Omit<
  AppSettings,
  "version" | "adminName" | "adminEmail" | "userWorks"
> & {
  version: 1;
  ownerName?: string;
  ownerEmail?: string;
};
