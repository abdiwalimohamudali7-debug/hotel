import React from 'react';
import {
  LayoutDashboard,
  CalendarCheck,
  CalendarDays,
  BedDouble,
  Users,
  UserCheck,
  CreditCard,
  BarChart3,
  Settings,
  LogOut,
  X,
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', icon: LayoutDashboard },
  { name: 'Bookings', icon: CalendarCheck },
  { name: 'Calendar', icon: CalendarDays },
  { name: 'Rooms', icon: BedDouble },
  { name: 'Staff', icon: Users },
  { name: 'Guests', icon: UserCheck },
  { name: 'Payments', icon: CreditCard },
  { name: 'Analytics', icon: BarChart3 },
  { name: 'Settings', icon: Settings },
];

function XamarSidebarLogo() {
  return (
    <div className="group flex min-w-0 items-center gap-3 select-none">
      <div className="xamar-logo-float relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#F6F2E4]/35 bg-[#072B24] shadow-md shadow-black/25 group-hover:scale-105 group-hover:border-[#E89B3C] group-hover:shadow-lg group-hover:shadow-[#E89B3C]/25">
        <svg
          viewBox="0 0 64 64"
          className="h-7 w-7 transition-transform duration-500 ease-out group-hover:-translate-y-0.5"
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

      <div className="min-w-0 leading-tight">
        <span className="block truncate text-base font-extrabold tracking-[0.14em] text-[#F6F2E4] transition-all duration-300 group-hover:tracking-[0.18em]">
          XAMAR
        </span>
        <span className="block text-[10px] font-bold tracking-[0.28em] text-[#E89B3C] transition-all duration-300 group-hover:translate-x-0.5 group-hover:text-[#F6F2E4]">
          HOTEL
        </span>
      </div>
    </div>
  );
}

export default function Sidebar({
  activePage,
  setActivePage,
  isOpen,
  setIsOpen,
  onLogout,
}) {
  return (
    <>
      <div
        onClick={() => setIsOpen(false)}
        className={`fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity duration-300 lg:hidden ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden="true"
      />

      {/* Midabka Sidebar-ka waa mid go'an (#0B3B31) oo aan isbeddelin marka Dark Mode shidan yahay */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[82vw] flex-col bg-[#0B3B31] text-[#F6F2E4] shadow-2xl transition-transform duration-300 ease-out lg:static lg:w-64 lg:max-w-none lg:translate-x-0 lg:shadow-none ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-[#F6F2E4]/10 px-5 sm:h-20 sm:px-6">
          <XamarSidebarLogo />

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-1.5 text-[#F6F2E4]/75 transition hover:bg-[#072B24] hover:text-[#E89B3C] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-hover px-3 py-4 sm:px-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.name;

            return (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setActivePage(item.name);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200 sm:px-4 sm:py-3 ${
                  isActive
                    ? 'bg-[#E89B3C] font-semibold text-[#072B24] shadow-lg shadow-[#E89B3C]/25'
                    : 'text-[#F6F2E4]/75 hover:bg-[#072B24]/80 hover:text-[#F6F2E4]'
                }`}
              >
                <Icon
                  className={`h-5 w-5 shrink-0 ${
                    isActive ? 'text-[#072B24]' : 'text-[#E89B3C]/85'
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </button>
            );
          })}
        </nav>

        <div className="pointer-events-none shrink-0 px-4 pb-2 opacity-20">
          <svg
            viewBox="0 0 200 56"
            fill="none"
            className="h-12 w-full text-[#F6F2E4]"
            stroke="currentColor"
            strokeWidth="1.2"
          >
            <path d="M10 54V26h30v28M50 54V12h40v42M100 54V30h35v24M145 54V18h45v36M0 54h200" />
            <path d="M20 35h10M20 44h10M60 22h20M60 32h20M155 28h25M155 38h25" />
          </svg>
        </div>

        {onLogout && (
          <div className="shrink-0 border-t border-[#F6F2E4]/10 p-3 sm:p-4">
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-[#F6F2E4]/85 transition hover:bg-rose-500/20 hover:text-rose-200"
            >
              <LogOut className="h-5 w-5 shrink-0 text-[#E89B3C]" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </aside>
    </>
  );
}