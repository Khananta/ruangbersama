'use client';

import React, { useState, useMemo } from 'react';
import { HabitCard } from './HabitCard';
import { PartnerHabitCard } from './PartnerHabitCard';
import { DailyMessageModal } from './DailyMessageModal';
import { 
  Plus, 
  Sparkles, 
  Heart, 
  CheckCircle2, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  MessageSquareHeart, 
  Edit3,
  Calendar as CalendarIcon,
  Check
} from 'lucide-react';
import { LOCAL_PROFILES } from '../lib/supabaseClient';
import { ConfirmModal } from './ConfirmModal';
import { HeartSolidIcon, SendSolidIcon, CalendarSolidIcon, ClockSolidIcon } from './SolidIcons';

const formatMessageTime = (msg) => {
  const ts = msg?.updated_at || msg?.created_at;
  if (!ts) return '';
  const d = new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

// Helper: Format Date object to local YYYY-MM-DD string safely without UTC offset shift
const toLocalDateString = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper: Parse YYYY-MM-DD string to local Date object
const parseLocalDateString = (str) => {
  if (!str) return new Date();
  const [year, month, day] = str.split('-').map(Number);
  return new Date(year, month - 1, day);
};

// Build a dynamic 9-day strip centered on selected date
const buildDateStrip = (centerDateStr) => {
  const center = parseLocalDateString(centerDateStr);
  const todayStr = toLocalDateString(new Date());
  const days = [];
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  for (let offset = -4; offset <= 4; offset++) {
    const d = new Date(center);
    d.setDate(center.getDate() + offset);
    const dateStr = toLocalDateString(d);
    days.push({
      day: dayNames[d.getDay()],
      date: d.getDate(),
      dateStr: dateStr,
      isToday: dateStr === todayStr,
      isSelected: dateStr === centerDateStr,
    });
  }
  return days;
};

export const DualDashboard = ({
  currentUser,
  profiles,
  habits = [],
  habitLogs = [],
  onToggleHabit,
  onOpenAddHabit,
  onOpenEditHabit,
  onDeleteHabit,
  saveDailyJournal,
  dailyJournals = [],
}) => {
  const todayStr = toLocalDateString(new Date());
  const [selectedDateStr, setSelectedDateStr] = useState(todayStr);
  const [isDailyMessageModalOpen, setIsDailyMessageModalOpen] = useState(false);
  const [deletingHabit, setDeletingHabit] = useState(null);
  const [uncheckingHabit, setUncheckingHabit] = useState(null);

  const userEmail = currentUser?.email?.toLowerCase() || '';
  const myId = currentUser?.id || null;
  const isKhanif = userEmail.includes('khanif');

  // Resolve my profile & partner profile dynamically
  const isUser1 = (myId && profiles?.user1?.id === myId) || 
                  (userEmail && profiles?.user1?.email?.toLowerCase() === userEmail) ||
                  isKhanif;

  const myProfile = isUser1
    ? (profiles?.user1 || LOCAL_PROFILES['khanif@gmail.com'] || { name: 'Khanif' })
    : (profiles?.user2 || LOCAL_PROFILES['arum@gmail.com'] || { name: 'Arum' });

  const partnerProfile = isUser1
    ? (profiles?.user2 || LOCAL_PROFILES['arum@gmail.com'] || { name: 'Arum' })
    : (profiles?.user1 || LOCAL_PROFILES['khanif@gmail.com'] || { name: 'Khanif' });

  const effectiveMyId = myId || myProfile?.id;
  const partnerId = partnerProfile?.id;

  const dateStrip = useMemo(() => buildDateStrip(selectedDateStr), [selectedDateStr]);

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  const handlePrevDay = () => {
    const d = parseLocalDateString(selectedDateStr);
    d.setDate(d.getDate() - 1);
    setSelectedDateStr(toLocalDateString(d));
  };

  const handleNextDay = () => {
    const d = parseLocalDateString(selectedDateStr);
    d.setDate(d.getDate() + 1);
    setSelectedDateStr(toLocalDateString(d));
  };

  const handleToday = () => {
    setSelectedDateStr(todayStr);
  };

  // Helper: check if a habit belongs to the current user
  const isMyHabit = (h) => {
    const uid = String(h.user_id || '');
    return (effectiveMyId && uid === String(effectiveMyId)) ||
           (myProfile?.id && uid === String(myProfile.id)) ||
           (isKhanif && (uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3' || uid.includes('khanif') || uid.startsWith('1111'))) ||
           (!isKhanif && (uid === 'afc77284-caab-413b-be18-38f14ca07fc2' || uid.includes('arum') || uid.startsWith('2222')));
  };

  const myHabits = habits.filter(isMyHabit);
  const partnerHabits = habits.filter((h) => !isMyHabit(h));

  // Helper: check if a log is for current user on the selected date
  const isMyLogForDate = (log) => {
    if (log.completed_at !== selectedDateStr) return false;
    const uid = String(log.user_id || '');
    return (effectiveMyId && uid === String(effectiveMyId)) ||
           (myProfile?.id && uid === String(myProfile.id)) ||
           (isKhanif && (uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3' || uid.includes('khanif') || uid.startsWith('1111'))) ||
           (!isKhanif && (uid === 'afc77284-caab-413b-be18-38f14ca07fc2' || uid.includes('arum') || uid.startsWith('2222')));
  };

  const isPartnerLogForDate = (log) => {
    if (log.completed_at !== selectedDateStr) return false;
    return !isMyLogForDate(log);
  };

  const myCompletedIds = habitLogs
    .filter(isMyLogForDate)
    .map((l) => String(l.habit_id));

  const partnerCompletedIds = habitLogs
    .filter(isPartnerLogForDate)
    .map((l) => String(l.habit_id));

  const myProgress = myHabits.length > 0
    ? Math.round((myCompletedIds.length / myHabits.length) * 100)
    : 0;

  const partnerProgress = partnerHabits.length > 0
    ? Math.round((partnerCompletedIds.length / partnerHabits.length) * 100)
    : 0;

  // Resolve daily message
  const isMyJournal = (j) => {
    const uid = String(j.user_id || '');
    return (effectiveMyId && uid === String(effectiveMyId)) ||
           (myProfile?.id && uid === String(myProfile.id)) ||
           (isKhanif && (uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3' || uid.includes('khanif') || uid.startsWith('1111'))) ||
           (!isKhanif && (uid === 'afc77284-caab-413b-be18-38f14ca07fc2' || uid.includes('arum') || uid.startsWith('2222')));
  };

  const myDailyMessage = useMemo(() => {
    return (dailyJournals || []).find(
      (j) => isMyJournal(j) && j.date === selectedDateStr
    );
  }, [dailyJournals, selectedDateStr, effectiveMyId, myProfile?.id, isKhanif]);

  const partnerDailyMessage = useMemo(() => {
    return (dailyJournals || []).find(
      (j) => !isMyJournal(j) && j.date === selectedDateStr
    );
  }, [dailyJournals, selectedDateStr, effectiveMyId, myProfile?.id, isKhanif]);

  const selectedDate = parseLocalDateString(selectedDateStr);
  const today = parseLocalDateString(todayStr);
  const isSelectedToday = selectedDateStr === todayStr;

  const diffDays = Math.round((today.getTime() - selectedDate.getTime()) / (1000 * 3600 * 24));
  const canToggleHabit = diffDays >= 0 && diffDays <= 2;

  const totalCombinedHabits = myHabits.length + partnerHabits.length;
  const totalCombinedCompleted = myCompletedIds.length + partnerCompletedIds.length;
  const combinedProgress = totalCombinedHabits > 0
    ? Math.round((totalCombinedCompleted / totalCombinedHabits) * 100)
    : 0;

  // 7-day consistency for the logged-in user ending on selectedDateStr
  const weeklyStats = useMemo(() => {
    const end = parseLocalDateString(selectedDateStr);
    const dateSet = new Set();
    for (let i = 0; i < 7; i++) {
      const d = new Date(end);
      d.setDate(end.getDate() - i);
      dateSet.add(toLocalDateString(d));
    }
    const myHabitIdSet = new Set(myHabits.map((h) => String(h.id)));
    const completedSet = new Set();
    habitLogs.forEach((log) => {
      if (dateSet.has(log.completed_at) && myHabitIdSet.has(String(log.habit_id))) {
        const uid = String(log.user_id || '');
        const belongsToMe =
          (effectiveMyId && uid === String(effectiveMyId)) ||
          (myProfile?.id && uid === String(myProfile.id)) ||
          (isKhanif && (uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3' || uid.includes('khanif') || uid.startsWith('1111'))) ||
          (!isKhanif && (uid === 'afc77284-caab-413b-be18-38f14ca07fc2' || uid.includes('arum') || uid.startsWith('2222')));
        if (belongsToMe) {
          completedSet.add(`${log.completed_at}_${log.habit_id}`);
        }
      }
    });
    const expected = myHabits.length * 7;
    const rate = expected > 0 ? Math.round((completedSet.size / expected) * 100) : 0;
    return { completed: completedSet.size, expected, rate };
  }, [selectedDateStr, myHabits, habitLogs, effectiveMyId, myProfile?.id, isKhanif]);

  return (
    <div className="w-full space-y-5 font-sans">

      {/* ── CLEAN HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            {isSelectedToday ? 'Kebiasaan Hari Ini' : 'Riwayat Kebiasaan'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Pantau konsistensi dan perkembangan ritme harian berdua
          </p>
        </div>

        <button
          onClick={onOpenAddHabit}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glossy-blue font-medium text-xs transition-all duration-150 active:translate-y-[1px] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>Tambah habit</span>
        </button>
      </div>

      {/* ── TOP BENTO KPI ROW (4 Unified Cards, Active User Leftmost in Blue Gradient) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1 (Leftmost - Active Logged-In Account): Soft Glossy 3D Sky Cushion (Matches Checked Habit) */}
        <div className="p-5 rounded-2xl glossy-sky-soft flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-sky-800 truncate">
              Progress {myProfile.name}
            </span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl glossy-blue tabular-nums shrink-0">
              {myCompletedIds.length}/{myHabits.length}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{myProgress}%</span>
              <span className="text-xs text-slate-600">selesai hari ini</span>
            </div>
            <div className="w-full h-2 bg-white/85 border border-sky-200/80 rounded-full overflow-hidden mt-2.5 p-[1px]">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${myProgress}%` }} />
            </div>
          </div>
        </div>

        {/* Card 2: Partner Progress */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Progress {partnerProfile.name}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {partnerCompletedIds.length}/{partnerHabits.length}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{partnerProgress}%</span>
              <span className="text-xs text-slate-500">selesai hari ini</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${partnerProgress}%` }} />
            </div>
          </div>
        </div>

        {/* Card 3: Sinergi Berdua (Unified font size & layout) */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Sinergi berdua
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {totalCombinedCompleted}/{totalCombinedHabits}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{combinedProgress}%</span>
              <span className="text-xs text-slate-500">pencapaian bersama</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${combinedProgress}%` }} />
            </div>
          </div>
        </div>

        {/* Card 4: Konsistensi 7 Hari */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Konsistensi 7 hari
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {weeklyStats.completed}/{weeklyStats.expected}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{weeklyStats.rate}%</span>
              <span className="text-xs text-slate-500">rata-rata mingguan</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${weeklyStats.rate}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── SCHEDULE / 7-DAY DATE NAVIGATOR (Enhanced Visual & Progress Dots) ── */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
              <CalendarSolidIcon className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-slate-900">
              {monthNames[selectedDate.getMonth()]} {selectedDate.getFullYear()}
            </span>
            {!canToggleHabit && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl bg-slate-100 text-slate-600 border border-slate-200">
                Riwayat terkunci (hanya lihat)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <input
              type="date"
              value={selectedDateStr}
              onChange={(e) => e.target.value && setSelectedDateStr(e.target.value)}
              className="h-9 px-3 rounded-2xl text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700 hover:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer transition-colors"
              title="Pilih tanggal langsung dari kalender"
            />

            <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-slate-50/80 p-0.5">
              <button
                onClick={handlePrevDay}
                className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white hover:shadow-2xs text-slate-600 transition-all"
                title="Hari sebelumnya"
              >
                <ChevronLeft className="w-4 h-4 stroke-[1.75]" />
              </button>
              <button
                onClick={handleNextDay}
                className="w-8 h-8 rounded-xl flex items-center justify-center hover:bg-white hover:shadow-2xs text-slate-600 transition-all"
                title="Hari berikutnya"
              >
                <ChevronRight className="w-4 h-4 stroke-[1.75]" />
              </button>
            </div>

            {!isSelectedToday && (
              <button
                onClick={handleToday}
                className="h-9 px-3.5 rounded-2xl text-xs font-medium glossy-blue transition-all duration-150 active:translate-y-[1px] whitespace-nowrap"
              >
                Hari ini
              </button>
            )}
          </div>
        </div>

        {/* 9-Day Strip with Real Progress Indicators */}
        <div className="grid grid-cols-5 sm:grid-cols-9 gap-2">
          {dateStrip.map((item) => {
            const dayLogsCount = habitLogs.filter((l) => {
              if (l.completed_at !== item.dateStr) return false;
              const uid = String(l.user_id || '');
              return (
                (effectiveMyId && uid === String(effectiveMyId)) ||
                (myProfile?.id && uid === String(myProfile.id)) ||
                (isKhanif && (uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3' || uid.includes('khanif') || uid.startsWith('1111'))) ||
                (!isKhanif && (uid === 'afc77284-caab-413b-be18-38f14ca07fc2' || uid.includes('arum') || uid.startsWith('2222')))
              );
            }).length;
            const dayPct = myHabits.length > 0 ? Math.min(100, Math.round((dayLogsCount / myHabits.length) * 100)) : 0;

            return (
              <button
                key={item.dateStr}
                onClick={() => setSelectedDateStr(item.dateStr)}
                className={`py-2.5 px-1.5 rounded-2xl flex flex-col items-center justify-center gap-1.5 border text-xs transition-all duration-150 ${
                  item.isSelected
                    ? 'glossy-blue font-semibold active:translate-y-[1px]'
                    : item.isToday
                    ? 'bg-sky-50/70 border-sky-200 text-sky-800 hover:bg-sky-100/70 font-semibold shadow-2xs'
                    : 'bg-white border-slate-200/80 text-slate-600 hover:border-sky-300 hover:bg-sky-50/30 font-medium shadow-2xs'
                }`}
              >
                <div className="flex items-center gap-1">
                  <span className={`text-[10px] ${item.isSelected ? 'text-sky-100' : 'text-slate-400'}`}>
                    {item.day}
                  </span>
                  {item.isToday && (
                    <span className={`w-1.5 h-1.5 rounded-full ${item.isSelected ? 'bg-white' : 'bg-sky-600'}`} />
                  )}
                </div>
                <span className="text-[15px] font-semibold tabular-nums leading-none">
                  {item.date}
                </span>
                {/* Mini Habit Completion Bar */}
                <div className={`w-7 h-1 rounded-full overflow-hidden ${item.isSelected ? 'bg-white/25' : 'bg-slate-100'}`}>
                  <div
                    className={`h-full rounded-full transition-[width] duration-300 ${
                      item.isSelected ? 'bg-white' : dayPct > 0 ? 'bg-sky-500' : 'bg-transparent'
                    }`}
                    style={{ width: `${dayPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── HABIT VIEWS & DAILY NOTE ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

        {/* ── HABIT CARDS (8 Cols) - Both User (Active) and Partner (Subdued) directly displayed ── */}
        <div className="lg:col-span-8 space-y-5">
          
          {/* Section 1: Habit Kamu (Active / High Contrast) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-sm font-semibold text-slate-900">
                  Habit Kamu
                </h2>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 tabular-nums">
                  {myCompletedIds.length}/{myHabits.length} selesai
                </span>
              </div>
            </div>

            {myHabits.length === 0 ? (
              <div className="p-8 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 text-center space-y-2">
                <div className="w-10 h-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <CheckCircle2 className="w-5 h-5 stroke-[1.5]" />
                </div>
                <p className="text-xs font-medium text-slate-600">Belum ada habit yang dibuat</p>
                <button
                  onClick={onOpenAddHabit}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-medium shadow-xs inline-flex items-center gap-1.5 transition-colors duration-150"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2]" />
                  <span>Tambah habit baru</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {myHabits.map((habit) => {
                  const isHabitDone = myCompletedIds.includes(String(habit.id));
                  return (
                    <HabitCard
                      key={habit.id}
                      habit={habit}
                      isCompleted={isHabitDone}
                      onToggle={(id) => {
                        if (isHabitDone) {
                          setUncheckingHabit(habit);
                        } else {
                          onToggleHabit(id, myId, selectedDateStr);
                        }
                      }}
                      onEdit={(h) => onOpenEditHabit && onOpenEditHabit(h)}
                      onDelete={(h) => setDeletingHabit(h)}
                      canToggle={canToggleHabit}
                      isToday={isSelectedToday}
                    />
                  );
                })}
              </div>
            )}
          </div>

          {/* Section 2: Habit Pasangan (Subdued/Muted yet monitorable) */}
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/70 opacity-85 hover:opacity-100 transition-opacity duration-200 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-sm font-semibold text-slate-700">
                  Habit {partnerProfile.name}
                </h2>
                <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl bg-white text-slate-500 border border-slate-200 tabular-nums">
                  {partnerCompletedIds.length}/{partnerHabits.length} selesai
                </span>
              </div>
            </div>

            {partnerHabits.length === 0 ? (
              <div className="p-8 rounded-2xl bg-white/70 border border-dashed border-slate-200 text-center space-y-2">
                <div className="w-10 h-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <Heart className="w-5 h-5 stroke-[1.5]" />
                </div>
                <p className="text-xs text-slate-500">{partnerProfile.name} belum memiliki habit</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {partnerHabits.map((habit) => (
                  <PartnerHabitCard
                    key={habit.id}
                    habit={habit}
                    isCompleted={partnerCompletedIds.includes(String(habit.id))}
                    partnerName={partnerProfile.name}
                  />
                ))}
              </div>
            )}
          </div>

        </div>

        {/* ── SIDEBAR: PESAN KESUKAANMU (4 Cols) ── */}
        <div className="lg:col-span-4 space-y-4">
          
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 aspect-square rounded-xl glossy-blue flex items-center justify-center shrink-0">
                  <HeartSolidIcon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm leading-tight">
                    Pesan kesukaanmu
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Catatan manis harian berdua</p>
                </div>
              </div>
              <span className={`text-[11px] font-medium px-2.5 py-1 rounded-xl shrink-0 ${isSelectedToday ? 'bg-sky-50 text-sky-700 border border-sky-200' : 'bg-slate-100 text-slate-600 border border-slate-200/70'}`}>
                {isSelectedToday ? 'Hari ini' : `${selectedDate.getDate()} ${monthNames[selectedDate.getMonth()].slice(0, 3)}`}
              </span>
            </div>

            {/* Pesan dari Pasangan (Matches Checked Habit .glossy-sky-soft when active) */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600">
                  Dari {partnerProfile?.name || 'Pasangan'}
                </span>
              </div>

              {partnerDailyMessage?.content ? (
                <div className="p-4 rounded-2xl glossy-sky-soft space-y-2">
                  <p className="text-xs text-slate-800 leading-relaxed font-medium italic whitespace-pre-wrap">
                    "{partnerDailyMessage.content}"
                  </p>
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    {formatMessageTime(partnerDailyMessage) ? (
                      <span className="text-[11px] text-sky-700/80 flex items-center gap-1 tabular-nums">
                        <ClockSolidIcon className="w-3 h-3" />
                        <span>{formatMessageTime(partnerDailyMessage)}</span>
                      </span>
                    ) : <span />}
                    <p className="text-[11px] text-sky-700 font-semibold">
                      ~ {partnerProfile?.name}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-5 rounded-2xl bg-slate-50/60 border border-dashed border-slate-200 text-center space-y-2">
                  <div className="w-9 h-9 mx-auto rounded-xl bg-white border border-slate-200/80 shadow-2xs flex items-center justify-center text-slate-400">
                    <HeartSolidIcon className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Belum ada pesan dari {partnerProfile?.name || 'pasangan'}
                  </p>
                </div>
              )}
            </div>

            {/* Pesan Kamu */}
            <div className="pt-1">
              {myDailyMessage?.content ? (
                <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] text-slate-500 font-medium">
                      Pesanmu untuk {partnerProfile?.name}
                    </span>
                    <button
                      onClick={() => setIsDailyMessageModalOpen(true)}
                      className="px-2.5 py-1 rounded-xl bg-white border border-slate-200 hover:border-sky-300 hover:bg-sky-50/50 text-[11px] font-medium text-sky-700 shadow-2xs shrink-0 flex items-center gap-1 transition-colors duration-150"
                    >
                      <Edit3 className="w-3 h-3 stroke-[1.75]" />
                      <span>Ubah</span>
                    </button>
                  </div>
                  <p className="text-xs text-slate-800 leading-relaxed italic whitespace-pre-wrap">
                    "{myDailyMessage.content}"
                  </p>
                  {formatMessageTime(myDailyMessage) && (
                    <div className="flex items-center justify-end gap-1 text-[11px] text-slate-400 tabular-nums">
                      <ClockSolidIcon className="w-3 h-3" />
                      <span>Diunggah {formatMessageTime(myDailyMessage)}</span>
                    </div>
                  )}
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsDailyMessageModalOpen(true)}
                  className="w-full py-2.5 px-4 rounded-xl glossy-blue text-xs font-medium transition-all duration-150 active:translate-y-[1px] flex items-center justify-center gap-2"
                >
                  <SendSolidIcon className="w-3.5 h-3.5" />
                  <span>Tulis pesan untuk {partnerProfile?.name || 'Pasangan'}</span>
                </button>
              )}
            </div>
          </div>

        </div>

      </div>

      {/* Daily Message Modal */}
      <DailyMessageModal
        isOpen={isDailyMessageModalOpen}
        onClose={() => setIsDailyMessageModalOpen(false)}
        onSave={saveDailyJournal}
        initialContent={myDailyMessage?.content || ''}
        partnerName={partnerProfile?.name || 'Pasangan'}
        selectedDateStr={selectedDateStr}
        isToday={isSelectedToday}
      />

      {/* Confirmation Modal (Delete Habit) */}
      <ConfirmModal
        isOpen={Boolean(deletingHabit)}
        onClose={() => setDeletingHabit(null)}
        onConfirm={() => {
          if (deletingHabit) {
            onDeleteHabit(deletingHabit.id);
            setDeletingHabit(null);
          }
        }}
        title="Hapus habit"
        message={`Apakah kamu yakin ingin menghapus habit "${deletingHabit?.title}"? Riwayat centang habit ini juga akan terhapus.`}
        confirmText="Hapus habit"
        cancelText="Batal"
      />

      {/* Confirmation Modal (Uncheck Habit) */}
      <ConfirmModal
        isOpen={Boolean(uncheckingHabit)}
        onClose={() => setUncheckingHabit(null)}
        onConfirm={() => {
          if (uncheckingHabit) {
            onToggleHabit(uncheckingHabit.id, myId, selectedDateStr);
            setUncheckingHabit(null);
          }
        }}
        type="warning"
        title="Batalkan aktivitas"
        message={`Apakah kamu yakin untuk membatalkan aktivitas "${uncheckingHabit?.title}"?`}
        confirmText="Ya, batalkan"
        cancelText="Tidak"
      />
    </div>
  );
};
