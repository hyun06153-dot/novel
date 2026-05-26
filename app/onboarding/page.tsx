import { Header } from "@/components/Header";
import { OnboardingPage } from "@/components/OnboardingPage";
import { SetupGuard } from "@/components/SetupGuard";

export default function OnboardingRoute() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-muted/20">
        <SetupGuard>
          <OnboardingPage />
        </SetupGuard>
      </main>
    </>
  );
}
