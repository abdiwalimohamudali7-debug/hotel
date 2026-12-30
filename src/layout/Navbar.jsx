import React, { useState } from 'react';
import { Menu, Search, Bell, X, Sun, Moon } from 'lucide-react';

export default function Navbar({
  activePage,
  setIsOpen,
  user,
  darkMode,
  setDarkMode,
  searchQuery = '',
  onSearchChange,
}) {
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const displayName = user?.name || 'Abdiweli';
  const displayRole = user?.role || 'Admin';
  const initial = displayName.charAt(0).toUpperCase() || 'A';

  const searchInputClass =
    'xamar-input rounded-full border border-[#0B3B31]/15 bg-[#F3F5F2] py-2 pl-10 pr-4 text-sm font-medium text-black caret-black placeholder:text-slate-400 outline-none transition hover:border-[#E89B3C] hover:bg-white hover:text-black focus:border-[#E89B3C] focus:bg-white focus:text-black focus:ring-2 focus:ring-[#E89B3C]/30 dark:border-[#E89B3C]/25 dark:bg-[#051C17] dark:text-[#F6F2E4] dark:placeholder:text-[#F6F2E4]/50 dark:hover:bg-white dark:hover:text-black dark:focus:bg-white dark:focus:text-black';

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-[#0B3B31]/10 bg-white/95 backdrop-blur-sm transition-colors duration-300 dark:border-[#E89B3C]/20 dark:bg-[#092822]/95">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:h-20 sm:px-6 lg:px-8">
        {/* Left: Hamburger + Title */}
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            aria-label="Open sidebar"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#0B3B31]/15 text-[#0B3B31] transition hover:border-[#E89B3C] hover:bg-[#F3F5F2] dark:border-[#E89B3C]/25 dark:text-[#F6F2E4] dark:hover:bg-[#072B24] lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-[#0B3B31] dark:text-[#F6F2E4] sm:text-2xl">
              {activePage}
            </h1>
          </div>
        </div>

        {/* Right: Search + Dark/Light + Bell + Profile */}
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {/* Desktop Search */}
          <div className="relative hidden md:block">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B3B31]/60 dark:text-[#E89B3C]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search here..."
              className={`w-56 lg:w-72 ${searchInputClass}`}
            />
          </div>

          {/* Mobile Search Toggle */}
          <button
            type="button"
            onClick={() => setMobileSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#0B3B31] transition hover:bg-[#F3F5F2] dark:text-[#F6F2E4] dark:hover:bg-[#072B24] md:hidden"
          >
            {mobileSearchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
          </button>

          {/* Dark / Light Toggle */}
          {setDarkMode && (
            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#0B3B31]/15 bg-[#F3F5F2] text-[#0B3B31] transition hover:scale-105 hover:border-[#E89B3C] dark:border-[#E89B3C]/30 dark:bg-[#072B24] dark:text-[#E89B3C]"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          )}

          {/* Notifications */}
          <button
            type="button"
            aria-label="Notifications"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#0B3B31] transition hover:bg-[#F3F5F2] dark:text-[#F6F2E4] dark:hover:bg-[#072B24]"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#E89B3C] ring-2 ring-white dark:ring-[#092822]" />
          </button>

          {/* Profile */}
          <div className="flex items-center gap-2.5 border-l border-[#0B3B31]/15 pl-2.5 dark:border-[#E89B3C]/20 sm:pl-4">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#0B3B31] text-sm font-bold text-[#F6F2E4] ring-2 ring-[#E89B3C]">
              {initial}
            </div>
            <div className="hidden leading-tight sm:block">
              <p className="text-sm font-semibold text-[#0B3B31] dark:text-[#F6F2E4]">
                {displayName}
              </p>
              <p className="text-xs text-slate-500 dark:text-[#E89B3C]">{displayRole}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Expandable Mobile Search */}
      {mobileSearchOpen && (
        <div className="border-t border-[#0B3B31]/10 bg-[#F3F5F2] px-4 py-2.5 dark:border-[#E89B3C]/20 dark:bg-[#072B24] md:hidden">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0B3B31]/60 dark:text-[#E89B3C]" />
            <input
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => onSearchChange?.(e.target.value)}
              placeholder="Search here..."
              className={`w-full ${searchInputClass}`}
            />
          </div>
        </div>
      )}
    </header>
  );
}