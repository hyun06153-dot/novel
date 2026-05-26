import { SetupRedirect } from "@/components/SetupRedirect";
import { SetupWizard } from "@/components/SetupWizard";

export default function SetupPage() {
  return (
    <main className="flex-1 bg-gradient-to-b from-orange-50/80 via-background to-background dark:from-orange-950/20">
      <SetupRedirect>
        <SetupWizard />
      </SetupRedirect>
    </main>
  );
}
