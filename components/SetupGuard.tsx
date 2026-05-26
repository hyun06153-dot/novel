"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { isSetupCompleteLocal } from "@/lib/app-settings-client";
import { isLoggedIn } from "@/lib/current-user";
import {
  getPostLoginPath,
  needsInitialSetup,
} from "@/lib/works-setup";
import { Skeleton } from "@/components/ui/skeleton";

const SETUP_PATHS = ["/setup", "/login", "/onboarding", "/works-setup"];

function isSetupPath(pathname: string): boolean {
  return SETUP_PATHS.some((p) => pathname.startsWith(p));
}

export function SetupGuard({ children }: { children: React.ReactNode }) {
  const { settings, loading, loggedIn, currentUser, isAdmin } = useApp();
  const router = useRouter();
  const pathname = usePathname();

  const setupDone =
    settings?.setupComplete === true || isSetupCompleteLocal();

  useEffect(() => {
    if (loading) return;

    if (!setupDone && !pathname.startsWith("/setup")) {
      router.replace("/setup");
      return;
    }

    if (
      !loggedIn &&
      !isLoggedIn() &&
      !pathname.startsWith("/login") &&
      !pathname.startsWith("/setup")
    ) {
      router.replace("/login");
      return;
    }

    if (!currentUser) return;

    if (
      pathname.startsWith("/works-setup") &&
      !currentUser.storageConfigured
    ) {
      router.replace("/onboarding");
      return;
    }

    if (
      needsInitialSetup(currentUser) &&
      !pathname.startsWith("/onboarding") &&
      !pathname.startsWith("/works-setup")
    ) {
      router.replace(getPostLoginPath(currentUser));
      return;
    }

    if (pathname === "/" && !isAdmin) {
      router.replace("/works");
    }
  }, [loading, setupDone, pathname, router, loggedIn, currentUser, isAdmin]);

  if (loading && !isSetupPath(pathname)) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-12">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  return <>{children}</>;
}
