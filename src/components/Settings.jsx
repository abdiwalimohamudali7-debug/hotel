import React, { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  LogOut,
  UserCheck,
  LifeBuoy,
  PhoneCall,
  Building2,
  CheckCircle2,
  Search,
  Printer,
  Copy,
  AlertTriangle,
  X,
  Send,
  BedDouble,
  SlidersHorizontal,
  Moon,
  Sun,
  Globe,
  Database,
  Trash2,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const APP_SETTINGS_KEY = 'xamar_app_settings_v1';
const CUSTOMER_TICKETS_KEY = 'xamar_customer_help_requests_v1';

const CUSTOMER_HELP_TOPICS = {
  so: [
    {
      id: 'room-service',
      category: 'Room Service',
      title: 'Dalabka Cuntada & Cabitaanka Qolka',
      summary:
        'Waxaad dalban kartaa quraac, qado, casho, ama biyo dheeraad ah adigoo ku sheegaya lambarka qolkaaga.',
      contact: 'Guest Desk Ext. 101',
    },
    {
      id: 'maintenance',
      category: 'Hagaajin Qol',
      title: 'AC, Koronto, Biyo ama Furaha Qolka',
      summary:
        'Haddii qolkaagu u baahan yahay hagaajin ama nadiifin degdeg ah, dir fariin caawin si loo soo hagaajiyo.',
      contact: 'Care Line Ext. 102',
    },
    {
      id: 'transfer',
      category: 'Safar',
      title: 'Airport Pickup & Gaadiidka Martida',
      summary:
        'Waxaad codsan kartaa gaari ku geeya garoonka diyaaradaha ama ku qaada wakhtiga check-out-ka.',
      contact: 'Concierge Ext. 105',
    },
    {
      id: 'billing',
      category: 'Rasiidh & Lacag',
      title: 'Hubinta Rasiidhka, Habeennada & Hadhaaga',
      summary:
        'Waxaad weydiisan kartaa faahfaahinta biilkaaga, EVC Plus / Zaad / Sahal / Card, ama beddelidda waqtiga bixitaanka.',
      contact: 'Billing Desk Ext. 108',
    },
  ],
  en: [
    {
      id: 'room-service',
      category: 'Room Service',
      title: 'Food & Beverage Room Delivery',
      summary:
        'Order breakfast, lunch, dinner, or extra bottled water directly using your room number.',
      contact: 'Guest Desk Ext. 101',
    },
    {
      id: 'maintenance',
      category: 'Room Fix',
      title: 'AC, Power, Water or Room Key',
      summary:
        'If your room needs urgent maintenance or cleaning, send a care request for immediate dispatch.',
      contact: 'Care Line Ext. 102',
    },
    {
      id: 'transfer',
      category: 'Travel',
      title: 'Airport Pickup & Guest Transfers',
      summary:
        'Request airport drop-off or pickup aligned with your check-in and check-out schedule.',
      contact: 'Concierge Ext. 105',
    },
    {
      id: 'billing',
      category: 'Billing',
      title: 'Receipts, Nights & Remaining Balance',
      summary:
        'Check your invoice details, EVC Plus / Zaad / Sahal / Card payments, or checkout extensions.',
      contact: 'Billing Desk Ext. 108',
    },
  ],
  ar: [
    {
      id: 'room-service',
      category: 'خدمة الغرف',
      title: 'طلب الطعام والمشروبات إلى الغرفة',
      summary:
        'يمكنك طلب الإفطار أو الغداء أو العشاء أو المياه الإضافية مع ذكر رقم غرفتك.',
      contact: 'Guest Desk Ext. 101',
    },
    {
      id: 'maintenance',
      category: 'صيانة الغرفة',
      title: 'التكييف أو الكهرباء أو الماء أو المفتاح',
      summary:
        'إذا احتاجت غرفتك إلى إصلاح أو تنظيف سريع، أرسل طلب مساعدة للمعالجة الفورية.',
      contact: 'Care Line Ext. 102',
    },
    {
      id: 'transfer',
      category: 'النقل',
      title: 'التوصيل من وإلى المطار',
      summary:
        'اطلب خدمة النقل للمطار بما يتناسب مع موعد الدخول أو المغادرة.',
      contact: 'Concierge Ext. 105',
    },
    {
      id: 'billing',
      category: 'الفواتير',
      title: 'الإيصالات والليالي والرصيد المتبقي',
      summary:
        'راجع تفاصيل فاتورتك وطرق الدفع أو تمديد موعد المغادرة.',
      contact: 'Billing Desk Ext. 108',
    },
  ],
};

const PREF_LABELS = {
  so: {
    dailyHousekeeping: {
      label: 'Nadiifinta Maalinlaha ah ee Qolka',
      desc: 'U oggolow adeegga nadiifinta inuu maalin walba diyaariyo qolkaaga.',
    },
    doNotDisturb: {
      label: 'Ha La I Soo Gelin (Do Not Disturb)',
      desc: 'Ka dhig qolkaaga mid xasilloon oo aan la garaacin.',
    },
    smsReceipt: {
      label: 'Rasiidhka Telefoonka / Email-ka',
      desc: 'Hel ogaysiiska lacag-bixinta iyo xaqiijinta ballankaaga.',
    },
    compactCards: {
      label: 'Kaamam Kooban (Compact App Layout)',
      desc: 'Yaree fogaanta kaamamka si xog badan ay u muuqato.',
    },
  },
  en: {
    dailyHousekeeping: {
      label: 'Daily Room Housekeeping',
      desc: 'Allow housekeeping to refresh your room every day.',
    },
    doNotDisturb: {
      label: 'Do Not Disturb',
      desc: 'Keep your room quiet with no room knocks.',
    },
    smsReceipt: {
      label: 'SMS / Email Receipts',
      desc: 'Receive payment alerts and booking confirmations.',
    },
    compactCards: {
      label: 'Compact App Layout',
      desc: 'Tighten card spacing to fit more data on screen.',
    },
  },
  ar: {
    dailyHousekeeping: {
      label: 'تنظيف الغرفة اليومي',
      desc: 'السماح لخدمة التنظيف بتجهيز غرفتك يومياً.',
    },
    doNotDisturb: {
      label: 'عدم الإزعاج',
      desc: 'اجعل غرفتك هادئة دون طرق الباب.',
    },
    smsReceipt: {
      label: 'إيصالات الرسائل والبريد',
      desc: 'استلم إشعارات الدفع وتأكيد الحجز.',
    },
    compactCards: {
      label: 'عرض مضغوط للتطبيق',
      desc: 'تقليل المسافات لإظهار معلومات أكثر.',
    },
  },
};

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function Settings({ user, onLogout }) {
  const { language, setLanguage, dir, t } = useLanguage();

  const [appSettings, setAppSettings] = useState(() =>
    readJson(APP_SETTINGS_KEY, {
      theme: 'light',
      dailyHousekeeping: true,
      doNotDisturb: false,
      smsReceipt: true,
      compactCards: false,
    })
  );

  const [tickets, setTickets] = useState(() =>
    readJson(CUSTOMER_TICKETS_KEY, [
      {
        id: 'REQ-101',
        topic: 'Hagaajin Qol',
        message: 'Fadlan hubi AC-ga qolka.',
        status: 'La diray',
        time: '14:20',
      },
    ])
  );

  const [helpQuery, setHelpQuery] = useState('');
  const [requestTopic, setRequestTopic] = useState('Hagaajin Qol');
  const [requestNote, setRequestNote] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [notice, setNotice] = useState('');

  const [sessionTime] = useState(() =>
    new Date().toLocaleString('en-GB', {
      dateStyle: 'medium',
      timeStyle: 'short',
      hour12: false,
    })
  );

  useEffect(() => {
    localStorage.setItem(APP_SETTINGS_KEY, JSON.stringify({ ...appSettings, language }));
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', appSettings.theme === 'dark');
    }
  }, [appSettings, language]);

  useEffect(() => {
    localStorage.setItem(CUSTOMER_TICKETS_KEY, JSON.stringify(tickets));
  }, [tickets]);

  const storageStats = useMemo(() => {
    const keys = [
      'xamar_rooms_overrides_v1',
      'xamar_guests_registry_v2',
      'xamar_bookings_list_v1',
      'xamar_payments_ledger_v2',
      'xamar_staff_roster_v2',
    ];
    let activeKeys = 0;
    for (const k of keys) {
      if (localStorage.getItem(k)) activeKeys += 1;
    }
    return { activeKeys, totalKeys: keys.length };
  }, [notice, tickets]);

  const customerName = user?.username || user?.guest || 'Marti XamarHotel';
  const customerRoom = user?.room || 'Suite 302';
  const customerPhone = user?.phone || '+252 61 555 0201';
  const customerEmail = user?.email || 'guest@xamarhotel.so';

  const activeTopics = CUSTOMER_HELP_TOPICS[language] || CUSTOMER_HELP_TOPICS.so;
  const activePrefs = PREF_LABELS[language] || PREF_LABELS.so;

  const toggleSetting = (key, label) => {
    setAppSettings((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      const stateText =
        language === 'ar'
          ? next[key]
            ? 'مفعّل'
            : 'متوقف'
          : language === 'en'
          ? next[key]
            ? 'Enabled'
            : 'Disabled'
          : next[key]
          ? 'Shidmay'
          : 'Dansan';
      setNotice(`${label}: ${stateText}`);
      return next;
    });
  };

  const handleThemeChange = (theme) => {
    setAppSettings((prev) => ({ ...prev, theme }));
    setNotice(
      language === 'ar'
        ? `تم تغيير المظهر إلى ${theme === 'dark' ? 'الداكن' : 'الفاتح'}.`
        : language === 'en'
        ? `Theme changed to ${theme === 'dark' ? 'Dark Mode' : 'Light Mode'}.`
        : `Muqaalka app-ka wuxuu noqday ${theme === 'dark' ? 'Dark Mode' : 'Light Mode'}.`
    );
  };

  const handleLanguageChange = (nextLang) => {
    setLanguage(nextLang);
    setNotice(
      nextLang === 'ar'
        ? 'تم تغيير لغة التطبيق إلى العربية تلقائياً.'
        : nextLang === 'en'
        ? 'App language switched to English automatically.'
        : 'Luqadda app-ka waxaa loo beddelay Af-Soomaali si otomaatig ah.'
    );
  };

  const filteredHelp = useMemo(() => {
    const q = helpQuery.trim().toLowerCase();
    if (!q) return activeTopics;
    return activeTopics.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
    );
  }, [activeTopics, helpQuery]);

  const handleCopyHelp = async (item) => {
    const text = `XamarHotel Customer Help — ${item.title} (${item.contact}): ${item.summary}`;
    try {
      await navigator.clipboard?.writeText(text);
    } catch {
      // Fallback ignored if clipboard is blocked
    }
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(''), 1800);
  };

  const handleSendHelpRequest = (e) => {
    e.preventDefault();
    const clean = requestNote.trim();
    if (!clean) return;

    const created = {
      id: `REQ-${Date.now().toString().slice(-3)}`,
      topic: requestTopic,
      message: clean,
      status: language === 'ar' ? 'تم الإرسال' : language === 'en' ? 'Sent' : 'La diray',
      time: new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false }),
    };

    setTickets((prev) => [created, ...prev]);
    setRequestNote('');
    setNotice(
      language === 'ar'
        ? `تم إرسال طلب المساعدة (${created.id}).`
        : language === 'en'
        ? `Help request (${created.id}) has been sent.`
        : `Codsigaaga caawinta (${created.id}) waa la diray.`
    );
  };

  const handleClearCache = () => {
    const keys = [
      'xamar_rooms_overrides_v1',
      'xamar_guests_registry_v2',
      'xamar_bookings_list_v1',
      'xamar_payments_ledger_v2',
      'xamar_staff_roster_v2',
      CUSTOMER_TICKETS_KEY,
    ];
    for (const k of keys) {
      localStorage.removeItem(k);
    }
    setTickets([]);
    setConfirmClearCache(false);
    setNotice(
      language === 'ar'
        ? 'تم مسح ذاكرة التخزين المؤقت للتطبيق.'
        : language === 'en'
        ? 'App cache has been cleared.'
        : 'Cache-ka app-ka waa la nadiifiyay.'
    );
  };

  const handleLogoutConfirm = () => {
    setConfirmLogout(false);
    onLogout?.();
  };

  return (
    <div dir={dir} className={`space-y-6 ${appSettings.compactCards ? 'text-[13px]' : ''}`}>
      {/* App Settings Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B3B31] text-[#E89B3C]">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#E89B3C]">
              {t('brand')} • {language.toUpperCase()}
            </p>
            <h2 className="text-xl font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
              {t('settingsTitle')}
            </h2>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#0B3B31]/20 bg-[#F3F5F2] px-3.5 py-2 text-xs font-bold text-[#0B3B31] hover:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4]"
          >
            <Printer className="h-4 w-4 text-[#E89B3C]" /> {t('printInfo')}
          </button>
          <button
            type="button"
            onClick={() => setConfirmLogout(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-extrabold text-white transition hover:bg-rose-700"
          >
            <LogOut className="h-4 w-4" /> {t('logout')}
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E89B3C]/40 bg-[#0B3B31] px-4 py-3 text-xs font-semibold text-[#F6F2E4]">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#E89B3C]" /> {notice}
          </span>
          <button type="button" onClick={() => setNotice('')} className="rounded px-2 py-0.5 text-[#E89B3C]">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* App Controls + Customer Profile */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822] lg:col-span-5">
          <div className="flex items-center gap-2 text-[#0B3B31] dark:text-[#F6F2E4]">
            <UserCheck className="h-5 w-5 text-[#E89B3C]" />
            <h3 className="text-base font-extrabold">{t('customerInfo')}</h3>
          </div>

          <div className="flex items-center gap-3.5 rounded-2xl bg-[#F3F5F2] p-4 dark:bg-[#051C17]">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0B3B31] text-base font-extrabold text-[#E89B3C]">
              {customerName.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
                {customerName}
              </p>
              <p className="inline-flex items-center gap-1 text-xs font-semibold text-[#E89B3C]">
                <BedDouble className="h-3.5 w-3.5" /> {t('room')}: {customerRoom}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-[#F6F2E4]/70">{customerPhone}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200/80 p-3 dark:border-[#E89B3C]/15">
              <span className="text-slate-500 dark:text-[#F6F2E4]/65">{t('email')}</span>
              <p className="mt-0.5 truncate font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                {customerEmail}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200/80 p-3 dark:border-[#E89B3C]/15">
              <span className="inline-flex items-center gap-1 text-slate-500 dark:text-[#F6F2E4]/65">
                <Clock className="h-3.5 w-3.5 text-[#E89B3C]" /> {t('session')}
              </span>
              <p className="mt-0.5 font-bold text-[#0B3B31] dark:text-[#F6F2E4]">{sessionTime}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-[#0B3B31]/12 bg-[#F3F5F2]/70 p-3.5 dark:border-[#E89B3C]/20 dark:bg-[#051C17]">
            <div className="text-xs">
              <p className="inline-flex items-center gap-1.5 font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
                <Database className="h-3.5 w-3.5 text-[#E89B3C]" /> Cache ({storageStats.activeKeys}/{storageStats.totalKeys})
              </p>
              <p className="text-slate-500 dark:text-[#F6F2E4]/70">localStorage</p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmClearCache(true)}
              className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-[#0B3B31] hover:border-rose-500 hover:text-rose-600 dark:border-[#E89B3C]/25 dark:bg-[#092822] dark:text-[#F6F2E4]"
            >
              <Trash2 className="h-3.5 w-3.5" /> {t('clearCache')}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-500/25 bg-rose-500/5 p-3.5">
            <div className="text-xs">
              <p className="font-extrabold text-rose-700 dark:text-rose-300">{t('logout')}</p>
              <p className="text-slate-500 dark:text-[#F6F2E4]/70">{t('brand')}</p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-rose-700"
            >
              <LogOut className="h-3.5 w-3.5" /> {t('logout')}
            </button>
          </div>
        </section>

        <section className="space-y-4 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822] lg:col-span-7">
          <div className="flex items-center gap-2 text-[#0B3B31] dark:text-[#F6F2E4]">
            <SlidersHorizontal className="h-5 w-5 text-[#E89B3C]" />
            <h3 className="text-base font-extrabold">{t('appPrefs')}</h3>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200/80 p-3.5 dark:border-[#E89B3C]/20">
              <p className="text-xs font-bold text-[#0B3B31] dark:text-[#F6F2E4]">{t('themeLabel')}</p>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => handleThemeChange('light')}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
                    appSettings.theme === 'light'
                      ? 'bg-[#0B3B31] text-[#E89B3C]'
                      : 'bg-[#F3F5F2] text-slate-600 dark:bg-[#051C17] dark:text-[#F6F2E4]/70'
                  }`}
                >
                  <Sun className="h-3.5 w-3.5" /> Light
                </button>
                <button
                  type="button"
                  onClick={() => handleThemeChange('dark')}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold ${
                    appSettings.theme === 'dark'
                      ? 'bg-[#0B3B31] text-[#E89B3C]'
                      : 'bg-[#F3F5F2] text-slate-600 dark:bg-[#051C17] dark:text-[#F6F2E4]/70'
                  }`}
                >
                  <Moon className="h-3.5 w-3.5" /> Dark
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 p-3.5 dark:border-[#E89B3C]/20">
              <label className="block text-xs font-bold text-[#0B3B31] dark:text-[#F6F2E4]">
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#E89B3C]" /> {t('languageLabel')}
                </span>
                <select
                  value={language}
                  onChange={(e) => handleLanguageChange(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-[#F3F5F2] px-3 py-2 text-xs font-bold outline-none dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
                >
                  <option value="so">Af-Soomaali</option>
                  <option value="en">English</option>
                  <option value="ar">العربية</option>
                </select>
              </label>
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-[#E89B3C]/10">
            {Object.entries(activePrefs).map(([key, item]) => (
              <div key={key} className="flex items-center justify-between gap-4 py-3">
                <div className="text-xs">
                  <p className="font-bold text-[#0B3B31] dark:text-[#F6F2E4]">{item.label}</p>
                  <p className="text-slate-500 dark:text-[#F6F2E4]/70">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(appSettings[key])}
                  onClick={() => toggleSetting(key, item.label)}
                  className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                    appSettings[key] ? 'bg-[#0B3B31] dark:bg-[#E89B3C]' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                      appSettings[key]
                        ? dir === 'rtl'
                          ? '-translate-x-5'
                          : 'translate-x-5'
                        : dir === 'rtl'
                        ? '-translate-x-0.5'
                        : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleSendHelpRequest} className="space-y-3 rounded-2xl bg-[#F3F5F2] p-4 dark:bg-[#051C17]">
            <p className="text-xs font-extrabold text-[#0B3B31] dark:text-[#E89B3C]">
              {t('customerHelp')}
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <select
                value={requestTopic}
                onChange={(e) => setRequestTopic(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold dark:border-[#E89B3C]/25 dark:bg-[#092822] sm:col-span-4"
              >
                {activeTopics.map((topic) => (
                  <option key={topic.id} value={topic.category}>
                    {topic.category}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={requestNote}
                onChange={(e) => setRequestNote(e.target.value)}
                placeholder={t('searchHelp')}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#092822] sm:col-span-6"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-xl bg-[#E89B3C] px-3 py-2 text-xs font-extrabold text-[#072B24] hover:bg-[#D4882A] sm:col-span-2"
              >
                <Send className="h-3.5 w-3.5" /> {t('send')}
              </button>
            </div>

            {tickets.length > 0 && (
              <div className="space-y-1.5 pt-1">
                {tickets.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white px-3 py-2 text-[11px] dark:bg-[#092822]"
                  >
                    <span>
                      <strong className="text-[#E89B3C]">{item.id}</strong> • <strong>{item.topic}:</strong> {item.message}
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      {item.status} ({item.time})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </form>
        </section>
      </div>

      {/* Customer Help Topics */}
      <section className="space-y-4 rounded-2xl border border-[#0B3B31]/12 bg-white p-5 shadow-xs dark:border-[#E89B3C]/20 dark:bg-[#092822]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <LifeBuoy className="h-5 w-5 text-[#E89B3C]" />
            <h3 className="text-base font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
              {t('customerHelp')}
            </h3>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={helpQuery}
              onChange={(e) => setHelpQuery(e.target.value)}
              placeholder={t('searchHelp')}
              className="w-full rounded-xl border border-slate-200 bg-[#F3F5F2] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#051C17]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredHelp.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-[#0B3B31]/10 bg-[#F3F5F2]/70 p-4 dark:border-[#E89B3C]/20 dark:bg-[#051C17]"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-[#0B3B31] px-2 py-0.5 text-[10px] font-bold text-[#E89B3C]">
                    {item.category}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-[#F6F2E4]/70">
                    <PhoneCall className="h-3 w-3 text-[#E89B3C]" /> {item.contact}
                  </span>
                </div>
                <h4 className="text-sm font-extrabold text-[#0B3B31] dark:text-[#F6F2E4]">
                  {item.title}
                </h4>
                <p className="text-xs leading-relaxed text-slate-600 dark:text-[#F6F2E4]/75">
                  {item.summary}
                </p>
              </div>

              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleCopyHelp(item)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-[#0B3B31] hover:border-[#E89B3C] dark:border-[#E89B3C]/25 dark:bg-[#092822] dark:text-[#F6F2E4]"
                >
                  <Copy className="h-3 w-3 text-[#E89B3C]" />
                  {copiedId === item.id ? '✓' : 'Copy'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Clear Cache Modal */}
      {confirmClearCache && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051C17]/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E89B3C]/35 bg-white shadow-2xl dark:bg-[#092822]">
            <div className="flex items-center justify-between bg-[#0B3B31] px-5 py-4 text-[#F6F2E4]">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                <AlertTriangle className="h-4 w-4 text-[#E89B3C]" /> {t('clearCache')}
              </span>
              <button type="button" onClick={() => setConfirmClearCache(false)} className="rounded-lg p-1 hover:bg-[#072B24]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-xs">
              <p className="text-sm text-slate-600 dark:text-[#F6F2E4]/80">localStorage</p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmClearCache(false)} className="rounded-xl border px-4 py-2 font-bold">
                  {t('stay')}
                </button>
                <button type="button" onClick={handleClearCache} className="inline-flex items-center gap-1.5 rounded-xl bg-[#E89B3C] px-4 py-2 font-extrabold text-[#072B24]">
                  <Trash2 className="h-4 w-4" /> {t('clearCache')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Logout Confirmation Modal */}
      {confirmLogout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#051C17]/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#E89B3C]/35 bg-white shadow-2xl dark:bg-[#092822]">
            <div className="flex items-center justify-between bg-[#0B3B31] px-5 py-4 text-[#F6F2E4]">
              <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                <AlertTriangle className="h-4 w-4 text-[#E89B3C]" /> {t('confirmLogoutTitle')}
              </span>
              <button type="button" onClick={() => setConfirmLogout(false)} className="rounded-lg p-1 hover:bg-[#072B24]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-4 p-5 text-xs">
              <p className="text-sm text-slate-600 dark:text-[#F6F2E4]/80">
                {t('confirmLogoutBody')} <strong>{customerName}</strong>
              </p>
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setConfirmLogout(false)} className="rounded-xl border px-4 py-2 font-bold">
                  {t('stay')}
                </button>
                <button type="button" onClick={handleLogoutConfirm} className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 font-extrabold text-white hover:bg-rose-700">
                  <LogOut className="h-4 w-4" /> {t('yesLogout')}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}