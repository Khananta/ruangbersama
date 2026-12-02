'use client';

import React, { useState } from 'react';
import { Plus, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { LOCAL_PROFILES } from '../lib/supabaseClient';
import { ConfirmModal } from './ConfirmModal';
import { CalendarSolidIcon, ClockSolidIcon, EditSolidIcon, TrashSolidIcon } from './SolidIcons';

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

export const SharedCalendar = ({
  events = [],
  onOpenAddEvent,
  onEditEvent,
  onToggleEvent,
  profiles,
  currentUser,
  onDeleteEvent,
}) => {
  const todayStr = toLocalDateString(new Date());
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [viewMode, setViewMode] = useState('selected'); // 'selected' or 'all'
  const [deletingEvent, setDeletingEvent] = useState(null);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];
  const dayLabels = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfWeek = new Date(year, month, 1).getDay();

  const handlePrevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
  const handleNextMonth = () => setCurrentDate(new Date(year, month + 1, 1));
  const handleToday = () => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(toLocalDateString(now));
  };

  const eventsByDate = events.reduce((acc, evt) => {
    if (!acc[evt.date]) acc[evt.date] = [];
    acc[evt.date].push(evt);
    return acc;
  }, {});

  const getCreatorName = (userId) => {
    if (!userId) return 'Pasangan';
    const uid = String(userId);
    if (profiles?.user1 && (String(profiles.user1.id) === uid || profiles.user1.email?.toLowerCase().includes('khanif'))) {
      return profiles.user1.name || 'Khanif';
    }
    if (profiles?.user2 && (String(profiles.user2.id) === uid || profiles.user2.email?.toLowerCase().includes('arum'))) {
      return profiles.user2.name || 'Arum';
    }
    return uid.includes('khanif') ? 'Khanif' : uid.includes('arum') ? 'Arum' : 'Pasangan';
  };

  const userEmail = currentUser?.email?.toLowerCase() || '';
  const myId = currentUser?.id || null;
  const isUser1 = (myId && profiles?.user1?.id === myId) || 
                  (userEmail && profiles?.user1?.email?.toLowerCase() === userEmail) ||
                  userEmail.includes('khanif');
  const myProfile = isUser1 ? (profiles?.user1 || { name: 'Khanif' }) : (profiles?.user2 || { name: 'Arum' });

  const isSelectedPast = selectedDate < todayStr;
  const isSelectedToday = selectedDate === todayStr;

  const selectedDateEvents = eventsByDate[selectedDate] || [];

  const upcomingEvents = [...events]
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .filter((e) => e.date >= todayStr);

  const pastEvents = [...events]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .filter((e) => e.date < todayStr);

  const allSorted = [...upcomingEvents, ...pastEvents];

  const selectedDateObj = parseLocalDateString(selectedDate);
  const formattedSelectedDate = selectedDateObj.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="w-full space-y-5 font-sans">

      {/* ── CLEAN HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Kalender &amp; Agenda
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Tandai jadwal dan rencana aktivitas bersama secara terstruktur
          </p>
        </div>

        <button
          onClick={() => onOpenAddEvent(selectedDate >= todayStr ? selectedDate : todayStr)}
          className="flex items-center justify-center gap-2 px-4 py-2 rounded-xl glossy-blue font-medium text-xs transition-all duration-150 active:translate-y-[1px] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>Tambah agenda</span>
        </button>
      </div>

      {/* Calendar + Sidebar Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">

        {/* Calendar Grid (8 cols) */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            {/* Month Navigation */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
              <div>
                <h3 className="font-semibold text-base sm:text-lg text-slate-900 leading-tight">
                  {monthNames[month]} {year}
                </h3>
                <p className="text-[11px] text-slate-400 mt-0.5">Pilih tanggal untuk melihat atau menambah agenda</p>
              </div>

              <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    if (e.target.value) {
                      const parsed = parseLocalDateString(e.target.value);
                      setCurrentDate(parsed);
                      setSelectedDate(e.target.value);
                    }
                  }}
                  className="h-9 px-3 rounded-xl text-xs font-medium bg-slate-50 border border-slate-200 text-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer tabular-nums"
                  title="Lompat ke tanggal tertentu"
                />

                <div className="flex items-center gap-1">
                  <button
                    onClick={handlePrevMonth}
                    className="w-9 h-9 rounded-xl bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 flex items-center justify-center transition-colors"
                    title="Bulan sebelumnya"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleNextMonth}
                    className="w-9 h-9 rounded-xl bg-white hover:bg-slate-50 text-slate-500 border border-slate-200 flex items-center justify-center transition-colors"
                    title="Bulan berikutnya"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                {(!isSelectedToday || currentDate.getMonth() !== new Date().getMonth() || currentDate.getFullYear() !== new Date().getFullYear()) && (
                  <button
                    onClick={handleToday}
                    className="h-9 px-3.5 rounded-xl text-xs font-medium glossy-blue transition-all duration-150 active:translate-y-[1px] whitespace-nowrap"
                  >
                    Hari ini
                  </button>
                )}
              </div>
            </div>

            {/* Day Labels */}
            <div className="grid grid-cols-7 gap-1.5 text-center font-medium text-[11px] text-slate-400 py-1">
              {dayLabels.map((d) => <span key={d}>{d}</span>)}
            </div>

            {/* Day Cells */}
            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {Array.from({ length: firstDayOfWeek }).map((_, i) => (
                <div key={`blank-${i}`} className="h-14 sm:h-16" />
              ))}

              {Array.from({ length: daysInMonth }).map((_, i) => {
                const d = i + 1;
                const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
                const dayEvents = eventsByDate[dateStr] || [];
                const isToday = dateStr === todayStr;
                const isSelected = dateStr === selectedDate;
                const isPast = dateStr < todayStr;

                return (
                  <button
                    key={d}
                    onClick={() => setSelectedDate(dateStr)}
                    className={`h-14 sm:h-16 rounded-2xl p-2 flex flex-col justify-between items-start transition-all border text-left relative ${
                      isSelected
                        ? 'glossy-sky-soft border-sky-300'
                        : isToday
                        ? 'border-sky-300 bg-sky-50/50 text-slate-900'
                        : isPast
                        ? 'border-slate-100 bg-slate-50/40 text-slate-400 hover:bg-slate-50 hover:border-slate-200'
                        : 'border-slate-200/70 bg-white hover:border-sky-300 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span
                      className={`text-xs w-6 h-6 rounded-lg flex items-center justify-center font-semibold tabular-nums ${
                        isSelected
                          ? 'glossy-blue'
                          : isToday
                          ? 'bg-sky-100 text-sky-700'
                          : ''
                      }`}
                    >
                      {d}
                    </span>

                    {/* Dots for events */}
                    <div className="flex items-center gap-1 w-full">
                      {dayEvents.slice(0, 3).map((evt, idx) => (
                        <span
                          key={idx}
                          className={`w-1.5 h-1.5 rounded-full ${
                            evt.category === 'together' ? 'bg-sky-600' : 'bg-slate-400'
                          }`}
                          title={evt.title}
                        />
                      ))}
                      {dayEvents.length > 3 && (
                        <span className="text-[10px] text-slate-400 font-medium leading-none tabular-nums">
                          +{dayEvents.length - 3}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quiet Legend Footer */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 font-medium text-slate-600">
                <span className="w-2 h-2 rounded-full bg-sky-600 inline-block" />
                Agenda bersama
              </span>
              <span className="flex items-center gap-1.5 font-medium text-slate-500">
                <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
                Jadwal pribadi
              </span>
            </div>
            <span className="hidden sm:inline tabular-nums">
              {events.length} agenda tercatat
            </span>
          </div>
        </div>

        {/* ── Sidebar: Selected Day Detail + All Events (4 cols) ── */}
        <div className="lg:col-span-4 p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4 flex flex-col justify-between">
          
          <div className="space-y-4">
            {/* View Switcher Tabs: Consistent glossy-blue active pill, no (0) count */}
            <div className="inline-flex w-full p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode('selected')}
                className={`flex-1 py-1.5 rounded-xl transition-all text-center ${
                  viewMode === 'selected'
                    ? 'glossy-blue'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Hari Terpilih
              </button>
              <button
                type="button"
                onClick={() => setViewMode('all')}
                className={`flex-1 py-1.5 rounded-xl transition-all text-center ${
                  viewMode === 'all'
                    ? 'glossy-blue'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua
              </button>
            </div>

            {/* ── View 1: Selected Day Details ── */}
            {viewMode === 'selected' && (
              <div className="space-y-3">
                {/* Highlight Card: Matches Progres Tugas (.glossy-sky-soft) for Hari Ini / Jadwal Mendatang */}
                <div className={`p-3.5 rounded-2xl space-y-1.5 ${
                  isSelectedPast
                    ? 'bg-slate-50 border border-slate-200/80'
                    : 'glossy-sky-soft'
                }`}>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-xl ${
                      isSelectedPast
                        ? 'bg-slate-200/80 text-slate-600'
                        : 'glossy-blue'
                    }`}>
                      {isSelectedToday ? 'Hari ini' : isSelectedPast ? 'Tanggal berlalu' : 'Jadwal mendatang'}
                    </span>
                    {isSelectedPast && (
                      <span className="text-[10px] font-medium text-slate-400">
                        Hanya lihat
                      </span>
                    )}
                  </div>
                  <h4 className="font-semibold text-slate-900 text-sm">
                    {formattedSelectedDate}
                  </h4>
                </div>

                {/* Action button on selected date if not past */}
                {!isSelectedPast && (
                  <button
                    type="button"
                    onClick={() => onOpenAddEvent(selectedDate)}
                    className="w-full py-2.5 px-3 rounded-xl border border-slate-200 bg-slate-50/80 hover:border-sky-300 hover:bg-sky-50/50 text-sky-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-colors duration-150"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Tambah agenda di tanggal ini</span>
                  </button>
                )}

                {/* List of events on selected date */}
                <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                  {selectedDateEvents.length === 0 ? (
                    <div className="text-center py-10 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 space-y-1.5">
                      <div className="w-9 h-9 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                        <CalendarSolidIcon className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-medium text-slate-600">
                        {isSelectedPast ? 'Tidak ada agenda di hari ini' : 'Belum ada agenda di tanggal ini'}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {isSelectedPast ? 'Tanggal sudah berlalu' : 'Pilih tombol di atas untuk menambah'}
                      </p>
                    </div>
                  ) : (
                    selectedDateEvents.map((evt) => {
                      const isTogether = evt.category === 'together';
                      const creatorName = getCreatorName(evt.created_by);
                      const canDelete = !isSelectedPast && myProfile && (myProfile.id === evt.created_by || currentUser?.id === evt.created_by);

                      return (
                        <div
                          key={evt.id}
                          className={`relative p-3.5 rounded-2xl border transition-colors duration-150 overflow-hidden ${
                            evt.is_completed
                              ? 'bg-white border-sky-300/80 shadow-xs'
                              : isSelectedPast
                              ? 'bg-slate-50/70 border-slate-200 opacity-80'
                              : 'bg-white border-slate-200/80 hover:border-sky-300 shadow-xs'
                          }`}
                        >
                          {/* Flowing Soft Glossy Sky Fill Layer when completed */}
                          <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
                            <div
                              className={`absolute inset-0 glossy-sky-soft rounded-2xl origin-left transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                                evt.is_completed ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                              }`}
                            />
                          </div>

                          <div className="relative z-10">
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span
                                  className={`text-[10px] font-medium px-2 py-0.5 rounded-xl ${
                                    isTogether ? 'glossy-blue' : 'bg-slate-100 text-slate-600 border border-slate-200/80'
                                  }`}
                                >
                                  {isTogether ? 'Bersama' : 'Pribadi'}
                                </span>

                                {evt.time && (
                                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 flex items-center gap-1">
                                    <ClockSolidIcon className="w-3 h-3" />
                                    {evt.time}
                                  </span>
                                )}
                              </div>

                              {/* Actions: Checkmark Toggle, Edit & Delete */}
                              <div className="flex items-center gap-1">
                                {onToggleEvent && (
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onToggleEvent(evt.id, !evt.is_completed);
                                    }}
                                    className={`w-6 h-6 rounded-lg flex items-center justify-center transition-all shrink-0 ${
                                      evt.is_completed
                                        ? 'glossy-blue'
                                        : 'border border-slate-300 bg-white hover:border-sky-400 text-slate-400'
                                    }`}
                                    title={evt.is_completed ? 'Tandai belum terlaksana' : 'Tandai terlaksana'}
                                  >
                                    {evt.is_completed && (
                                      <Check className="w-3.5 h-3.5 stroke-[2.5] text-white" />
                                    )}
                                  </button>
                                )}

                                {canDelete && (
                                  <>
                                    {onEditEvent && (
                                      <button
                                        type="button"
                                        onClick={() => onEditEvent(evt)}
                                        className="text-slate-400 hover:text-sky-600 transition-colors p-1.5 rounded-xl hover:bg-sky-50"
                                        title="Edit agenda"
                                      >
                                        <EditSolidIcon className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                    {onDeleteEvent && (
                                      <button
                                        type="button"
                                        onClick={() => setDeletingEvent(evt)}
                                        className="text-slate-400 hover:text-red-500 transition-colors p-1.5 rounded-xl hover:bg-red-50"
                                        title="Hapus agenda"
                                      >
                                        <TrashSolidIcon className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>

                            <h5 className="text-sm font-semibold mt-2 text-slate-900">
                              {evt.title}
                            </h5>
                            {evt.notes && (
                              <p className="text-[11px] text-slate-500 mt-1">{evt.notes}</p>
                            )}

                            <div className="mt-2 pt-2 border-t border-slate-200/50 text-[10px] text-slate-400 flex items-center justify-between">
                              <span>Dibuat: {creatorName}</span>
                              {isSelectedPast && <span className="italic">Arsip</span>}
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* ── View 2: All Events List ── */}
            {viewMode === 'all' && (
              <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
                {allSorted.length === 0 ? (
                  <div className="text-center py-10 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 space-y-1.5">
                    <div className="w-9 h-9 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                      <CalendarSolidIcon className="w-4 h-4" />
                    </div>
                    <p className="text-xs font-medium text-slate-500">Belum ada agenda terdaftar</p>
                  </div>
                ) : (
                  allSorted.map((evt) => {
                    const isTogether = evt.category === 'together';
                    const creatorName = getCreatorName(evt.created_by);
                    const isPastEvt = evt.date < todayStr;
                    const canDelete = !isPastEvt && myProfile && (myProfile.id === evt.created_by || currentUser?.id === evt.created_by);

                    return (
                      <div
                        key={evt.id}
                        onClick={() => {
                          setSelectedDate(evt.date);
                          const parsed = parseLocalDateString(evt.date);
                          setCurrentDate(parsed);
                          setViewMode('selected');
                        }}
                        className={`relative p-3.5 rounded-2xl border transition-colors duration-150 cursor-pointer overflow-hidden ${
                          evt.is_completed
                            ? 'bg-white border-sky-300/80 shadow-xs'
                            : isPastEvt
                            ? 'opacity-65 bg-slate-50 border-slate-200'
                            : 'bg-white border-slate-200/80 hover:border-sky-300 shadow-xs'
                        }`}
                      >
                        <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
                          <div
                            className={`absolute inset-0 glossy-sky-soft rounded-2xl origin-left transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                              evt.is_completed ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                            }`}
                          />
                        </div>

                        <div className="relative z-10">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={`text-[10px] font-medium px-2 py-0.5 rounded-xl ${
                                  isTogether ? 'glossy-blue' : 'bg-slate-100 text-slate-600 border border-slate-200/80'
                                }`}
                              >
                                {isTogether ? 'Bersama' : 'Pribadi'}
                              </span>

                              {evt.time && (
                                <span className="text-[10px] font-medium px-2 py-0.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 flex items-center gap-1">
                                  <ClockSolidIcon className="w-3 h-3" />
                                  {evt.time}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] font-semibold text-slate-500">
                                {parseLocalDateString(evt.date).toLocaleDateString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                })}
                              </span>

                              {/* Checkmark Toggle */}
                              {onToggleEvent && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onToggleEvent(evt.id, !evt.is_completed);
                                  }}
                                  className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all shrink-0 ${
                                    evt.is_completed
                                      ? 'glossy-blue'
                                      : 'border border-slate-300 bg-white hover:border-sky-400 text-slate-400'
                                  }`}
                                  title={evt.is_completed ? 'Tandai belum terlaksana' : 'Tandai terlaksana'}
                                >
                                  {evt.is_completed && <Check className="w-3 h-3 stroke-[2.5] text-white" />}
                                </button>
                              )}

                              {canDelete && (
                                <div className="flex items-center gap-0.5" onClick={(e) => e.stopPropagation()}>
                                  {onEditEvent && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onEditEvent(evt);
                                      }}
                                      className="text-slate-400 hover:text-sky-600 transition-colors p-1 rounded-xl"
                                      title="Edit agenda"
                                    >
                                      <EditSolidIcon className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                  {onDeleteEvent && (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setDeletingEvent(evt);
                                      }}
                                      className="text-slate-400 hover:text-red-500 transition-colors p-1 rounded-xl"
                                      title="Hapus agenda"
                                    >
                                      <TrashSolidIcon className="w-3.5 h-3.5" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <h5 className="text-sm font-semibold mt-2 text-slate-900">
                            {evt.title}
                          </h5>
                          {evt.notes && (
                            <p className="text-[11px] text-slate-500 mt-1">{evt.notes}</p>
                          )}

                          <div className="mt-2 pt-2 border-t border-slate-200/50 text-[10px] text-slate-400">
                            Dibuat oleh: {creatorName}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>

        </div>

      </div>

      {/* Confirmation Modal for Deleting Agenda */}
      <ConfirmModal
        isOpen={Boolean(deletingEvent)}
        onClose={() => setDeletingEvent(null)}
        onConfirm={() => {
          if (deletingEvent) {
            onDeleteEvent(deletingEvent.id);
            setDeletingEvent(null);
          }
        }}
        title="Hapus agenda"
        message={`Apakah kamu yakin ingin menghapus agenda "${deletingEvent?.title}"?`}
        confirmText="Hapus agenda"
        cancelText="Batal"
      />
    </div>
  );
};
