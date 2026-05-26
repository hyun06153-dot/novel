import { Header } from "@/components/Header";
import { SettingsPage } from "@/components/SettingsPage";

export default function SettingsRoute() {
  return (
    <>
      <Header />
      <main className="flex-1 bg-muted/20">
        <SettingsPage />
      </main>
    </>
  );
}
