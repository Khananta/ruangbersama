'use client';

import React, { useState, useEffect } from 'react';
import { X, PanelLeftClose, PanelLeftOpen, Sun, Moon, Sparkles, Square } from 'lucide-react';
import { LOCAL_PROFILES } from '../lib/supabaseClient';
import {
  StarLogoBadge,
  TasksSolidIcon,
  StudySolidIcon,
  CalendarSolidIcon,
  SparkleSolidIcon,
  JournalSolidIcon,
  AnalyticsSolidIcon,
  ChevronRightSolidIcon,
} from './SolidIcons';

export const Sidebar = ({ 
  activeTab, 
  setActiveTab, 
  currentUser, 
  isOpen = false,
  onClose = () => {},
  isCollapsed = false,
  onToggleCollapse = () => {},
}) => {
  const userEmail = currentUser?.email?.toLowerCase() || '';

  // Determine user profile name
  const myProfile = LOCAL_PROFILES[userEmail] || {
    name: currentUser?.user_metadata?.name || (userEmail.includes('khanif') ? 'Khanif' : userEmail.includes('arum') ? 'Arum' : 'User'),
  };

  // Account & Theme Modal State
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('ruang_bersama_theme') === 'dark' ? 'dark' : 'light';
      } catch (e) {}
    }
    return 'light';
  });

  const [styleMode, setStyleMode] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        return localStorage.getItem('ruang_bersama_style') === 'old' ? 'old' : 'gradient';
      } catch (e) {}
    }
    return 'gradient';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.classList.toggle('dark', theme === 'dark');
      try {
        localStorage.setItem('ruang_bersama_theme', theme);
      } catch (e) {}
    }
  }, [theme]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      document.documentElement.classList.toggle('style-old', styleMode === 'old');
      try {
        localStorage.setItem('ruang_bersama_style', styleMode);
      } catch (e) {}
    }
  }, [styleMode]);

  const mainNavItems = [
    { id: 'dashboard', label: 'Habit', icon: SparkleSolidIcon },
    { id: 'tasks', label: 'Kegiatan Harian', icon: TasksSolidIcon },
    { id: 'assignments', label: 'Tugas Kuliah', icon: StudySolidIcon },
    { id: 'calendar', label: 'Kalender', icon: CalendarSolidIcon },
  ];

  const insightNavItems = [
    { id: 'evaluation', label: 'Refleksi', icon: JournalSolidIcon },
    { id: 'analytics', label: 'Analitik', icon: AnalyticsSolidIcon },
  ];

  const handleSelectTab = (id) => {
    setActiveTab(id);
    onClose();
  };

  const renderNavItem = (item, collapsed = false) => {
    const Icon = item.icon;
    const isActive = activeTab === item.id;
    return (
      <button
        key={item.id}
        onClick={() => handleSelectTab(item.id)}
        title={collapsed ? item.label : undefined}
        className={`w-full flex items-center ${collapsed ? 'justify-center p-1.5' : 'justify-between px-2 py-1.5'} rounded-xl text-[13px] font-medium transition-all duration-150 ${
          isActive
            ? 'glossy-sky-soft text-sky-900 font-semibold active:translate-y-[1px]'
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border border-transparent px-3 py-2'
        }`}
      >
        <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-2.5 min-w-0'}`}>
          {isActive ? (
            <div className="w-7 h-7 rounded-lg glossy-blue flex items-center justify-center shrink-0">
              <Icon className="w-4 h-4 text-white" />
            </div>
          ) : (
            <Icon className="w-4 h-4 shrink-0 text-slate-400" />
          )}
          {!collapsed && <span className="truncate">{item.label}</span>}
        </div>
      </button>
    );
  };

  const renderSidebarContent = (collapsed = false) => (
    <div className={`h-full flex flex-col justify-between ${collapsed ? 'p-3' : 'p-4'} font-sans bg-white`}>
      {/* Top: Star Icon Logo + Clean Grouped Navigation */}
      <div className="space-y-6">
        {/* Brand Header (1:1 Star Icon Badge + Title & Subtitle + Collapse Toggle) */}
        <div className={`flex items-center ${collapsed ? 'flex-col gap-3' : 'justify-between px-1'} pt-1`}>
          <div className="flex items-center gap-2.5">
            <StarLogoBadge className="w-9 h-9" />
            {!collapsed && (
              <div>
                <h1 className="text-[14px] font-medium text-slate-900 tracking-tight leading-tight">
                  Ruang Bersama
                </h1>
                <p className="text-[11px] font-normal text-slate-400 leading-tight mt-0.5">
                  Make your habit
                </p>
              </div>
            )}
          </div>

          {/* Desktop Collapse/Expand Button */}
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            title={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
            aria-label={collapsed ? 'Buka sidebar' : 'Tutup sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4 stroke-[1.75]" />
            ) : (
              <PanelLeftClose className="w-4 h-4 stroke-[1.75]" />
            )}
          </button>

          {/* Close button for mobile drawer */}
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="space-y-5">
          {/* Group 1: Aktivitas harian */}
          <div className="space-y-1.5">
            {!collapsed && (
              <p className="px-3 text-[11px] font-medium text-slate-400">
                Aktivitas harian
              </p>
            )}
            <nav className="space-y-0.5">
              {mainNavItems.map((item) => renderNavItem(item, collapsed))}
            </nav>
          </div>

          {/* Group 2: Evaluasi & progres */}
          <div className="space-y-1.5">
            {!collapsed ? (
              <p className="px-3 text-[11px] font-medium text-slate-400">
                Evaluasi & progres
              </p>
            ) : (
              <div className="mx-2 border-t border-slate-100" />
            )}
            <nav className="space-y-0.5">
              {insightNavItems.map((item) => renderNavItem(item, collapsed))}
            </nav>
          </div>
        </div>
      </div>

      {/* Bottom: Clickable Profile Card -> Opens Account & Theme Modal */}
      <div className="pt-3">
        {collapsed ? (
          <button
            type="button"
            onClick={() => setIsAccountModalOpen(true)}
            className="w-10 h-10 mx-auto rounded-xl glossy-blue flex items-center justify-center font-medium text-xs transition-transform active:scale-95"
            title={`${myProfile.name} · Pengaturan akun & tema`}
          >
            {myProfile.name.charAt(0).toUpperCase()}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsAccountModalOpen(true)}
            className="w-full text-left p-2.5 rounded-2xl bg-white border border-slate-200/80 hover:border-sky-300 shadow-xs flex items-center justify-between gap-2.5 transition-colors cursor-pointer"
            title="Pengaturan akun & tema"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 aspect-square rounded-xl glossy-blue flex items-center justify-center font-medium text-xs shrink-0">
                {myProfile.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="text-xs font-medium text-slate-900 truncate leading-tight">
                  {myProfile.name}
                </h2>
                <p className="text-[10px] text-slate-400 font-normal truncate mt-0.5">
                  {userEmail || 'Akun personal'}
                </p>
              </div>
            </div>
            <ChevronRightSolidIcon className="w-4 h-4 text-slate-400 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Left Sidebar (Collapsible) */}
      <aside className={`hidden lg:block fixed top-0 left-0 bottom-0 bg-white border-r border-slate-200/80 z-30 transition-[width] duration-300 ease-in-out overflow-hidden ${isCollapsed ? 'w-20' : 'w-64'}`}>
        {renderSidebarContent(isCollapsed)}
      </aside>

      {/* Mobile / Tablet Drawer */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-stone-900/40 backdrop-blur-sm transition-opacity"
            onClick={onClose}
          />
          {/* Drawer content */}
          <aside className="relative w-72 max-w-[80vw] h-full bg-white shadow-xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            {renderSidebarContent(false)}
          </aside>
        </div>
      )}

      {/* Account & Theme Settings Modal */}
      {isAccountModalOpen && (
        <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm font-sans animate-fade-in">
          <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5 animate-scale-up">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Akun &amp; Tampilan</h3>
                <p className="text-xs text-slate-400 mt-0.5">Kelola info akun dan tema aplikasi</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Info */}
            <div className="p-3.5 rounded-2xl glossy-sky-soft flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl glossy-blue flex items-center justify-center font-semibold text-sm shrink-0">
                {myProfile.name.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-slate-900 truncate">{myProfile.name}</h4>
                <p className="text-xs text-slate-600 truncate">{userEmail || 'Akun personal Ruang Bersama'}</p>
              </div>
            </div>

            {/* Theme Selector */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                Tema Tampilan
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                    theme === 'light'
                      ? 'glossy-blue font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <Sun className={`w-4 h-4 ${theme === 'light' ? 'text-white' : 'text-slate-400'}`} />
                  <div className="text-center">
                    <span className="text-xs block">Tema Terang</span>
                    <span className={`text-[10px] block mt-0.5 ${theme === 'light' ? 'text-sky-100' : 'text-slate-400'}`}>
                      Nuansa cerah
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                    theme === 'dark'
                      ? 'glossy-blue font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <Moon className={`w-4 h-4 ${theme === 'dark' ? 'text-white' : 'text-slate-400'}`} />
                  <div className="text-center">
                    <span className="text-xs block">Tema Gelap</span>
                    <span className={`text-[10px] block mt-0.5 ${theme === 'dark' ? 'text-sky-100' : 'text-slate-400'}`}>
                      Nuansa gelap
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Style Selector: Gradient vs Old */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                Gaya Tampilan
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setStyleMode('gradient')}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                    styleMode === 'gradient'
                      ? 'glossy-blue font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <Sparkles className={`w-4 h-4 ${styleMode === 'gradient' ? 'text-white' : 'text-slate-400'}`} />
                  <div className="text-center">
                    <span className="text-xs block">Gradient</span>
                    <span className={`text-[10px] block mt-0.5 ${styleMode === 'gradient' ? 'text-sky-100' : 'text-slate-400'}`}>
                      Aksen glossy
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setStyleMode('old')}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                    styleMode === 'old'
                      ? 'glossy-blue font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <Square className={`w-4 h-4 ${styleMode === 'old' ? 'text-white' : 'text-slate-400'}`} />
                  <div className="text-center">
                    <span className="text-xs block">Old</span>
                    <span className={`text-[10px] block mt-0.5 ${styleMode === 'old' ? 'text-sky-100' : 'text-slate-400'}`}>
                      Biru polos flat
                    </span>
                  </div>
                </button>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(false)}
                className="px-4 py-2 rounded-xl glossy-blue text-xs font-medium transition-all duration-150 active:translate-y-[1px]"
              >
                Selesai
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
