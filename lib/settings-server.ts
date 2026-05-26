import { mkdir, readFile, writeFile } from "fs/promises";
import path from "path";
import { createDefaultAppSettings, createDefaultWorkSettings, createOwnerWorkSettings } from "@/lib/app-settings-defaults";
import type { AppSettings, LegacyAppSettings, UserProfile } from "@/lib/app-settings-types";
import { ADMIN_EMAIL, isValidEmail } from "@/lib/constants";
import { MAX_OWNERS, MAX_USERS } from "@/lib/app-settings-types";
import { getActiveOwners, purgeExpiredDeletions } from "@/lib/user-management";

const SETTINGS_DIR = path.join(process.cwd(), "data", "runtime");
const SETTINGS_FILE = path.join(SETTINGS_DIR, "app-settings.json");

function migrateV1(raw: LegacyAppSettings): AppSettings {
  const adminEmail = (raw.ownerEmail ?? ADMIN_EMAIL).toLowerCase();
  const adminName = raw.ownerName ?? "관리자";

  type LegacyUser = {
    id: string;
    name: string;
    role: string;
    email?: string;
    notionPageId?: string;
    storageConfigured?: boolean;
  };

  const users: UserProfile[] = (raw.users as LegacyUser[]).map((u) => {
    if (u.role === "owner" && u.id === "owner") {
      return {
        id: "admin",
        name: adminName,
        email: adminEmail,
        role: "admin" as const,
        notionPageId: u.notionPageId,
        storageConfigured: u.storageConfigured ?? false,
      };
    }
    if (u.role === "writer") {
      return {
        id: u.id,
        name: u.name,
        email: u.email ?? "",
        role: "owner" as const,
        notionPageId: u.notionPageId,
        storageConfigured: u.storageConfigured ?? false,
      };
    }
    return {
      id: u.id === "owner" ? "admin" : u.id,
      name: u.name,
      email: u.email ?? adminEmail,
      role: u.role === "admin" ? "admin" : "owner",
      notionPageId: u.notionPageId,
      storageConfigured: u.storageConfigured ?? false,
    };
  });

  if (!users.some((u) => u.role === "admin")) {
    users.unshift({
      id: "admin",
      name: adminName,
      email: adminEmail,
      role: "admin",
      storageConfigured: false,
    });
  }

  return {
    version: 2,
    setupComplete: raw.setupComplete,
    adminName,
    adminEmail,
    storageMode: raw.storageMode ?? "browser",
    storageNotes: raw.storageNotes ?? "",
    users,
    works: raw.works ?? createDefaultWorkSettings(),
    userWorks: {},
    updatedAt: raw.updatedAt ?? new Date().toISOString(),
  };
}

function normalizeSettings(parsed: AppSettings | LegacyAppSettings): AppSettings {
  if (parsed.version === 1) {
    return migrateV1(parsed as LegacyAppSettings);
  }
  const defaults = createDefaultAppSettings(parsed.adminName, parsed.adminEmail);
  return {
    ...defaults,
    ...parsed,
    version: 2,
    adminEmail: (parsed.adminEmail ?? ADMIN_EMAIL).toLowerCase(),
    userWorks: parsed.userWorks ?? {},
    users: parsed.users.map((u) => ({
      ...u,
      email: u.email?.toLowerCase() ?? "",
      worksConfigured:
        u.worksConfigured ??
        (parsed.setupComplete && u.storageConfigured ? true : false),
    })),
  };
}

export async function readAppSettings(): Promise<AppSettings> {
  try {
    const raw = await readFile(SETTINGS_FILE, "utf-8");
    const parsed = JSON.parse(raw) as AppSettings | LegacyAppSettings;
    if (Array.isArray(parsed.users)) {
      return purgeExpiredDeletions(normalizeSettings(parsed));
    }
  } catch {
    /* use defaults */
  }
  return createDefaultAppSettings();
}

