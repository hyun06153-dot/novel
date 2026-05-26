"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  fetchAppSettings,
  readCachedAppSettings,
} from "@/lib/app-settings-client";
import {
  setCurrentUserId,
  getCurrentUserId,
  isLoggedIn,
  clearCurrentUserId,
  getImpersonationAdminId,
  isImpersonating,
  startImpersonation,
  endImpersonation,
} from "@/lib/current-user";
import type { AppSettings } from "@/lib/app-settings-types";
import type { UserProfile } from "@/lib/app-settings-types";
import { getConfiguredWorks } from "@/lib/works-config";
import { isActiveUser } from "@/lib/user-management";
import type { Work } from "@/lib/types";

type AppContextValue = {
  settings: AppSettings | null;
  loading: boolean;
  refreshSettings: () => Promise<void>;
  works: Work[];
  currentUser: UserProfile | null;
  setCurrentUser: (user: UserProfile) => void;
  logout: () => void;
  isAdmin: boolean;
  isOwner: boolean;
  loggedIn: boolean;
  isImpersonating: boolean;
  impersonateOwner: (owner: UserProfile) => void;
  exitImpersonation: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentUserId, setCurrentUserIdState] = useState("admin");
  const [loggedIn, setLoggedIn] = useState(false);
  const [impersonating, setImpersonating] = useState(false);

  const refreshSettings = useCallback(async () => {
    const data = await fetchAppSettings();
    setSettings(data);
    const storedId = getCurrentUserId();
    const user = data.users.find((u) => u.id === storedId);
    if (!user || !isActiveUser(user)) {
      const adminId = getImpersonationAdminId();
      if (adminId) {
        const admin = data.users.find((u) => u.id === adminId);
        if (admin) {
          endImpersonation(admin.id, admin.email);
          setCurrentUserIdState(admin.id);
          setImpersonating(false);
          setLoggedIn(true);
          return;
        }
      }
      if (isLoggedIn()) {
        clearCurrentUserId();
        setLoggedIn(false);
        setCurrentUserIdState("");
        setImpersonating(false);
      }
    } else {
      setCurrentUserIdState(storedId);
      setLoggedIn(true);
      setImpersonating(isImpersonating());
    }
  }, []);

  useEffect(() => {
    const cached = readCachedAppSettings();
    if (cached) setSettings(cached);
    setLoggedIn(isLoggedIn());
    setCurrentUserIdState(getCurrentUserId());
    setImpersonating(isImpersonating());
    refreshSettings().finally(() => setLoading(false));
  }, [refreshSettings]);

  const currentUser = useMemo(
    () => settings?.users.find((u) => u.id === currentUserId) ?? null,
    [settings, currentUserId]
  );

  const setCurrentUser = useCallback((user: UserProfile) => {
    setCurrentUserId(user.id, user.email);
    setCurrentUserIdState(user.id);
    setLoggedIn(true);
    setImpersonating(false);
  }, []);

  const logout = useCallback(() => {
    clearCurrentUserId();
    setLoggedIn(false);
    setCurrentUserIdState("");
    setImpersonating(false);
  }, []);

  const impersonateOwner = useCallback(
    (owner: UserProfile) => {
      const admin = settings?.users.find((u) => u.role === "admin");
      if (!admin) return;
      startImpersonation(admin.id, owner.id, owner.email);
      setCurrentUserIdState(owner.id);
      setImpersonating(true);
    },
    [settings]
  );

  const exitImpersonationFn = useCallback(() => {
    const adminId = getImpersonationAdminId();
    const admin = settings?.users.find((u) => u.id === adminId);
    if (!admin) return;
    endImpersonation(admin.id, admin.email);
    setCurrentUserIdState(admin.id);
    setImpersonating(false);
  }, [settings]);

  const effectiveIsAdmin = impersonating
    ? false
    : currentUser?.role === "admin";

  const works = useMemo(
    () => getConfiguredWorks(settings, currentUser),
    [settings, currentUser]
  );

  const value = useMemo(
    () => ({
      settings,
      loading,
      refreshSettings,
      works,
      currentUser,
      setCurrentUser,
      logout,
      isAdmin: effectiveIsAdmin,
      isOwner: currentUser?.role === "owner",
      loggedIn,
      isImpersonating: impersonating,
      impersonateOwner,
      exitImpersonation: exitImpersonationFn,
    }),
    [
      settings,
      loading,
      refreshSettings,
      works,
      currentUser,
      setCurrentUser,
      logout,
      effectiveIsAdmin,
      loggedIn,
      impersonating,
      impersonateOwner,
      exitImpersonationFn,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
