import React, { useEffect, useState } from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';

export default function DashboardLayout({
  activePage,
  setActivePage,
  user,
  onLogout,
  searchQuery,
  onSearchChange,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('xamarhotel_theme');
    if (saved) return saved === 'dark';
    return document.documentElement.classList.contains('dark');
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

  return (
    <div className="flex min-h-dvh w-full overflow-x-clip bg-[#F3F5F2] text-slate-800 transition-colors duration-300 dark:bg-[#051C17] dark:text-[#F6F2E4] lg:h-dvh lg:overflow-hidden">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        onLogout={onLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col lg:overflow-y-auto">
        <Navbar
          activePage={activePage}
          setIsOpen={setSidebarOpen}
          user={user}
          darkMode={darkMode}
          setDarkMode={setDarkMode}
          searchQuery={searchQuery}
          onSearchChange={onSearchChange}
        />

        <main className="mx-auto w-full max-w-[1600px] flex-1 p-4 sm:p-6 lg:p-8">
          {children}
        </main>

        <Footer setActivePage={setActivePage} user={user} />
      </div>
    </div>
  );
}