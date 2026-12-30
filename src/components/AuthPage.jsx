import React, { useEffect, useState } from 'react';
import {
  Lock,
  User,
  LogIn,
  UserPlus,
  Eye,
  EyeOff,
  Building2,
  ShieldCheck,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const DEFAULT_ADMIN = {
  name: 'abdiweli',
  username: 'abdiweli',
  password: '1234',
  role: 'Admin',
};

function XamarLogo({ compact = false }) {
  return (
    <div className="group flex items-center gap-3 select-none">
      <div
        className={`xamar-logo-float relative flex shrink-0 items-center justify-center rounded-2xl border border-[#F6F2E4]/35 bg-[#072B24] shadow-md shadow-black/25 group-hover:scale-105 group-hover:border-[#E89B3C] group-hover:shadow-lg group-hover:shadow-[#E89B3C]/25 ${
          compact ? 'h-11 w-11' : 'h-14 w-14'
        }`}
      >
        <svg
          viewBox="0 0 64 64"
          className={`transition-transform duration-500 ease-out group-hover:-translate-y-0.5 ${
            compact ? 'h-8 w-8' : 'h-10 w-10'
          }`}
          fill="none"
        >
          <path
            d="M11 55V30C11 18.5 21 11 32 7C43 11 53 18.5 53 30V55"
            stroke="#F6F2E4"
            strokeWidth="3.6"
            strokeLinecap="round"
          />
          <path
            d="M22 55V32h20v23"
            fill="#F6F2E4"
            className="transition-transform duration-300 group-hover:-translate-y-0.5"
          />
          <rect x="29" y="25" width="6" height="8" fill="#F6F2E4" />
          <rect x="25" y="36" width="3" height="4" fill="#0B3B31" />
          <rect x="30.5" y="36" width="3" height="4" fill="#0B3B31" />
          <rect x="36" y="36" width="3" height="4" fill="#0B3B31" />
          <rect x="25" y="43" width="3" height="4" fill="#0B3B31" />
          <rect x="36" y="43" width="3" height="4" fill="#0B3B31" />
          <path
            d="M19 46h26l-2.5-4.5h-21L19 46Z"
            fill="#E89B3C"
            className="xamar-logo-canopy transition-transform duration-300 group-hover:scale-x-105"
          />
        </svg>
      </div>

      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-lg font-extrabold tracking-[0.14em] text-[#F6F2E4] transition-all duration-300 group-hover:tracking-[0.2em] sm:text-xl">
            XAMAR
          </span>
        </div>
        <span className="block text-[11px] font-bold tracking-[0.28em] text-[#E89B3C] transition-all duration-300 group-hover:translate-x-1 group-hover:text-[#F6F2E4]">
          HOTEL
        </span>
      </div>
    </div>
  );
}

export default function AuthPage({ onAuthSuccess }) {
  const { t, dir, language } = useLanguage();

  const [isLogin, setIsLogin] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('xamarhotel_theme');
    if (saved) return saved === 'dark';
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  });

  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('xamarhotel_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('xamarhotel_theme', 'light');
    }
  }, [darkMode]);

  const getUsers = () => {
    const saved = JSON.parse(localStorage.getItem('xamarhotel_users') || '[]');
    if (!Array.isArray(saved) || saved.length === 0) {
      localStorage.setItem('xamarhotel_users', JSON.stringify([DEFAULT_ADMIN]));
      return [DEFAULT_ADMIN];
    }
    return saved;
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
    setSuccess('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const username = formData.username.trim().toLowerCase();
    const password = formData.password.trim();
    const savedUsers = getUsers();

    if (!username || !password) {
      setError('Fadlan geli username-kaaga iyo password-kaaga.');
      return;
    }

    if (isLogin) {
      const existingUser = savedUsers.find(
        (u) => u.username?.toLowerCase() === username && u.password === password
      );

      if (!existingUser) {
        setError('Username ama password khaldan. Hubi xogtaada ama samee Sign Up.');
        return;
      }

      localStorage.setItem('xamarhotel_current_user', JSON.stringify(existingUser));
      onAuthSuccess(existingUser);
      return;
    }

    if (!/^[a-z0-9._]{3,20}$/.test(username)) {
      setError('Username-ku waa inuu yahay 3–20 xaraf (xarfo yaryar, tiro, . ama _).');
      return;
    }

    if (password.length < 4) {
      setError('Password-ku waa inuu ka badan yahay 4 xaraf.');
      return;
    }

    const alreadyExists = savedUsers.some(
      (u) => u.username?.toLowerCase() === username
    );

    if (alreadyExists) {
      setError('Username-kan hore ayaa loo diiwaangeliyay! Fadlan Login samee.');
      setIsLogin(true);
      return;
    }

    const newUser = { name: username, username, password, role: 'Admin' };
    const updatedUsers = [...savedUsers, newUser];
    localStorage.setItem('xamarhotel_users', JSON.stringify(updatedUsers));
    localStorage.setItem('xamarhotel_current_user', JSON.stringify(newUser));

    setSuccess('Akoonkaaga waa la sameeyay! Waxaa laguu gudbinayaa Dashboard-ka...');
    onAuthSuccess(newUser);
  };

  const isRtl = dir === 'rtl';
  const greenSlideClass = isLogin
    ? isRtl
      ? 'lg:-translate-x-[140%]'
      : 'lg:translate-x-[140%]'
    : 'lg:translate-x-0';
  const formSlideClass = isLogin
    ? isRtl
      ? 'lg:translate-x-[71.4286%]'
      : 'lg:-translate-x-[71.4286%]'
    : 'lg:translate-x-0';

  const inputClassName =
    'xamar-input w-full rounded-xl border border-slate-200 bg-[#F3F5F2]/60 py-2.5 pl-10 text-sm font-medium text-black caret-black placeholder:text-slate-400 outline-none transition hover:border-[#E89B3C] hover:bg-white hover:text-black focus:border-[#E89B3C] focus:bg-white focus:text-black focus:ring-2 focus:ring-[#E89B3C]/30 dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4] dark:placeholder:text-[#F6F2E4]/45 dark:hover:bg-white dark:hover:text-black dark:focus:bg-white dark:focus:text-black';

  return (
    <div
      dir={dir}
      lang={language}
      className="relative flex min-h-dvh w-full items-center justify-center bg-[#F3F5F2] px-3 py-5 text-slate-800 transition-colors duration-300 dark:bg-[#051C17] dark:text-[#F6F2E4] sm:px-6 sm:py-8 lg:px-8"
    >
      <button
        type="button"
        onClick={() => setDarkMode((prev) => !prev)}
        aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        className="fixed right-4 top-4 z-20 inline-flex items-center gap-2 rounded-full border border-[#0B3B31]/15 bg-white/90 px-3.5 py-2 text-xs font-semibold text-[#0B3B31] shadow-md backdrop-blur-sm transition hover:scale-105 hover:border-[#E89B3C] dark:border-[#E89B3C]/30 dark:bg-[#0B3B31]/95 dark:text-[#F6F2E4]"
      >
        {darkMode ? (
          <>
            <Sun className="h-4 w-4 text-[#E89B3C] transition-transform duration-300 hover:rotate-45" />
            <span>Light</span>
          </>
        ) : (
          <>
            <Moon className="h-4 w-4 text-[#0B3B31] transition-transform duration-300 hover:-rotate-12" />
            <span>Dark</span>
          </>
        )}
      </button>

      {/* Container leh sliding transition marka Login / Sign Up la beddelo */}
      <div className="relative grid w-full max-w-5xl grid-cols-1 overflow-hidden rounded-2xl bg-white shadow-xl shadow-[#0B3B31]/10 ring-1 ring-[#0B3B31]/10 transition-colors duration-300 dark:bg-[#092822] dark:shadow-black/40 dark:ring-[#E89B3C]/20 lg:grid-cols-12 lg:rounded-3xl">
        {/* QEYBTA CAGAARTA (Login = Midig, Sign Up = Bidix) */}
        <div
          className={`relative flex flex-col justify-between bg-[#0B3B31] px-5 py-6 text-[#F6F2E4] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#072B24] sm:px-8 sm:py-8 lg:col-span-5 lg:p-10 ${greenSlideClass}`}
        >
          <div>
            <XamarLogo compact />

            <div className="mt-6 lg:mt-10">
              <h2 className="text-xl font-bold leading-snug text-[#F6F2E4] transition-all duration-500 sm:text-2xl lg:text-3xl">
                {isLogin ? 'Ku soo dhawoow mar kale.' : 'Sameyso username & password.'}
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#F6F2E4]/80 sm:text-sm">
                Maamul qolalka, boosaska (bookings), martida, shaqaalaha, iyo lacagaha hal meel oo casri ah.
              </p>
            </div>
          </div>

          <div className="mt-6 hidden space-y-3 sm:block lg:mt-10">
            <div
              className={`flex items-center gap-3 rounded-xl bg-[#072B24]/85 px-3.5 py-2.5 text-xs text-[#F6F2E4] transition dark:bg-[#051C17]/80 sm:text-sm ${
                isRtl ? 'hover:-translate-x-1' : 'hover:translate-x-1'
              }`}
            >
              <Building2 className="h-4 w-4 shrink-0 text-[#E89B3C]" />
              <span>{t('authRoomCalendar')}</span>
            </div>
            <div
              className={`flex items-center gap-3 rounded-xl bg-[#072B24]/85 px-3.5 py-2.5 text-xs text-[#F6F2E4] transition dark:bg-[#051C17]/80 sm:text-sm ${
                isRtl ? 'hover:-translate-x-1' : 'hover:translate-x-1'
              }`}
            >
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#E89B3C]" />
              <span>{t('authAccountProtection')}</span>
            </div>
            <div
              className={`flex items-center gap-3 rounded-xl bg-[#072B24]/85 px-3.5 py-2.5 text-xs text-[#F6F2E4] transition dark:bg-[#051C17]/80 sm:text-sm ${
                isRtl ? 'hover:-translate-x-1' : 'hover:translate-x-1'
              }`}
            >
              <Sparkles className="h-4 w-4 shrink-0 text-[#E89B3C]" />
              <span>{t('authAnalyticsTracking')}</span>
            </div>
          </div>
        </div>

        {/* QEYBTA FORM-KA (Login = Bidix, Sign Up = Midig) */}
        <div
          className={`flex flex-col justify-center px-5 py-6 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] sm:px-8 sm:py-9 lg:col-span-7 lg:p-12 ${formSlideClass}`}
        >
          <div className="mx-auto w-full max-w-md">
            <div className="mb-6 grid grid-cols-2 rounded-xl bg-[#F3F5F2] p-1 dark:bg-[#051C17]">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(true);
                  setError('');
                  setSuccess('');
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 ${
                  isLogin
                    ? 'bg-[#0B3B31] text-[#F6F2E4] shadow-xs dark:bg-[#E89B3C] dark:text-[#072B24]'
                    : 'text-[#0B3B31]/70 hover:text-[#0B3B31] dark:text-[#F6F2E4]/70 dark:hover:text-[#F6F2E4]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLogin(false);
                  setError('');
                  setSuccess('');
                }}
                className={`rounded-lg py-2.5 text-sm font-semibold transition-all duration-200 ${
                  !isLogin
                    ? 'bg-[#0B3B31] text-[#F6F2E4] shadow-xs dark:bg-[#E89B3C] dark:text-[#072B24]'
                    : 'text-[#0B3B31]/70 hover:text-[#0B3B31] dark:text-[#F6F2E4]/70 dark:hover:text-[#F6F2E4]'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/50 dark:text-rose-200 sm:text-sm">
                  {error}
                </div>
              )}

              {success && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-950/50 dark:text-emerald-200 sm:text-sm">
                  {success}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#0B3B31] dark:text-[#F6F2E4] sm:text-sm">
                  Username
                </label>
                <div className="group relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B3B31]/60 transition-colors group-focus-within:text-[#0B3B31] dark:text-[#E89B3C]/80 dark:group-focus-within:text-[#0B3B31]" />
                  <input
                    type="text"
                    name="username"
                    autoComplete="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Tusaale: abdiweli"
                    className={`${inputClassName} pr-4`}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#0B3B31] dark:text-[#F6F2E4] sm:text-sm">
                  Password
                </label>
                <div className="group relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B3B31]/60 transition-colors group-focus-within:text-[#0B3B31] dark:text-[#E89B3C]/80 dark:group-focus-within:text-[#0B3B31]" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete={isLogin ? 'current-password' : 'new-password'}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="••••••••"
                    className={`${inputClassName} pr-11`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-black dark:text-[#F6F2E4]/70 dark:hover:text-black"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E89B3C] py-3 text-sm font-semibold text-[#072B24] shadow-lg shadow-[#E89B3C]/25 transition-all duration-200 hover:bg-[#D4882A] active:scale-[0.99]"
              >
                {isLogin ? (
                  <>
                    <LogIn className="h-4 w-4" /> Login
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" /> Sign Up
                  </>
                )}
              </button>

              {isLogin && (
                <p className="text-center text-xs text-slate-500 dark:text-[#F6F2E4]/65">
                  Default: <span className="font-semibold text-[#E89B3C]">abdiweli</span> /{' '}
                  <span className="font-semibold text-[#E89B3C]">1234</span>
                </p>
              )}

              <p className="pt-1 text-center text-xs text-slate-500 dark:text-[#F6F2E4]/70 sm:text-sm">
                {isLogin ? 'Akoon ma lihid?' : 'Hore ma u lahayd akoon?'}{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsLogin((prev) => !prev);
                    setError('');
                    setSuccess('');
                  }}
                  className="font-semibold text-[#0B3B31] underline decoration-[#E89B3C] underline-offset-4 transition hover:text-[#E89B3C] dark:text-[#E89B3C] dark:hover:text-[#F6F2E4]"
                >
                  {isLogin ? 'Sign Up samee' : 'Login samee'}
                </button>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}