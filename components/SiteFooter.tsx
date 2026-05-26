import Link from "next/link";
import { Separator } from "@/components/ui/separator";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t bg-muted/30">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <p className="text-xs text-muted-foreground">
          작가 되기 습관 만들기 · 웹 브라우저 집필 습관 · 설치 불필요
        </p>
        <p className="text-xs text-muted-foreground">
          월~금 · 로그라인 + 메인글 3,000~5,000자 ·{" "}
          <Link href="/calendar" className="font-medium text-primary hover:underline">
            100일 캘린더
          </Link>
        </p>
      </div>
      <Separator />
    </footer>
  );
}
