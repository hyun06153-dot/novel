const SESSION_KEY = "writer-diary:current-user-id";
const EMAIL_KEY = "writer-diary:current-user-email";
const IMPERSONATION_ADMIN_KEY = "writer-diary:impersonation-admin-id";

let currentUserId = "admin";

export function getCurrentUserId(): string {
  if (typeof window !== "undefined") {
    const stored = sessionStorage.getItem(SESSION_KEY);
    if (stored) return stored;
  }
  return currentUserId;
}

export function getCurrentUserEmail(): string | null {
  if (typeof window !== "undefined") {
    return sessionStorage.getItem(EMAIL_KEY);
  }
  return null;
}

export function setCurrentUserId(userId: string, email?: string): void {
  currentUserId = userId;
  if (typeof window !== "undefined") {
    sessionStorage.setItem(SESSION_KEY, userId);
    if (email) {
      sessionStorage.setItem(EMAIL_KEY, email.toLowerCase());
    }
  }
}

export function clearCurrentUserId(): void {
  currentUserId = "admin";
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(EMAIL_KEY);
    sessionStorage.removeItem(IMPERSONATION_ADMIN_KEY);
  }
}

export function isLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return !!sessionStorage.getItem(SESSION_KEY);
}

export function getImpersonationAdminId(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(IMPERSONATION_ADMIN_KEY);
}

export function isImpersonating(): boolean {
  return !!getImpersonationAdminId();
}

export function startImpersonation(
  adminId: string,
  ownerId: string,
  ownerEmail: string
): void {
  if (typeof window !== "undefined") {
    sessionStorage.setItem(IMPERSONATION_ADMIN_KEY, adminId);
  }
  setCurrentUserId(ownerId, ownerEmail);
}

export function endImpersonation(adminId: string, adminEmail: string): void {
  if (typeof window !== "undefined") {
    sessionStorage.removeItem(IMPERSONATION_ADMIN_KEY);
  }
  setCurrentUserId(adminId, adminEmail);
}
