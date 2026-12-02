'use client';

import React from 'react';
import { Menu, LogOut } from 'lucide-react';
import {
  TasksSolidIcon,
  StudySolidIcon,
  CalendarSolidIcon,
  SparkleSolidIcon,
  JournalSolidIcon,
  AnalyticsSolidIcon,
} from './SolidIcons';

export const Navbar = ({ 
  activeTab, 
  setActiveTab, 
  onLogout,
  onToggleSidebar = () => {},
  isSidebarCollapsed = false,
}) => {
  // Format today's date prominently in Indonesian
  const today = new Date();
  
  const dayName = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(today);
  const formattedFullDate = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(today);

  const navItems = [
    { id: 'dashboard', label: 'Habit', icon: SparkleSolidIcon },
    { id: 'tasks', label: 'Kegiatan', icon: TasksSolidIcon },
    { id: 'assignments', label: 'Tugas', icon: StudySolidIcon },
    { id: 'calendar', label: 'Kalender', icon: CalendarSolidIcon },
    { id: 'evaluation', label: 'Refleksi', icon: JournalSolidIcon },
    { id: 'analytics', label: 'Analitik', icon: AnalyticsSolidIcon },
  ];

  return (
    <>
      {/* ── Fixed Top Header (Clean Reference Style) ── */}
      <header className={`fixed top-0 right-0 left-0 z-20 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/80 font-sans transition-[left] duration-300 ease-in-out ${isSidebarCollapsed ? 'lg:left-20' : 'lg:left-64'}`}>
        <div className="h-full px-4 sm:px-8 flex items-center justify-between gap-4">

          {/* Left: Hamburger (mobile) + Signature Calendar Date Badge */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleSidebar}
              className="lg:hidden p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Buka navigasi"
            >
              <Menu className="w-5 h-5 stroke-[1.75]" />
            </button>

            <div className="inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-xl bg-slate-50/90 border border-slate-200/80 shadow-2xs">
              <div className="w-7 h-7 rounded-lg glossy-blue flex items-center justify-center shrink-0">
                <CalendarSolidIcon className="w-3.5 h-3.5" />
              </div>
              <div className="flex items-center gap-2 text-xs sm:text-[13px]">
                <span className="font-semibold text-sky-700">{dayName}</span>
                <span className="w-1 h-1 rounded-full bg-slate-300" />
                <span className="font-medium text-slate-900 tabular-nums">{formattedFullDate}</span>
              </div>
            </div>
          </div>

          {/* Right: Solid Red Glossy Logout Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={onLogout}
              title="Keluar Akun"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl glossy-red transition-all duration-150 active:translate-y-[1px] text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5 stroke-[2]" />
              <span>Keluar</span>
            </button>
          </div>

        </div>
      </header>

      {/* ── Fixed Mobile Bottom Navigation Bar ── */}
      <nav 
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-20 bg-white/95 backdrop-blur-md border-t border-slate-200/80 px-2 py-1.5 font-sans shadow-xs"
      >
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center flex-1 py-1 px-0.5 rounded-2xl transition-colors duration-150 ${
                  isActive
                    ? 'text-sky-700 font-semibold'
                    : 'text-slate-400 hover:text-slate-600 font-medium'
                }`}
              >
                <div className={`p-1.5 rounded-2xl transition-colors duration-150 ${
                  isActive ? 'bg-sky-50 text-sky-600' : 'text-slate-400'
                }`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className={`text-[9px] mt-0.5 truncate ${
                  isActive ? 'text-sky-700 font-semibold' : 'text-slate-500'
                }`}>
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
