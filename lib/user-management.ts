import type { AppSettings, UserProfile } from "@/lib/app-settings-types";
import { OWNER_DELETION_RECOVERY_DAYS } from "@/lib/app-settings-types";

export function isActiveUser(user: UserProfile): boolean {
  return !user.deletedAt;
}

export function isPendingDeletion(user: UserProfile): boolean {
  return !!user.deletedAt;
}

export function getRecoveryDeadline(deletedAt: string): Date {
  const deadline = new Date(deletedAt);
  deadline.setDate(deadline.getDate() + OWNER_DELETION_RECOVERY_DAYS);
  return deadline;
}

export function canRecoverUser(user: UserProfile, now = new Date()): boolean {
  if (!user.deletedAt) return false;
  return getRecoveryDeadline(user.deletedAt) > now;
}

export function getRecoveryDaysRemaining(
  deletedAt: string,
  now = new Date()
): number {
  const ms = getRecoveryDeadline(deletedAt).getTime() - now.getTime();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
}

export function softDeleteUser(user: UserProfile): UserProfile {
  return { ...user, deletedAt: new Date().toISOString() };
}

export function restoreUser(user: UserProfile): UserProfile {
  const { deletedAt: _removed, ...rest } = user;
  return rest;
}

export function getActiveOwners(users: UserProfile[]): UserProfile[] {
  return users.filter((u) => u.role === "owner" && isActiveUser(u));
}

export function getPendingDeletionOwners(users: UserProfile[]): UserProfile[] {
  return users.filter((u) => u.role === "owner" && isPendingDeletion(u));
}

export function purgeExpiredDeletions(settings: AppSettings): AppSettings {
  const now = new Date();
  const expiredIds = new Set(
    settings.users
      .filter((u) => u.deletedAt && !canRecoverUser(u, now))
      .map((u) => u.id)
  );

  if (expiredIds.size === 0) return settings;

  return {
    ...settings,
    users: settings.users.filter((u) => !expiredIds.has(u.id)),
    userWorks: Object.fromEntries(
      Object.entries(settings.userWorks).filter(([id]) => !expiredIds.has(id))
    ),
  };
}
