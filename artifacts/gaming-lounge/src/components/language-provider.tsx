import React, { createContext, useContext, useEffect, useState } from "react";

type Language = "ar" | "en";

type LanguageProviderState = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
};

const translations: Record<Language, Record<string, string>> = {
  en: {
    "nav.dashboard": "Dashboard",
    "nav.sessions": "Sessions",
    "nav.reservations": "Reservations",
    "nav.devices": "Devices",
    "nav.products": "Inventory",
    "nav.customers": "Customers",
    "nav.stats": "Statistics",
    "nav.settings": "Settings",
    "dashboard.title": "Mission Control",
    "dashboard.activeSessions": "Active Sessions",
    "dashboard.todayRevenue": "Today's Revenue",
    "dashboard.availableDevices": "Available",
    "device.status.available": "Available",
    "device.status.active": "Active",
    "device.status.ending_soon": "Ending Soon",
    "device.status.expired": "Expired",
    "device.status.reserved": "Reserved",
    "device.status.paused": "Paused",
    "general.loading": "Loading...",
    "general.save": "Save",
    "general.cancel": "Cancel",
  },
  ar: {
    "nav.dashboard": "لوحة القيادة",
    "nav.sessions": "الجلسات",
    "nav.reservations": "الحجوزات",
    "nav.devices": "الأجهزة",
    "nav.products": "المخزون",
    "nav.customers": "العملاء",
    "nav.stats": "الإحصائيات",
    "nav.settings": "الإعدادات",
    "dashboard.title": "مركز التحكم",
    "dashboard.activeSessions": "الجلسات النشطة",
    "dashboard.todayRevenue": "إيرادات اليوم",
    "dashboard.availableDevices": "المتاح",
    "device.status.available": "متاح",
    "device.status.active": "نشط",
    "device.status.ending_soon": "ينتهي قريباً",
    "device.status.expired": "منتهي",
    "device.status.reserved": "محجوز",
    "device.status.paused": "مؤقت",
    "general.loading": "جاري التحميل...",
    "general.save": "حفظ",
    "general.cancel": "إلغاء",
  }
};

const LanguageProviderContext = createContext<LanguageProviderState | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("ui-language");
    return (saved as Language) || "ar";
  });

  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute("dir", language === "ar" ? "rtl" : "ltr");
    root.setAttribute("lang", language);
  }, [language]);

  const setLanguage = (lang: Language) => {
    localStorage.setItem("ui-language", lang);
    setLanguageState(lang);
  };

  const t = (key: string): string => {
    return translations[language][key] || key;
  };

  return (
    <LanguageProviderContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageProviderContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageProviderContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
};
