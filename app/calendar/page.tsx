import { Header } from "@/components/Header";
import { CalendarPage } from "@/components/CalendarPage";

export default function CalendarRoute() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-gradient-to-b from-orange-50/80 via-background to-background dark:from-orange-950/20">
        <CalendarPage />
      </main>
    </>
  );
}
