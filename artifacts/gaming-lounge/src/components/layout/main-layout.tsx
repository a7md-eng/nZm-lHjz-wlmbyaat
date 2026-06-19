import { Sidebar } from "./sidebar";
import { ReactNode } from "react";
import { NotificationBell } from "@/components/notification-bell";

export function MainLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 shrink-0 bg-card">
          <div className="flex items-center gap-4" />
          <div className="flex items-center gap-4">
            <NotificationBell />
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
