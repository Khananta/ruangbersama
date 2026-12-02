'use client';

import React, { useState, useMemo } from 'react';
import { Plus, ChevronDown } from 'lucide-react';
import { AddReflectionModal } from './AddReflectionModal';
import { ConfirmModal } from './ConfirmModal';
import {
  CalendarSolidIcon,
  EditSolidIcon,
  TrashSolidIcon,
} from './SolidIcons';

const MONTH_NAMES = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const parseGoals = (raw) => {
  if (!raw) return { u1: '', u2: '' };
  if (typeof raw === 'string' && raw.trim().startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && ('u1' in parsed || 'u2' in parsed)) {
        return { u1: parsed.u1 || '', u2: parsed.u2 || '' };
      }
    } catch (e) {}
  }
  return { u1: String(raw), u2: '' };
};

export const WeeklyEvaluation = ({
  evaluations = [],
  onSaveReflection,
  onDeleteReflection,
  profiles,
  currentUser,
}) => {
  const now = new Date();
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth());
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const activeMonth = selectedMonth;
  const activeYear = selectedYear;
  const activeMonthLabel = MONTH_NAMES[activeMonth] || 'Bulan ini';

  const availableYears = useMemo(() => {
    const baseYear = now.getFullYear();
    const yearsSet = new Set([baseYear - 1, baseYear, baseYear + 1]);
    (evaluations || []).forEach((item) => {
      const y = item.year !== undefined
        ? Number(item.year)
        : (item.week_start ? new Date(item.week_start).getFullYear() : baseYear);
      if (!Number.isNaN(y)) yearsSet.add(y);
    });
    return Array.from(yearsSet).sort((a, b) => b - a);
  }, [evaluations]);

  // Calculate how many weeks exist in the selected month (4 for 28 days, 5 for 29-31 days)
  const daysInActiveMonth = new Date(activeYear, activeMonth + 1, 0).getDate();
  const weekCount = daysInActiveMonth <= 28 ? 4 : 5;
  const isCurrentMonth = activeMonth === now.getMonth() && activeYear === now.getFullYear();
  const currentWeekOfMonth = isCurrentMonth ? Math.min(weekCount, Math.ceil(now.getDate() / 7)) : 1;

  const userEmail = currentUser?.email?.toLowerCase() || '';
  const myId = currentUser?.id || null;
  const isKhanif = userEmail.includes('khanif');
  const isUser1 = (myId && profiles?.user1?.id === myId) ||
                  (userEmail && profiles?.user1?.email?.toLowerCase() === userEmail) ||
                  isKhanif;

  const myProfile = isUser1 ? (profiles?.user1 || { name: 'Khanif', id: myId }) : (profiles?.user2 || { name: 'Arum', id: myId });
  const partnerProfile = isUser1 ? (profiles?.user2 || { name: 'Arum' }) : (profiles?.user1 || { name: 'Khanif' });

  const [selectedWeek, setSelectedWeek] = useState(currentWeekOfMonth);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingData, setEditingData] = useState(null);
  const [deletingEval, setDeletingEval] = useState(null);

  // Map evaluations in current active month by week_number
  const monthEvaluationsByWeek = useMemo(() => {
    const map = {};
    (evaluations || []).forEach((item) => {
      const itemMonth = item.month !== undefined
        ? Number(item.month)
        : (item.week_start ? new Date(item.week_start).getMonth() : activeMonth);
      const itemYear = item.year !== undefined
        ? Number(item.year)
        : (item.week_start ? new Date(item.week_start).getFullYear() : activeYear);
      if (itemMonth === activeMonth && itemYear === activeYear) {
        const wk = Number(item.week_number || 1);
        map[wk] = item;
      }
    });
    return map;
  }, [evaluations, activeMonth, activeYear]);

  const activeEval = monthEvaluationsByWeek[selectedWeek] || null;
  const activeMyText = activeEval ? (isUser1 ? activeEval.reflection_user_1 : activeEval.reflection_user_2) : '';
  const activePartnerText = activeEval ? (isUser1 ? activeEval.reflection_user_2 : activeEval.reflection_user_1) : '';
  const activeGoals = parseGoals(activeEval?.goals_next_week);
  const activeMyGoal = isUser1 ? activeGoals.u1 : activeGoals.u2;
  const activePartnerGoal = isUser1 ? activeGoals.u2 : activeGoals.u1;

  // KPI stats for current active month
  const monthEvalsList = Object.values(monthEvaluationsByWeek);
  const myFilledCount = monthEvalsList.filter((item) =>
    Boolean(isUser1 ? item.reflection_user_1 : item.reflection_user_2)
  ).length;
  const partnerFilledCount = monthEvalsList.filter((item) =>
    Boolean(isUser1 ? item.reflection_user_2 : item.reflection_user_1)
  ).length;
  const goalsFilledCount = monthEvalsList.filter((item) => {
    const g = parseGoals(item.goals_next_week);
    return Boolean(g.u1 || g.u2);
  }).length;

  const myProgressRate = weekCount > 0 ? Math.round((myFilledCount / weekCount) * 100) : 0;
  const partnerProgressRate = weekCount > 0 ? Math.round((partnerFilledCount / weekCount) * 100) : 0;

  const handleOpenAddOrEdit = () => {
    setEditingData(activeEval || null);
    setIsModalOpen(true);
  };

  const handleSave = (reflectionData) => {
    if (onSaveReflection) {
      onSaveReflection(reflectionData);
    }
    if (reflectionData?.week_number) {
      setSelectedWeek(Number(reflectionData.week_number));
    }
  };

  return (
    <div className="w-full space-y-5 font-sans">

      {/* ── CLEAN HEADER ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Refleksi Mingguan
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Evaluasi berkala bulan {activeMonthLabel} {activeYear} untuk saling bertumbuh berdua
          </p>
        </div>

        <button
          onClick={handleOpenAddOrEdit}
          className="flex items-center gap-2 px-4 py-2 rounded-xl glossy-blue font-medium text-xs transition-all duration-150 active:translate-y-[1px] whitespace-nowrap self-start sm:self-auto"
        >
          <Plus className="w-4 h-4 stroke-[2]" />
          <span>{activeMyText ? 'Edit refleksi' : 'Tambah refleksi'}</span>
        </button>
      </div>

      {/* ── TOP BENTO KPI ROW (4 Unified Cards) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glossy-sky-soft flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-sky-800 truncate">
              Periode aktif
            </span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl glossy-blue tabular-nums shrink-0">
              {weekCount} minggu
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 truncate">{activeMonthLabel}</span>
              <span className="text-xs text-slate-600 tabular-nums">{activeYear}</span>
            </div>
            <div className="w-full h-2 bg-white/85 border border-sky-200/80 rounded-full overflow-hidden mt-2.5 p-[1px]">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${Math.round((currentWeekOfMonth / weekCount) * 100)}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Refleksi {myProfile.name}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {myFilledCount}/{weekCount}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{myProgressRate}%</span>
              <span className="text-xs text-slate-500">minggu terisi</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${myProgressRate}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Refleksi {partnerProfile.name}
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {partnerFilledCount}/{weekCount}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{partnerProgressRate}%</span>
              <span className="text-xs text-slate-500">minggu terisi</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${partnerProgressRate}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Target &amp; goals
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 shrink-0">
              {activeMonthLabel}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{goalsFilledCount}</span>
              <span className="text-xs text-slate-500">minggu punya target</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${weekCount > 0 ? Math.round((goalsFilledCount / weekCount) * 100) : 0}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── MASTER-DETAIL 2-COLUMN WORKSPACE (Selalu tampil 2 section) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left Column: Otomatis Minggu 1 - 4/5 Bulan Dipilih + Filter Bulan */}
        <div className="lg:col-span-4 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col space-y-3.5">
          <div className="border-b border-slate-100 pb-3 space-y-2.5">
            <div>
              <h3 className="text-sm font-semibold text-slate-900">Periode refleksi</h3>
              <p className="text-[11px] text-slate-400">Pilih bulan &amp; minggu ke-1 hingga ke-{weekCount}</p>
            </div>

            <div className="grid grid-cols-12 gap-2">
              <div className="relative col-span-7">
                <select
                  value={selectedMonth}
                  onChange={(e) => {
                    const nextMonth = Number(e.target.value);
                    setSelectedMonth(nextMonth);
                    const nextDays = new Date(selectedYear, nextMonth + 1, 0).getDate();
                    const nextWeeks = nextDays <= 28 ? 4 : 5;
                    if (nextMonth === now.getMonth() && selectedYear === now.getFullYear()) {
                      setSelectedWeek(Math.min(nextWeeks, Math.ceil(now.getDate() / 7)));
                    } else {
                      setSelectedWeek(1);
                    }
                  }}
                  className="w-full h-9 pl-3.5 pr-8 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer appearance-none"
                >
                  {MONTH_NAMES.map((m, idx) => (
                    <option key={idx} value={idx}>
                      {m}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>

              <div className="relative col-span-5">
                <select
                  value={selectedYear}
                  onChange={(e) => {
                    const nextYear = Number(e.target.value);
                    setSelectedYear(nextYear);
                    const nextDays = new Date(nextYear, selectedMonth + 1, 0).getDate();
                    const nextWeeks = nextDays <= 28 ? 4 : 5;
                    if (selectedMonth === now.getMonth() && nextYear === now.getFullYear()) {
                      setSelectedWeek(Math.min(nextWeeks, Math.ceil(now.getDate() / 7)));
                    } else {
                      setSelectedWeek(1);
                    }
                  }}
                  className="w-full h-9 pl-3.5 pr-8 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer appearance-none tabular-nums"
                >
                  {availableYears.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            {Array.from({ length: weekCount }, (_, idx) => {
              const wk = idx + 1;
              const evalItem = monthEvaluationsByWeek[wk];
              const isSelected = selectedWeek === wk;
              const filledCount = evalItem
                ? (evalItem.reflection_user_1 ? 1 : 0) + (evalItem.reflection_user_2 ? 1 : 0)
                : 0;

              return (
                <button
                  key={wk}
                  type="button"
                  onClick={() => setSelectedWeek(wk)}
                  className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                    isSelected
                      ? 'glossy-blue'
                      : 'bg-slate-50/70 border-slate-200/80 hover:border-sky-300 text-slate-700'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold truncate">
                      {activeMonthLabel} · Minggu ke-{wk}
                    </div>
                    <div className={`text-[11px] mt-0.5 ${isSelected ? 'text-sky-100' : 'text-slate-400'}`}>
                      {wk === currentWeekOfMonth ? 'Minggu berjalan' : `Evaluasi pekan ${wk}`}
                    </div>
                  </div>

                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-xl shrink-0 tabular-nums ${
                    isSelected
                      ? 'bg-white/20 text-white'
                      : 'bg-white border border-slate-200 text-slate-500'
                  }`}>
                    {filledCount}/2 terisi
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Column: Detail Refleksi & Target per User (Selalu tampil dengan empty state masing-masing) */}
        <div className="lg:col-span-8 p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-5 flex flex-col justify-between">
          <div className="space-y-5">
            {/* Detail Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl glossy-blue flex items-center justify-center shrink-0">
                  <CalendarSolidIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900">
                      {activeMonthLabel} {activeYear}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-xl glossy-sky-soft text-sky-800 text-[11px] font-semibold">
                      Minggu ke-{selectedWeek}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">Weekend Check-in &amp; Review</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={handleOpenAddOrEdit}
                  className="h-9 px-3.5 rounded-xl border border-slate-200 bg-white hover:border-sky-300 text-xs font-medium text-slate-700 hover:text-sky-700 flex items-center gap-1.5 hover:bg-sky-50/50 transition-colors"
                >
                  <EditSolidIcon className="w-3.5 h-3.5" />
                  <span>{activeMyText ? 'Edit Refleksi' : 'Tulis Refleksi'}</span>
                </button>
                {activeEval && onDeleteReflection && (
                  <button
                    type="button"
                    onClick={() => setDeletingEval(activeEval)}
                    className="w-9 h-9 rounded-xl border border-slate-200 bg-white hover:border-red-200 text-slate-400 hover:text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors"
                    title="Hapus refleksi"
                  >
                    <TrashSolidIcon className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Two Reflection Sections (Tanpa icon di sebelah kiri judul, masing-masing punya tampilan kosong) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Refleksi Kamu */}
              <div className="p-4 rounded-2xl glossy-sky-soft space-y-2.5 flex flex-col justify-between min-h-[128px]">
                <span className="text-xs font-semibold text-sky-900 block">
                  Refleksi {myProfile.name} (Kamu)
                </span>
                {activeMyText ? (
                  <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap flex-1">
                    &ldquo;{activeMyText}&rdquo;
                  </p>
                ) : (
                  <div className="flex-1 flex flex-col items-start justify-center py-2 space-y-2.5">
                    <p className="text-xs text-slate-500">
                      Belum ada refleksi yang ditulis di minggu ke-{selectedWeek}.
                    </p>
                    <button
                      type="button"
                      onClick={handleOpenAddOrEdit}
                      className="px-3.5 py-2 rounded-xl glossy-blue text-xs font-medium inline-flex items-center gap-1.5 transition-all duration-150 active:translate-y-[1px]"
                    >
                      <Plus className="w-3.5 h-3.5 stroke-[2]" />
                      <span>Tulis refleksi sekarang</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Refleksi Pasangan */}
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2.5 flex flex-col justify-between min-h-[128px]">
                <span className="text-xs font-semibold text-slate-700 block">
                  Refleksi {partnerProfile.name}
                </span>
                {activePartnerText ? (
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap flex-1">
                    &ldquo;{activePartnerText}&rdquo;
                  </p>
                ) : (
                  <div className="flex-1 flex items-center py-2">
                    <p className="text-xs text-slate-400">
                      {partnerProfile.name} belum menulis refleksi untuk minggu ke-{selectedWeek}.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Two Separated Goals Sections (Anti-Tabrakan, masing-masing punya tampilan kosong) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
                <span className="text-xs font-semibold text-slate-800 block">
                  Target &amp; goals {myProfile.name} (Kamu)
                </span>
                {activeMyGoal ? (
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {activeMyGoal}
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">
                    Belum ada target yang dicatat olehmu untuk minggu ini.
                  </p>
                )}
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
                <span className="text-xs font-semibold text-slate-800 block">
                  Target &amp; goals {partnerProfile.name}
                </span>
                {activePartnerGoal ? (
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                    {activePartnerGoal}
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">
                    {partnerProfile.name} belum mencatat target untuk minggu ini.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Modal Tambah / Edit Refleksi ── */}
      <AddReflectionModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingData(null);
        }}
        onSaveReflection={handleSave}
        initialData={editingData}
        isUser1={isUser1}
        userName={myProfile.name}
        defaultMonth={activeMonth}
        defaultYear={activeYear}
        defaultWeekNumber={selectedWeek}
      />

      {/* ── Confirmation Modal for Deleting Reflection ── */}
      <ConfirmModal
        isOpen={Boolean(deletingEval)}
        onClose={() => setDeletingEval(null)}
        onConfirm={() => {
          if (deletingEval) {
            onDeleteReflection(deletingEval.id);
            setDeletingEval(null);
          }
        }}
        title="Hapus refleksi"
        message="Apakah kamu yakin ingin menghapus riwayat refleksi mingguan ini?"
        confirmText="Hapus refleksi"
        cancelText="Batal"
      />

    </div>
  );
};
