'use client';

import React, { useState, useMemo } from 'react';
import { Plus, Trash2, CheckCircle2, ChevronLeft, ChevronRight, Clock, CheckSquare, Edit3, Check } from 'lucide-react';
import { AddDailyTaskModal } from './AddDailyTaskModal';
import { LOCAL_PROFILES } from '../lib/supabaseClient';
import { ConfirmModal } from './ConfirmModal';
import { CalendarSolidIcon, HeartSolidIcon } from './SolidIcons';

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

// Build a dynamic 11-day strip centered around the selected date
const buildDateStrip = (centerDateStr) => {
  const center = parseLocalDateString(centerDateStr);
  const todayStr = toLocalDateString(new Date());
  const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
  const days = [];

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

export const DailyTasks = ({
  currentUser,
  dailyTasks = [],
  onAddTask,
  onEditTask,
  onToggleTask,
  onDeleteTask,
  profiles,
}) => {
  const todayStr = toLocalDateString(new Date());
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deletingTask, setDeletingTask] = useState(null);

  const userEmail = currentUser?.email?.toLowerCase() || '';
  const myId = currentUser?.id || null;

  // Resolve my profile & partner profile dynamically
  const isUser1 = (myId && profiles?.user1?.id === myId) || 
                  (userEmail && profiles?.user1?.email?.toLowerCase() === userEmail) ||
                  userEmail.includes('khanif');

  const myProfile = isUser1
    ? (profiles?.user1 || LOCAL_PROFILES['khanif@gmail.com'] || { name: 'Khanif' })
    : (profiles?.user2 || LOCAL_PROFILES['arum@gmail.com'] || { name: 'Arum' });

  const partnerProfile = isUser1
    ? (profiles?.user2 || LOCAL_PROFILES['arum@gmail.com'] || { name: 'Arum' })
    : (profiles?.user1 || LOCAL_PROFILES['khanif@gmail.com'] || { name: 'Khanif' });

  const effectiveMyId = myId || myProfile?.id;
  const partnerId = partnerProfile?.id;

  const isKhanif = userEmail.includes('khanif');

  // Filter tasks by selected date & user
  const isMyTask = (t) => {
    const uid = String(t.user_id || '');
    return (effectiveMyId && uid === String(effectiveMyId)) ||
           (myProfile?.id && uid === String(myProfile.id)) ||
           (isKhanif && (uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3' || uid.includes('khanif') || uid.startsWith('1111'))) ||
           (!isKhanif && (uid === 'afc77284-caab-413b-be18-38f14ca07fc2' || uid.includes('arum') || uid.startsWith('2222')));
  };

  const isPartnerTask = (t) => !isMyTask(t);

  const myTasks = dailyTasks.filter(
    (t) => isMyTask(t) && (t.date === selectedDate || t.task_date === selectedDate)
  );

  const partnerTasks = dailyTasks.filter(
    (t) => isPartnerTask(t) && (t.date === selectedDate || t.task_date === selectedDate)
  );

  const myDoneCount = myTasks.filter((t) => t.is_completed).length;
  const partnerDoneCount = partnerTasks.filter((t) => t.is_completed).length;

  const myProgress = myTasks.length > 0 ? Math.round((myDoneCount / myTasks.length) * 100) : 0;
  const partnerProgress = partnerTasks.length > 0 ? Math.round((partnerDoneCount / partnerTasks.length) * 100) : 0;

  const handlePrevDay = () => {
    const d = parseLocalDateString(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(toLocalDateString(d));
  };

  const handleNextDay = () => {
    const d = parseLocalDateString(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(toLocalDateString(d));
  };

  const handleToday = () => {
    setSelectedDate(todayStr);
  };

  const dateStrip = useMemo(() => buildDateStrip(selectedDate), [selectedDate]);

  const dateObj = parseLocalDateString(selectedDate);
  const formattedDate = dateObj.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const isSelectedToday = selectedDate === todayStr;

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  // Calculate day difference for max 2 days editability
  const today = parseLocalDateString(todayStr);
  const diffDays = Math.round((today.getTime() - dateObj.getTime()) / (1000 * 3600 * 24));
  const canToggleTasks = diffDays >= 0 && diffDays <= 2;

  return (
    <div className="w-full space-y-5 font-sans">
      
      {/* ── CLEAN HEADER (Matches Habit Dashboard) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Kegiatan Harian
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Catat to-do dan agenda harian berdua secara sinkron
          </p>
        </div>

        <button
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glossy-blue font-medium text-xs transition-all duration-150 active:translate-y-[1px] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>Tambah kegiatan</span>
        </button>
      </div>

      {/* ── TOP BENTO KPI ROW (4 Cards: Progress & Total Kegiatan Masing-Masing) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Card 1 (Active User): Soft Glossy 3D Sky Cushion */}
        <div className="p-5 rounded-2xl glossy-sky-soft flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-sky-800 truncate">
              Kegiatan {myProfile.name}
            </span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl glossy-blue tabular-nums shrink-0">
              {myDoneCount}/{myTasks.length}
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
              Kegiatan {partnerProfile.name}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {partnerDoneCount}/{partnerTasks.length}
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

        {/* Card 3: Total Kegiatan Kamu Hari Ini */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Total {myProfile.name}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200/70 tabular-nums shrink-0">
              {myTasks.length - myDoneCount} tersisa
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{myTasks.length}</span>
              <span className="text-xs text-slate-500">kegiatan hari ini</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${myProgress}%` }} />
            </div>
          </div>
        </div>

        {/* Card 4: Total Kegiatan Pasangan Hari Ini */}
        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Total {partnerProfile.name}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {partnerTasks.length - partnerDoneCount} tersisa
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{partnerTasks.length}</span>
              <span className="text-xs text-slate-500">kegiatan hari ini</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${partnerProgress}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── SCHEDULE / 9-DAY DATE NAVIGATOR (Matches Habit Calendar Strip) ── */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
              <CalendarSolidIcon className="w-4 h-4" />
            </div>
            <span className="text-sm font-semibold text-slate-900">
              {monthNames[dateObj.getMonth()]} {dateObj.getFullYear()}
            </span>
            {!canToggleTasks && (
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl bg-slate-100 text-slate-600 border border-slate-200">
                Riwayat terkunci (hanya lihat)
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
              className="h-9 px-3 rounded-2xl text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700 hover:border-sky-300 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer transition-colors"
              title="Pilih tanggal langsung"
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
            const dayTasks = dailyTasks.filter(
              (t) => isMyTask(t) && (t.date === item.dateStr || t.task_date === item.dateStr)
            );
            const dayDone = dayTasks.filter((t) => t.is_completed).length;
            const dayPct = dayTasks.length > 0 ? Math.min(100, Math.round((dayDone / dayTasks.length) * 100)) : 0;

            return (
              <button
                key={item.dateStr}
                onClick={() => setSelectedDate(item.dateStr)}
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

      {/* ── Dua Kolom Kegiatan (Kamu Aktif & Pasangan Subdued) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">

        {/* ── Kolom Kiri: Kegiatan Kamu (Active / High Contrast) ── */}
        <div className="p-4 sm:p-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-semibold text-slate-900">
                Kegiatan {myProfile.name}
              </h2>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 tabular-nums">
                {myDoneCount}/{myTasks.length} selesai
              </span>
            </div>

            {myTasks.length > 0 && (
              <span className="text-xs font-semibold text-sky-700 tabular-nums">
                {myProgress}%
              </span>
            )}
          </div>

          {/* Tasks List */}
          <div className="space-y-2.5 min-h-[180px]">
            {myTasks.length === 0 ? (
              <div className="text-center py-10 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 space-y-2">
                <div className="w-10 h-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <CheckSquare className="w-5 h-5 stroke-[1.5]" />
                </div>
                <p className="text-xs font-medium text-slate-600">Belum ada kegiatan di tanggal ini</p>
                <button
                  onClick={() => setIsAddModalOpen(true)}
                  className="px-4 py-2 rounded-xl glossy-blue text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-150 active:translate-y-[1px]"
                >
                  <Plus className="w-3.5 h-3.5 stroke-[2]" />
                  <span>Tambah kegiatan</span>
                </button>
              </div>
            ) : (
              myTasks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => canToggleTasks && onToggleTask(task.id, !task.is_completed)}
                  className={`group relative p-3.5 rounded-2xl border transition-colors duration-300 flex items-center justify-between gap-3 ${
                    task.is_completed
                      ? 'bg-white border-sky-300/80 shadow-xs'
                      : canToggleTasks
                      ? 'bg-white border-slate-200/80 hover:border-sky-300 shadow-xs cursor-pointer'
                      : 'bg-slate-50/80 border-slate-200 opacity-80 cursor-not-allowed'
                  }`}
                >
                  {/* Flowing Soft Glossy Sky Fill Layer */}
                  <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
                    <div
                      className={`absolute inset-0 glossy-sky-soft rounded-2xl origin-left transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        task.is_completed ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                      }`}
                    />
                  </div>

                  <div className="relative z-10 flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      disabled={!canToggleTasks}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (canToggleTasks) onToggleTask(task.id, !task.is_completed);
                      }}
                      className={`w-6 h-6 rounded-xl flex items-center justify-center transition-all shrink-0 ${
                        task.is_completed
                          ? 'glossy-blue'
                          : canToggleTasks
                          ? 'border border-slate-300 bg-white hover:border-sky-400'
                          : 'border border-slate-200 bg-slate-100 cursor-not-allowed'
                      }`}
                      title={!canToggleTasks ? 'Riwayat terkunci' : 'Tandai selesai'}
                    >
                      {task.is_completed && <Check className="w-3.5 h-3.5 text-white stroke-[2.25]" />}
                    </button>

                    <div className="min-w-0">
                      <p className={`text-sm font-semibold truncate transition-colors duration-150 ${
                        task.is_completed ? 'text-slate-900' : 'text-slate-800'
                      }`}>
                        {task.title}
                      </p>
                      {task.time && (
                        <span className="text-[11px] text-sky-700 font-medium flex items-center gap-1 mt-0.5 tabular-nums">
                          <Clock className="w-3 h-3 stroke-[1.75]" /> {task.time}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center gap-1 shrink-0">
                    {canToggleTasks && (
                      <>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingTask(task);
                            setIsAddModalOpen(true);
                          }}
                          className={`p-1.5 rounded-xl transition-colors ${
                            task.is_completed
                              ? 'text-sky-700/70 hover:text-sky-800 hover:bg-white/60'
                              : 'text-slate-300 hover:text-sky-600 hover:bg-sky-50'
                          }`}
                          title="Edit kegiatan"
                        >
                          <Edit3 className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeletingTask(task);
                          }}
                          className={`p-1.5 rounded-xl transition-colors ${
                            task.is_completed
                              ? 'text-sky-700/70 hover:text-red-600 hover:bg-white/60'
                              : 'text-slate-300 hover:text-red-500 hover:bg-red-50'
                          }`}
                          title="Hapus kegiatan"
                        >
                          <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* ── Kolom Kanan: Kegiatan Pasangan (Subdued/Muted yet monitorable) ── */}
        <div className="p-4 sm:p-5 rounded-2xl bg-slate-50/70 border border-slate-200/70 opacity-85 hover:opacity-100 transition-opacity duration-200 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-semibold text-slate-700">
                Kegiatan {partnerProfile.name}
              </h2>
              <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl bg-white text-slate-500 border border-slate-200 tabular-nums">
                {partnerDoneCount}/{partnerTasks.length} selesai
              </span>
            </div>

            {partnerTasks.length > 0 && (
              <span className="text-xs font-semibold text-slate-600 tabular-nums">
                {partnerProgress}%
              </span>
            )}
          </div>

          {/* Tasks List */}
          <div className="space-y-2.5 min-h-[180px]">
            {partnerTasks.length === 0 ? (
              <div className="text-center py-10 rounded-2xl bg-white/70 border border-dashed border-slate-200 space-y-1.5">
                <div className="w-10 h-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                  <HeartSolidIcon className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium text-slate-600">{partnerProfile.name} belum mencatat kegiatan</p>
                <p className="text-[11px] text-slate-400">Kegiatannya akan muncul otomatis di sini</p>
              </div>
            ) : (
              partnerTasks.map((task) => (
                <div
                  key={task.id}
                  className={`relative p-3.5 rounded-2xl border transition-colors duration-300 flex items-center justify-between gap-3 ${
                    task.is_completed
                      ? 'bg-white border-sky-300/80 shadow-xs'
                      : 'bg-white border-slate-200/80 shadow-xs'
                  }`}
                >
                  {/* Flowing Soft Glossy Sky Fill Layer */}
                  <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
                    <div
                      className={`absolute inset-0 glossy-sky-soft rounded-2xl origin-left transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        task.is_completed ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                      }`}
                    />
                  </div>

                  <div className="relative z-10 flex items-center gap-3 min-w-0">
                    <div className={`w-6 h-6 rounded-xl flex items-center justify-center shrink-0 ${
                      task.is_completed
                        ? 'glossy-blue'
                        : 'border border-slate-300 bg-slate-50'
                    }`}>
                      {task.is_completed && <Check className="w-3.5 h-3.5 text-white stroke-[2.25]" />}
                    </div>

                    <div className="min-w-0">
                      <p className={`text-sm font-semibold truncate ${
                        task.is_completed ? 'text-slate-900' : 'text-slate-700'
                      }`}>
                        {task.title}
                      </p>
                      {task.time && (
                        <span className={`text-[11px] font-medium flex items-center gap-1 mt-0.5 tabular-nums ${
                          task.is_completed ? 'text-sky-700' : 'text-slate-500'
                        }`}>
                          <Clock className="w-3 h-3 stroke-[1.75]" /> {task.time}
                        </span>
                      )}
                    </div>
                  </div>

                  <span className={`relative z-10 text-xs font-medium px-3 py-1 rounded-xl shrink-0 ${
                    task.is_completed
                      ? 'glossy-blue'
                      : 'bg-slate-100 text-slate-500 border border-slate-200/80'
                  }`}>
                    {task.is_completed ? 'Selesai' : 'Belum'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* ── Modal Popup Tambah / Edit Kegiatan ── */}
      <AddDailyTaskModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingTask(null);
        }}
        onAddTask={onAddTask}
        onEditTask={onEditTask}
        initialData={editingTask}
        initialDate={selectedDate}
        existingTasks={dailyTasks.filter(isMyTask)}
      />

      {/* ── Confirmation Modal for Deleting Daily Task ── */}
      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => {
          if (deletingTask) {
            onDeleteTask(deletingTask.id);
            setDeletingTask(null);
          }
        }}
        title="Hapus kegiatan"
        message={`Apakah kamu yakin ingin menghapus kegiatan "${deletingTask?.title}"?`}
        confirmText="Hapus kegiatan"
        cancelText="Batal"
      />

    </div>
  );
};
