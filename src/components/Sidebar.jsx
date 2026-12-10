'use client';

import React, { useState, useEffect } from 'react';
import {
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Sun,
  Moon,
  Sparkles,
  Square,
  Mail,
  Send,
  CheckCircle2,
  AlertCircle,
  Save,
  Bell,
} from 'lucide-react';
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
  notificationSettings = null,
  onSaveNotificationSettings = null,
  onNotifyToast = null,
}) => {
  const userEmail = currentUser?.email?.toLowerCase() || '';
  const isYunanAccount = userEmail.includes('khanif') || userEmail.includes('yunan');

  // Determine user profile name
  const myProfile = LOCAL_PROFILES[userEmail] || {
    name: currentUser?.user_metadata?.name || (userEmail.includes('khanif') ? 'Khanif' : userEmail.includes('arum') ? 'Arum' : 'User'),
  };

  // Account & Theme Modal State
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);
  const [accountModalTab, setAccountModalTab] = useState('appearance'); // 'appearance' | 'notifications'

  // Notification settings form state (khusus akun Yunan/Khanif)
  const [notifForm, setNotifForm] = useState({
    user1_email: notificationSettings?.user1_email || '',
    user2_email: notificationSettings?.user2_email || '',
    enabled: notificationSettings?.enabled !== false,
    notify_daily_message: notificationSettings?.notify_daily_message !== false,
    notify_habits: notificationSettings?.notify_habits !== false,
    notify_tasks: notificationSettings?.notify_tasks !== false,
    notify_assignments: notificationSettings?.notify_assignments !== false,
    notify_agenda: notificationSettings?.notify_agenda !== false,
  });
  const [isSavingNotif, setIsSavingNotif] = useState(false);

  // Test email state
  const [mailerStatus, setMailerStatus] = useState(null);
  const [testTarget, setTestTarget] = useState('user2'); // 'user2' (Arum) | 'user1' (Yunan) | 'both'
  const [testScenario, setTestScenario] = useState('full'); // 'full' | 'message' | 'activities' | 'live'
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testFeedback, setTestFeedback] = useState(null);

  // Sinkronkan form HANYA saat modal baru dibuka (agar tidak mereset ketikan saat sync 8 detik)
  useEffect(() => {
    if (isAccountModalOpen && notificationSettings) {
      setNotifForm({
        user1_email: notificationSettings.user1_email || '',
        user2_email: notificationSettings.user2_email || '',
        enabled: notificationSettings.enabled !== false,
        notify_daily_message: notificationSettings.notify_daily_message !== false,
        notify_habits: notificationSettings.notify_habits !== false,
        notify_tasks: notificationSettings.notify_tasks !== false,
        notify_assignments: notificationSettings.notify_assignments !== false,
        notify_agenda: notificationSettings.notify_agenda !== false,
      });
    }
    // Sengaja hanya bergantung pada isAccountModalOpen agar periodic sync tidak menimpa ketikan user
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAccountModalOpen]);

  // Cek status konfigurasi mailer saat tab Notifikasi Email dibuka
  useEffect(() => {
    if (isAccountModalOpen && isYunanAccount && accountModalTab === 'notifications') {
      fetch('/api/notifications/test')
        .then((r) => r.json())
        .then((res) => setMailerStatus(res))
        .catch(() => setMailerStatus({ configured: false }));
    }
  }, [isAccountModalOpen, isYunanAccount, accountModalTab]);

  const handleSaveNotifSettings = async (e) => {
    e?.preventDefault();
    if (!onSaveNotificationSettings) return;
    setIsSavingNotif(true);
    try {
      await onSaveNotificationSettings(notifForm);
    } finally {
      setIsSavingNotif(false);
    }
  };

  const handleSendTestEmail = async () => {
    setTestFeedback(null);
    const targets = [];

    if (testTarget === 'user1' || testTarget === 'both') {
      if (!notifForm.user1_email.trim() || !notifForm.user1_email.includes('@')) {
        setTestFeedback({
          type: 'error',
          text: 'Isi alamat email tujuan Yunan (Khanif) terlebih dahulu.',
        });
        return;
      }
      targets.push({
        to: notifForm.user1_email.trim(),
        recipientRole: 'user1',
        recipientName: 'Khanif',
        partnerName: 'Arum',
      });
    }

    if (testTarget === 'user2' || testTarget === 'both') {
      if (!notifForm.user2_email.trim() || !notifForm.user2_email.includes('@')) {
        setTestFeedback({
          type: 'error',
          text: 'Isi alamat email tujuan Arum terlebih dahulu.',
        });
        return;
      }
      targets.push({
        to: notifForm.user2_email.trim(),
        recipientRole: 'user2',
        recipientName: 'Arum',
        partnerName: 'Khanif',
      });
    }

    setIsSendingTest(true);
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const sentList = [];

      for (const t of targets) {
        const res = await fetch('/api/notifications/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...t,
            scenario: testScenario,
            appUrl: origin,
          }),
        });
        const json = await res.json();
        if (!res.ok || !json.ok) {
          throw new Error(json?.error || 'Gagal mengirim email uji coba.');
        }
        sentList.push(t.to);
      }

      const msg = `Email uji coba terkirim ke ${sentList.join(' & ')}!`;
      setTestFeedback({ type: 'success', text: msg });
      if (onNotifyToast) {
        onNotifyToast({
          type: 'success',
          title: 'Uji Kirim Berhasil! ✉️',
          message: msg,
        });
      }
    } catch (err) {
      const errMsg = err?.message || 'Gagal mengirim email uji coba.';
      setTestFeedback({ type: 'error', text: errMsg });
      if (onNotifyToast) {
        onNotifyToast({
          type: 'error',
          title: 'Gagal Mengirim Email',
          message: errMsg,
        });
      }
    } finally {
      setIsSendingTest(false);
    }
  };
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
          <div
            className={`w-full ${
              isYunanAccount && accountModalTab === 'notifications' ? 'max-w-lg' : 'max-w-sm'
            } max-h-[90vh] overflow-y-auto bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-5 animate-scale-up transition-all`}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {isYunanAccount ? 'Pengaturan Akun' : 'Akun & Tampilan'}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  {isYunanAccount
                    ? 'Kelola tampilan aplikasi dan notifikasi email otomatis'
                    : 'Kelola info akun dan tema aplikasi'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsAccountModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Tab Switcher (khusus akun Yunan/Khanif) */}
            {isYunanAccount && (
              <div className="inline-flex w-full p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 text-xs font-medium">
                <button
                  type="button"
                  onClick={() => setAccountModalTab('appearance')}
                  className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                    accountModalTab === 'appearance'
                      ? 'glossy-blue'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Tampilan</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAccountModalTab('notifications');
                    setTestFeedback(null);
                  }}
                  className={`flex-1 py-2 rounded-xl transition-all flex items-center justify-center gap-1.5 ${
                    accountModalTab === 'notifications'
                      ? 'glossy-blue'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>Notifikasi Email</span>
                </button>
              </div>
            )}

            {/* TAB 1: Tampilan */}
            {(!isYunanAccount || accountModalTab === 'appearance') && (
              <>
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
              </>
            )}

            {/* TAB 2: Pengaturan Notifikasi Email & Uji Kirim (khusus akun Yunan/Khanif) */}
            {isYunanAccount && accountModalTab === 'notifications' && (
              <div className="space-y-4">
                {/* Server Mailer Status Banner */}
                {mailerStatus && (
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl border text-xs flex items-start gap-2.5 ${
                      mailerStatus.configured
                        ? 'bg-sky-50/70 border-sky-200 text-sky-800'
                        : 'bg-amber-50 border-amber-200 text-amber-800'
                    }`}
                  >
                    {mailerStatus.configured ? (
                      <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    )}
                    <div className="leading-relaxed">
                      {mailerStatus.configured ? (
                        <>
                          <span className="font-semibold">Pengirim aktif</span> ({mailerStatus.provider === 'gmail' ? 'Gmail SMTP' : 'Resend'}):{' '}
                          <span className="font-medium">{mailerStatus.sender}</span>
                        </>
                      ) : (
                        <>
                          <span className="font-semibold">Pengirim email belum dikonfigurasi.</span> Tambahkan{' '}
                          <code className="px-1 py-0.5 rounded bg-amber-100/80 text-[10px]">GMAIL_USER</code> &amp;{' '}
                          <code className="px-1 py-0.5 rounded bg-amber-100/80 text-[10px]">GMAIL_APP_PASSWORD</code> di{' '}
                          <code className="px-1 py-0.5 rounded bg-amber-100/80 text-[10px]">.env.local</code>.
                        </>
                      )}
                    </div>
                  </div>
                )}

                {/* Form Alamat Email Tujuan */}
                <form onSubmit={handleSaveNotifSettings} className="space-y-3.5">
                  {/* Master Toggle */}
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl glossy-blue flex items-center justify-center shrink-0">
                        <Bell className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-900">Notifikasi Email Otomatis</p>
                        <p className="text-[11px] text-slate-500">Kirim pengingat terjadwal ke Gmail</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={notifForm.enabled}
                      onClick={() => setNotifForm((prev) => ({ ...prev, enabled: !prev.enabled }))}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notifForm.enabled ? 'bg-sky-600' : 'bg-slate-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          notifForm.enabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>

                  {/* Email Tujuan Yunan (Khanif) */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 block">
                      Email Tujuan Akun Yunan (Khanif)
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        value={notifForm.user1_email}
                        onChange={(e) => setNotifForm((prev) => ({ ...prev, user1_email: e.target.value }))}
                        placeholder="contoh: yunan@gmail.com"
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  {/* Email Tujuan Arum */}
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700 block">
                      Email Tujuan Akun Arum
                    </label>
                    <div className="relative">
                      <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        type="email"
                        value={notifForm.user2_email}
                        onChange={(e) => setNotifForm((prev) => ({ ...prev, user2_email: e.target.value }))}
                        placeholder="contoh: arum@gmail.com"
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  {/* Jenis Pengingat */}
                  <div className="space-y-1.5">
                    <span className="text-[11px] font-semibold text-slate-600 block">
                      Pengingat yang Dikirim Otomatis
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                      {[
                        { key: 'notify_daily_message', label: 'Pesan Harian' },
                        { key: 'notify_habits', label: 'Habit Harian' },
                        { key: 'notify_tasks', label: 'Kegiatan Harian' },
                        { key: 'notify_assignments', label: 'Tugas Kuliah' },
                        { key: 'notify_agenda', label: 'Agenda Kalender' },
                      ].map((item) => (
                        <label
                          key={item.key}
                          className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200/70 cursor-pointer hover:border-sky-300 transition-colors"
                        >
                          <input
                            type="checkbox"
                            checked={Boolean(notifForm[item.key])}
                            onChange={(e) =>
                              setNotifForm((prev) => ({ ...prev, [item.key]: e.target.checked }))
                            }
                            className="rounded border-slate-300 text-sky-600 focus:ring-sky-500"
                          />
                          <span className="text-slate-700 font-medium">{item.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingNotif}
                    className="w-full py-2.5 px-4 rounded-xl glossy-blue text-xs font-medium flex items-center justify-center gap-2 transition-all active:translate-y-[1px] disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isSavingNotif ? 'Menyimpan...' : 'Simpan Pengaturan Email'}</span>
                  </button>
                </form>

                {/* Seksi Uji Kirim Pesan */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div>
                    <h4 className="text-xs font-semibold text-slate-900">Uji Kirim Pesan Email</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Coba kirim email pengingat langsung ke Gmail untuk memastikan template &amp; pengiriman berjalan lancar.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-600 block">Tujuan Uji Coba</label>
                      <select
                        value={testTarget}
                        onChange={(e) => setTestTarget(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                      >
                        <option value="user2">Akun Arum</option>
                        <option value="user1">Akun Yunan (Khanif)</option>
                        <option value="both">Keduanya (Yunan &amp; Arum)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[11px] font-medium text-slate-600 block">Template Uji Coba</label>
                      <select
                        value={testScenario}
                        onChange={(e) => setTestScenario(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                      >
                        <option value="full">Ringkasan Lengkap (Contoh)</option>
                        <option value="message">Belum Kirim Pesan (Contoh)</option>
                        <option value="activities">Aktivitas Belum Selesai (Contoh)</option>
                        <option value="live">Data Real Hari Ini (Supabase)</option>
                      </select>
                    </div>
                  </div>

                  {testFeedback && (
                    <div
                      className={`px-3 py-2 rounded-xl text-xs flex items-start gap-2 ${
                        testFeedback.type === 'success'
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                          : 'bg-red-50 border border-red-200 text-red-700'
                      }`}
                    >
                      {testFeedback.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{testFeedback.text}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleSendTestEmail}
                      disabled={isSendingTest}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>{isSendingTest ? 'Mengirim email...' : 'Kirim Email Uji Coba'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsAccountModalOpen(false)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                    >
                      Tutup
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};
