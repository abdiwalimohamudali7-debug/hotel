import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'xamar_lang_v1';
const APP_SETTINGS_KEY = 'xamar_app_settings_v1';

const TRANSLATIONS = {
  so: {
    brand: 'XamarHotel',
    settingsTitle: 'Settings-ka App-ka, Xogtaada & Caawinta Martida',
    customerInfo: 'Xogtaada Marti (Customer Info)',
    appPrefs: 'Doorashooyinka App-ka & Qolkaaga',
    themeLabel: 'Muqaalka App-ka',
    languageLabel: 'Luqadda App-ka',
    logout: 'Ka Bax App-ka',
    confirmLogoutTitle: 'Xaqiiji Ka Bixidda',
    confirmLogoutBody: 'Ma hubtaa inaad ka baxdo akoonkaaga ee XamarHotel?',
    stay: 'Joog',
    yesLogout: 'Haa, Ka Bax',
    customerHelp: 'Caawinta Martida (Customer Help)',
    searchHelp: 'Raadi caawin...',
    send: 'Dir',
    clearCache: 'Nadiifi',
    printInfo: 'Daabac Xogta',
    room: 'Qolka',
    email: 'Email',
    session: 'Gelidda',
    langChanged: 'Luqadda app-ka waxaa loo beddelay Af-Soomaali.',
    authRoomCalendar: 'Jadwalka qolalka & boosaska ee tooska ah',
    authAccountProtection: 'Ilaalinta akoonka ee username & password',
    authAnalyticsTracking: 'Falanqeyn degdeg ah & la-socodka EVC Plus',
  },
  en: {
    brand: 'XamarHotel',
    settingsTitle: 'App Settings, Your Profile & Customer Care',
    customerInfo: 'Customer Info',
    appPrefs: 'App & Room Preferences',
    themeLabel: 'App Appearance',
    languageLabel: 'App Language',
    logout: 'Logout',
    confirmLogoutTitle: 'Confirm Logout',
    confirmLogoutBody: 'Are you sure you want to log out of XamarHotel?',
    stay: 'Stay',
    yesLogout: 'Yes, Logout',
    customerHelp: 'Customer Help',
    searchHelp: 'Search help...',
    send: 'Send',
    clearCache: 'Clear',
    printInfo: 'Print Info',
    room: 'Room',
    email: 'Email',
    session: 'Session',
    langChanged: 'App language switched to English.',
    authRoomCalendar: 'Real-time room & booking calendar',
    authAccountProtection: 'Username & password account protection',
    authAnalyticsTracking: 'Fast analytics & EVC Plus tracking',
  },
  ar: {
    brand: 'فندق خمر',
    settingsTitle: 'إعدادات التطبيق وبياناتك ومساعدة الضيف',
    customerInfo: 'بيانات الضيف',
    appPrefs: 'تفضيلات التطبيق والغرفة',
    themeLabel: 'مظهر التطبيق',
    languageLabel: 'لغة التطبيق',
    logout: 'تسجيل الخروج',
    confirmLogoutTitle: 'تأكيد الخروج',
    confirmLogoutBody: 'هل أنت متأكد من تسجيل الخروج من نظام فندق خمر؟',
    stay: 'بقاء',
    yesLogout: 'نعم، خروج',
    customerHelp: 'مساعدة الضيوف',
    searchHelp: 'ابحث عن مساعدة...',
    send: 'إرسال',
    clearCache: 'مسح',
    printInfo: 'طباعة البيانات',
    room: 'الغرفة',
    email: 'البريد الإلكتروني',
    session: 'الدخول',
    langChanged: 'تم تغيير لغة التطبيق إلى العربية تلقائياً.',
    authRoomCalendar: 'تقويم الغرف والحجوزات المباشر',
    authAccountProtection: 'حماية الحساب باسم المستخدم وكلمة المرور',
    authAnalyticsTracking: 'تحليلات سريعة وتتبع EVC Plus',
  },
};

const LanguageContext = createContext(null);

function readInitialLang() {
  try {
    const direct = localStorage.getItem(STORAGE_KEY);
    if (direct && TRANSLATIONS[direct]) return direct;

    const rawApp = localStorage.getItem(APP_SETTINGS_KEY);
    if (rawApp) {
      const parsed = JSON.parse(rawApp);
      if (parsed?.language && TRANSLATIONS[parsed.language]) return parsed.language;
    }
  } catch {
    // ignore storage errors
  }
  return 'so';
}

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(readInitialLang);

  const dir = language === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, language);
      const rawApp = localStorage.getItem(APP_SETTINGS_KEY);
      const parsed = rawApp ? JSON.parse(rawApp) : {};
      localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify({ ...parsed, language }));
    } catch {
      // ignore storage errors
    }

    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
      document.documentElement.dir = dir;
    }
  }, [language, dir]);

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      dir,
      t: (key) => TRANSLATIONS[language]?.[key] ?? TRANSLATIONS.so[key] ?? key,
    }),
    [language, dir]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    return {
      language: 'so',
      setLanguage: () => {},
      dir: 'ltr',
      t: (key) => TRANSLATIONS.so[key] ?? key,
    };
  }
  return ctx;
}