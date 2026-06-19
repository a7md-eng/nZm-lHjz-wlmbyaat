import { useLanguage } from "@/components/language-provider";
import { useGetDashboardStats, useGetDeviceStats, useGetRevenueStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function Stats() {
  const { t } = useLanguage();
  const { data: dashStats, isLoading: dashLoading } = useGetDashboardStats();
  const { data: revStats, isLoading: revLoading } = useGetRevenueStats();
  const { data: devStats, isLoading: devLoading } = useGetDeviceStats();

  return (
    <div className="p-6 space-y-6 h-full overflow-y-auto">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">{t("nav.stats")}</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle>Revenue Overview</CardTitle>
          </CardHeader>
          <CardContent>
            {revLoading ? <Skeleton className="h-[300px] w-full" /> : (
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={revStats}>
                    <XAxis dataKey="label" stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#888888" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip cursor={{fill: 'transparent'}} />
                    <Bar dataKey="revenue" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border shadow-sm">
          <CardHeader>
            <CardTitle>Device Utilization</CardTitle>
          </CardHeader>
          <CardContent>
            {devLoading ? <Skeleton className="h-[300px] w-full" /> : (
              <div className="space-y-4">
                {devStats?.map(ds => (
                  <div key={ds.deviceId} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-medium">{ds.deviceName}</span>
                      <span>{ds.utilizationRate.toFixed(1)}%</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${ds.utilizationRate}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
