import { useLanguage } from "@/components/language-provider";
import { useTheme } from "@/components/theme-provider";
import {
  useGetSettings,
  useUpdateSettings,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Moon, Sun, Monitor, Globe, Bell, DollarSign } from "lucide-react";
import { toast } from "sonner";
import { useState, useEffect } from "react";

export default function SettingsPage() {
  const { language, setLanguage } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { data: settings, isLoading } = useGetSettings();
  const updateSettings = useUpdateSettings();

  const [currency, setCurrency] = useState("SYP");
  const [notify10, setNotify10] = useState(true);
  const [notify5, setNotify5] = useState(true);
  const [notify1, setNotify1] = useState(true);
  const [enablePartial, setEnablePartial] = useState(false);

  useEffect(() => {
    if (settings) {
      setCurrency(settings.currency ?? "SYP");
      setNotify10(settings.notifyAt10Min ?? true);
      setNotify5(settings.notifyAt5Min ?? true);
      setNotify1(settings.notifyAt1Min ?? true);
      setEnablePartial(settings.enablePartialPayment ?? false);
    }
  }, [settings]);

  const handleSave = () => {
    updateSettings.mutate(
      {
        data: {
          currency,
          language,
          notifyAt10Min: notify10,
          notifyAt5Min: notify5,
          notifyAt1Min: notify1,
          enablePartialPayment: enablePartial,
        },
      },
      {
        onSuccess: () => toast.success("تم حفظ الإعدادات بنجاح"),
        onError: () => toast.error("فشل حفظ الإعدادات"),
      }
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-foreground tracking-tight">
          الإعدادات
        </h1>
        <Button onClick={handleSave} disabled={updateSettings.isPending}>
          {updateSettings.isPending ? "جاري الحفظ..." : "حفظ الإعدادات"}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      ) : (
        <div className="space-y-6">
          {/* المظهر واللغة */}
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border py-4 px-6">
              <CardTitle className="flex items-center gap-2">
                <Monitor className="w-5 h-5" />
                المظهر واللغة
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              {/* الثيم */}
              <div className="space-y-3">
                <Label className="text-base font-semibold">مظهر التطبيق</Label>
                <div className="flex gap-3">
                  <Button
                    variant={theme === "dark" ? "default" : "outline"}
                    className="flex-1 gap-2"
                    onClick={() => setTheme("dark")}
                  >
                    <Moon className="w-4 h-4" />
                    داكن
                  </Button>
                  <Button
                    variant={theme === "light" ? "default" : "outline"}
                    className="flex-1 gap-2"
                    onClick={() => setTheme("light")}
                  >
                    <Sun className="w-4 h-4" />
                    فاتح
                  </Button>
                  <Button
                    variant={theme === "system" ? "default" : "outline"}
                    className="flex-1 gap-2"
                    onClick={() => setTheme("system")}
                  >
                    <Monitor className="w-4 h-4" />
                    تلقائي
                  </Button>
                </div>
              </div>

              <Separator />

              {/* اللغة */}
              <div className="space-y-3">
                <Label className="text-base font-semibold flex items-center gap-2">
                  <Globe className="w-4 h-4" />
                  لغة الواجهة
                </Label>
                <div className="flex gap-3">
                  <Button
                    variant={language === "ar" ? "default" : "outline"}
                    className="flex-1"
                    onClick={() => setLanguage("ar")}
                  >
                    عربي
                  </Button>
                  <Button
                    variant={language === "en" ? "default" : "outline"}
                    className="flex-1"
                    onClick={() => setLanguage("en")}
                  >
                    English
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* الإشعارات */}
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border py-4 px-6">
              <CardTitle className="flex items-center gap-2">
                <Bell className="w-5 h-5" />
                إشعارات انتهاء الجلسة
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-muted-foreground">
                سيتم إصدار تنبيه صوتي وبصري قبل انتهاء الجلسة في المواقيت
                التالية:
              </p>
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div>
                    <div className="font-semibold">قبل 10 دقائق</div>
                    <div className="text-sm text-muted-foreground">
                      تنبيه مبكر — نبضتان
                    </div>
                  </div>
                  <Switch checked={notify10} onCheckedChange={setNotify10} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div>
                    <div className="font-semibold">قبل 5 دقائق</div>
                    <div className="text-sm text-muted-foreground">
                      تنبيه متوسط — ثلاث نبضات
                    </div>
                  </div>
                  <Switch checked={notify5} onCheckedChange={setNotify5} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border p-4">
                  <div>
                    <div className="font-semibold">قبل دقيقة واحدة</div>
                    <div className="text-sm text-muted-foreground">
                      تنبيه عاجل — خمس نبضات متكررة
                    </div>
                  </div>
                  <Switch checked={notify1} onCheckedChange={setNotify1} />
                </div>
                <div className="flex items-center justify-between rounded-lg border border-border bg-red-500/5 border-red-500/20 p-4">
                  <div>
                    <div className="font-semibold text-red-400">
                      عند انتهاء الجلسة
                    </div>
                    <div className="text-sm text-muted-foreground">
                      تنبيه انتهاء — دائم
                    </div>
                  </div>
                  <Switch checked disabled />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* العملة والفواتير */}
          <Card className="bg-card border-border shadow-sm">
            <CardHeader className="border-b border-border py-4 px-6">
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="w-5 h-5" />
                العملة والمدفوعات
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <Label className="text-base font-semibold">العملة</Label>
                <Select value={currency} onValueChange={setCurrency}>
                  <SelectTrigger className="w-full max-w-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SYP">ليرة سورية — SYP</SelectItem>
                    <SelectItem value="USD">دولار أمريكي — USD</SelectItem>
                    <SelectItem value="EUR">يورو — EUR</SelectItem>
                    <SelectItem value="SAR">ريال سعودي — SAR</SelectItem>
                    <SelectItem value="TRY">ليرة تركية — TRY</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">الدفع الجزئي</div>
                  <div className="text-sm text-muted-foreground">
                    السماح بدفع جزء من المبلغ عند إغلاق الجلسة
                  </div>
                </div>
                <Switch
                  checked={enablePartial}
                  onCheckedChange={setEnablePartial}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
