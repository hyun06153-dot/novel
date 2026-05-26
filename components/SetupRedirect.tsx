"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { isSetupCompleteLocal } from "@/lib/app-settings-client";

/** 이미 설정을 마친 소유자가 /setup 에 다시 오면 대시보드로 보냄 */
export function SetupRedirect({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { settings, loading } = useApp();

  useEffect(() => {
    if (loading) return;
    if (settings?.setupComplete || isSetupCompleteLocal()) {
      router.replace("/login");
    }
  }, [loading, settings?.setupComplete, router]);

  if (!loading && (settings?.setupComplete || isSetupCompleteLocal())) {
    return null;
  }

  return <>{children}</>;
}
