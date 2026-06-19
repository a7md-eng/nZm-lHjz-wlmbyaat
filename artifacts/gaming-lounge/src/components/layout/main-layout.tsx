import { Sidebar } from "./sidebar";
import { ReactNode } from "react";
import { useLanguage } from "../language-provider";
import { Button } from "@/components/ui/button";
import { Globe, Moon, Sun } from "lucide-react";
import { useTheme } from "../theme-provider";

export function MainLayout({ children }: { children: ReactNode }) {
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border flex items-center justify-between px-6 shrink-0 bg-card">
          <div className="flex items-center gap-4">
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              onClick={() => setLanguage(language === "ar" ? "en" : "ar")}
              className="font-bold"
            >
              <Globe className="mr-2 h-4 w-4" />
              {language === "ar" ? "English" : "عربي"}
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
