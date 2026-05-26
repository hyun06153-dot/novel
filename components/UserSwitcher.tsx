"use client";

import { useApp } from "@/components/AppProvider";
import { Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function UserSwitcher({ compact = false }: { compact?: boolean }) {
  const { settings, currentUser, setCurrentUser, loading } = useApp();

  if (loading || !settings?.setupComplete || !settings.users.length) {
    return null;
  }

  if (compact) {
    return (
      <div className="flex flex-wrap items-center gap-1">
        {settings.users.map((u) => (
          <Button
            key={u.id}
            type="button"
            size="xs"
            variant={currentUser?.id === u.id ? "default" : "outline"}
            onClick={() => setCurrentUser(u)}
          >
            {u.name}
            {u.role === "owner" && (
              <Badge variant="secondary" className="ml-1 px-1 text-[10px]">
                소유자
              </Badge>
            )}
          </Button>
        ))}
      </div>
    );
  }

  return (
    <Card className="border-orange-200/60 bg-orange-50/50 dark:border-orange-900/40 dark:bg-orange-950/20">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-base">
          <Users className="size-4 text-primary" />
          누가 쓰고 있나요?
        </CardTitle>
        <CardDescription>
          최대 6명(소유자 포함). 선택한 사람의 원고만 이 브라우저에 저장됩니다.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-2">
        {settings.users.map((u) => (
          <Button
            key={u.id}
            type="button"
            variant={currentUser?.id === u.id ? "default" : "outline"}
            onClick={() => setCurrentUser(u)}
          >
            {u.name}
            {u.role === "owner" ? " · 소유자" : ""}
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}
