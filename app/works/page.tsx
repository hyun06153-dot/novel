import { Header } from "@/components/Header";
import { OwnerWorksPage } from "@/components/OwnerWorksPage";
import { SetupGuard } from "@/components/SetupGuard";

export default function WorksRoute() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gradient-to-b from-orange-50/80 via-background to-background dark:from-orange-950/20">
        <SetupGuard>
          <OwnerWorksPage />
        </SetupGuard>
      </main>
    </>
  );
}
