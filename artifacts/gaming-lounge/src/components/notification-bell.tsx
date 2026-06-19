import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSessionNotifications } from "@/hooks/use-session-notifications";

export function NotificationBell() {
  useSessionNotifications();

  return (
    <Button variant="ghost" size="icon" title="الإشعارات">
      <Bell className="h-5 w-5 text-muted-foreground" />
    </Button>
  );
}
