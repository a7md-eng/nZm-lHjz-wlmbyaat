import { Sidebar } from "@/components/layout/sidebar";
import { useLanguage } from "@/components/language-provider";
import { useGetDashboardStats, useListDevices } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Gamepad2, Users, DollarSign, MonitorPlay } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export default function Dashboard() {
  const { t } = useLanguage();
  const { data: stats, isLoading: statsLoading } = useGetDashboardStats();
  const { data: devices, isLoading: devicesLoading } = useListDevices();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-500";
      case "active": return "bg-blue-500";
      case "ending_soon": return "bg-yellow-500";
      case "expired": return "bg-red-500";
      case "reserved": return "bg-orange-500";
      case "paused": return "bg-slate-500";
      default: return "bg-slate-500";
    }
  };

  return (
    <div className="flex flex-col h-full w-full p-6 space-y-6 overflow-hidden">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">{t("dashboard.title")}</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 shrink-0">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("dashboard.todayRevenue")}
            </CardTitle>
            <DollarSign className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-24" /> : (
              <div className="text-2xl font-bold">{stats?.dailyRevenue.toLocaleString()} SYP</div>
            )}
          </CardContent>
        </Card>
        
        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("dashboard.activeSessions")}
            </CardTitle>
            <Gamepad2 className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold">{stats?.activeSessions}</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {t("dashboard.availableDevices")}
            </CardTitle>
            <MonitorPlay className="w-4 h-4 text-green-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold">{stats?.availableDevices} / {stats?.totalDevices}</div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Customers Today
            </CardTitle>
            <Users className="w-4 h-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            {statsLoading ? <Skeleton className="h-8 w-16" /> : (
              <div className="text-2xl font-bold">{stats?.todaySessions}</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="flex-1 flex flex-col min-h-0 bg-card border-border shadow-sm overflow-hidden">
        <CardHeader className="border-b border-border py-4 px-6 shrink-0">
          <CardTitle>Resource Scheduler</CardTitle>
        </CardHeader>
        <CardContent className="p-0 overflow-y-auto flex-1">
          {devicesLoading ? (
            <div className="p-6 space-y-4">
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
          ) : (
            <div className="divide-y divide-border">
              {devices?.map((device) => (
                <div key={device.id} className="flex items-stretch h-16 hover:bg-secondary/50 transition-colors">
                  <div className="w-48 border-r border-border flex items-center px-4 shrink-0 bg-card z-10">
                    <div>
                      <div className="font-bold text-foreground">{device.name}</div>
                      <div className="text-xs text-muted-foreground">{device.category}</div>
                    </div>
                  </div>
                  <div className="flex-1 relative bg-secondary/20 flex items-center px-4">
                    <div className="flex items-center gap-3">
                      <div className={cn("w-3 h-3 rounded-full", getStatusColor(device.status))} />
                      <span className="text-sm font-medium">{t(`device.status.${device.status}`)}</span>
                    </div>
                  </div>
                </div>
              ))}
              {(!devices || devices.length === 0) && (
                <div className="p-8 text-center text-muted-foreground">
                  No devices configured.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
