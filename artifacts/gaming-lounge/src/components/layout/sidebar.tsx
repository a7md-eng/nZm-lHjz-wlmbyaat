import { useLocation } from "wouter";
import { Link } from "wouter";
import { useLanguage } from "../language-provider";
import { 
  LayoutDashboard, 
  Gamepad2, 
  CalendarClock, 
  MonitorPlay, 
  Package, 
  Users, 
  BarChart3, 
  Settings 
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/", icon: LayoutDashboard, labelKey: "nav.dashboard" },
  { href: "/sessions", icon: Gamepad2, labelKey: "nav.sessions" },
  { href: "/reservations", icon: CalendarClock, labelKey: "nav.reservations" },
  { href: "/devices", icon: MonitorPlay, labelKey: "nav.devices" },
  { href: "/products", icon: Package, labelKey: "nav.products" },
  { href: "/customers", icon: Users, labelKey: "nav.customers" },
  { href: "/stats", icon: BarChart3, labelKey: "nav.stats" },
  { href: "/settings", icon: Settings, labelKey: "nav.settings" },
];

export function Sidebar() {
  const [location] = useLocation();
  const { t } = useLanguage();

  return (
    <div className="w-64 border-r border-border bg-card flex flex-col h-full shrink-0">
      <div className="h-16 flex items-center px-6 border-b border-border">
        <h1 className="text-xl font-black text-primary flex items-center gap-2">
          <Gamepad2 className="w-6 h-6" />
          <span>Goval</span>
        </h1>
      </div>
      <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
        {navItems.map((item) => {
          const isActive = location === item.href || (item.href !== "/" && location.startsWith(item.href));
          return (
            <Link 
              key={item.href} 
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                isActive 
                  ? "bg-primary text-primary-foreground" 
                  : "text-muted-foreground hover:bg-secondary hover:text-foreground"
              )}
            >
              <item.icon className="w-5 h-5" />
              {t(item.labelKey)}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border">
        <div className="text-xs text-muted-foreground text-center">
          Goval POS v1.0.0
        </div>
      </div>
    </div>
  );
}
