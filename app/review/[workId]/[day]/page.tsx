import { Header } from "@/components/Header";
import { ReviewPage } from "@/components/ReviewPage";
import { SetupGuard } from "@/components/SetupGuard";

export default function ReviewRoute() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gradient-to-b from-orange-50/80 via-background to-background dark:from-orange-950/20">
        <SetupGuard>
          <ReviewPage />
        </SetupGuard>
      </main>
    </>
  );
}