function validateEmails(users: UserProfile[]): void {
  const emails = users.map((u) => u.email.toLowerCase().trim()).filter(Boolean);
  const unique = new Set(emails);
  if (unique.size !== emails.length) {
    throw new Error("중복된 이메일이 있습니다. 각 참여자는 고유한 이메일을 사용해야 합니다.");
  }
  for (const email of emails) {
    if (!isValidEmail(email)) {
      throw new Error(`올바르지 않은 이메일: ${email}`);
    }
  }
}

function validateRoles(users: UserProfile[]): void {
  const admins = users.filter((u) => u.role === "admin");
  if (admins.length !== 1) {
    throw new Error("관리자는 1명만 등록할 수 있습니다.");
  }
  if (admins[0].email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
    throw new Error("관리자 이메일이 올바르지 않습니다.");
  }
  const owners = getActiveOwners(users);
  if (owners.length > 5) {
    throw new Error("소유자는 최대 5명까지 등록할 수 있습니다.");
  }
}

export async function writeAppSettings(settings: AppSettings): Promise<void> {
  const purged = purgeExpiredDeletions(settings);
  if (purged.users.length > MAX_USERS) {
    throw new Error(`최대 ${MAX_USERS}명까지 등록할 수 있습니다.`);
  }
  validateEmails(purged.users);
  validateRoles(purged.users);

  await mkdir(SETTINGS_DIR, { recursive: true });
  const payload: AppSettings = {
    ...purged,
    version: 2,
    adminEmail: purged.adminEmail.toLowerCase(),
    updatedAt: new Date().toISOString(),
  };
  await writeFile(SETTINGS_FILE, JSON.stringify(payload, null, 2), "utf-8");
}

export function findUserByEmail(
  settings: AppSettings,
  email: string
): UserProfile | undefined {
  const normalized = email.toLowerCase().trim();
  return settings.users.find(
    (u) => u.email.toLowerCase() === normalized && !u.deletedAt
  );
}

export async function registerOwnerAccount(
  name: string,
  email: string
): Promise<UserProfile> {
  const trimmedName = name.trim();
  const normalizedEmail = email.trim().toLowerCase();

  if (!trimmedName) {
    throw new Error("이름을 입력해 주세요.");
  }
  if (!normalizedEmail) {
    throw new Error("이메일을 입력해 주세요.");
  }
  if (!isValidEmail(normalizedEmail)) {
    throw new Error("올바른 이메일 형식으로 입력해 주세요.");
  }
  if (normalizedEmail === ADMIN_EMAIL.toLowerCase()) {
    throw new Error("관리자 이메일은 소유자로 등록할 수 없습니다.");
  }

  const settings = await readAppSettings();
  if (!settings.setupComplete) {
    throw new Error("관리자 설정이 완료된 후 소유자 등록이 가능합니다.");
  }

  const existing = settings.users.find(
    (u) => u.email.toLowerCase() === normalizedEmail
  );
  if (existing) {
    if (existing.deletedAt) {
      throw new Error(
        "이 이메일은 삭제 예정 계정입니다. 관리자에게 복구를 요청하세요."
      );
    }
    throw new Error("이미 등록된 이메일입니다. 로그인해 주세요.");
  }

  const activeOwners = getActiveOwners(settings.users);
  if (activeOwners.length >= MAX_OWNERS) {
    throw new Error(`소유자는 최대 ${MAX_OWNERS}명까지 등록할 수 있습니다.`);
  }

  const newId = `owner-${Date.now().toString(36)}`;
  const newOwner: UserProfile = {
    id: newId,
    name: trimmedName,
    email: normalizedEmail,
    role: "owner",
    storageConfigured: false,
    worksConfigured: false,
  };

  const updated: AppSettings = {
    ...settings,
    users: [...settings.users, newOwner],
    userWorks: {
      ...settings.userWorks,
      [newId]: createOwnerWorkSettings(activeOwners.length),
    },
  };

  await writeAppSettings(updated);
  return newOwner;
}
