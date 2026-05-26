import { Header } from "@/components/Header";
import { WorksSetupPage } from "@/components/WorksSetupPage";
import { SetupGuard } from "@/components/SetupGuard";

export default function WorksSetupRoute() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-muted/20">
        <SetupGuard>
          <WorksSetupPage />
        </SetupGuard>
      </main>
    </>
  );
}
