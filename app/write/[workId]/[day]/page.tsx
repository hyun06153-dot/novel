import { Header } from "@/components/Header";
import { WritingPage } from "@/components/WritingPage";
import { SetupGuard } from "@/components/SetupGuard";

export default function WriteRoute() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gradient-to-b from-orange-50/80 via-background to-background dark:from-orange-950/20">
        <SetupGuard>
          <WritingPage />
        </SetupGuard>
      </main>
    </>
  );
}
