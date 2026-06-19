import { useLanguage } from "@/components/language-provider";
import { useGetSettings } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function SettingsPage() {
  const { t } = useLanguage();
  const { data: settings, isLoading } = useGetSettings();

  return (
    <div className="p-6 space-y-6 h-full flex flex-col">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">{t("nav.settings")}</h1>
      </div>

      <Card className="bg-card border-border shadow-sm max-w-2xl">
        <CardHeader className="border-b border-border py-4 px-6">
          <CardTitle>System Configuration</CardTitle>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold mb-2">Currency</h3>
                <div className="text-muted-foreground bg-secondary/50 p-3 rounded-md">{settings?.currency}</div>
              </div>
              
              <div>
                <h3 className="font-semibold mb-2">Language Preference</h3>
                <div className="text-muted-foreground bg-secondary/50 p-3 rounded-md">{settings?.language}</div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Partial Payment Config</h3>
                <div className="text-muted-foreground bg-secondary/50 p-3 rounded-md">
                  {settings?.enablePartialPayment ? "Enabled" : "Disabled"}
                </div>
              </div>

              <div>
                <h3 className="font-semibold mb-2">Notification Triggers</h3>
                <div className="text-muted-foreground bg-secondary/50 p-3 rounded-md">
                  {settings?.notifyAt10Min && "10m "}
                  {settings?.notifyAt5Min && "5m "}
                  {settings?.notifyAt1Min && "1m"}
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
