'use client';

import React, { useState, useMemo } from 'react';
import { LOCAL_PROFILES } from '../lib/supabaseClient';
import {
  AnalyticsSolidIcon,
  ClockSolidIcon,
  HabitSolidIcon,
  HeartSolidIcon,
  SparkleSolidIcon,
  StudySolidIcon,
} from './SolidIcons';

// Helper: Format Date object to local YYYY-MM-DD string
const toLocalDateString = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const AnalyticsView = ({
  habits = [],
  habitLogs = [],
  dailyTasks = [],
  collegeAssignments = [],
  currentUser,
  profiles,
}) => {
  const [timeRange, setTimeRange] = useState(7); // 7, 14, 30 days

  const userEmail = currentUser?.email?.toLowerCase() || '';
  const myId = currentUser?.id || null;
  const isKhanif = userEmail.includes('khanif');

  // Resolve profiles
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

  const isMyItem = (item) => {
    const uid = String(item.user_id || item.created_by || '');
    return (effectiveMyId && uid === String(effectiveMyId)) ||
           (myProfile?.id && uid === String(myProfile.id)) ||
           (isKhanif && (uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3' || uid.includes('khanif') || uid.startsWith('1111'))) ||
           (!isKhanif && (uid === 'afc77284-caab-413b-be18-38f14ca07fc2' || uid.includes('arum') || uid.startsWith('2222')));
  };

  // Generate range dates
  const dateRangeList = useMemo(() => {
    const list = [];
    const today = new Date();
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

    for (let i = timeRange - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const str = toLocalDateString(d);
      list.push({
        dateStr: str,
        dayName: dayNames[d.getDay()],
        dayNum: d.getDate(),
        monthNum: d.getMonth() + 1,
      });
    }
    return list;
  }, [timeRange]);

  // Habits breakdown
  const myHabits = useMemo(() => (habits || []).filter(isMyItem), [habits, effectiveMyId, myProfile?.id, isKhanif]);
  const partnerHabits = useMemo(() => (habits || []).filter((h) => !isMyItem(h)), [habits, effectiveMyId, myProfile?.id, isKhanif]);

  // Calculate Habit metrics in timeframe
  const habitAnalytics = useMemo(() => {
    const datesSet = new Set(dateRangeList.map((d) => d.dateStr));
    const relevantLogs = (habitLogs || []).filter((l) => datesSet.has(l.completed_at));

    const myLogs = relevantLogs.filter((l) => isMyItem(l));
    const partnerLogs = relevantLogs.filter((l) => !isMyItem(l));

    const totalPossibleMy = myHabits.length * timeRange;
    const totalPossiblePartner = partnerHabits.length * timeRange;

    const myRate = totalPossibleMy > 0 ? Math.round((myLogs.length / totalPossibleMy) * 100) : 0;
    const partnerRate = totalPossiblePartner > 0 ? Math.round((partnerLogs.length / totalPossiblePartner) * 100) : 0;
    const combinedRate = (totalPossibleMy + totalPossiblePartner) > 0
      ? Math.round(((myLogs.length + partnerLogs.length) / (totalPossibleMy + totalPossiblePartner)) * 100)
      : 0;

    const dailyChart = dateRangeList.map((d) => {
      const myCount = myLogs.filter((l) => l.completed_at === d.dateStr).length;
      const partnerCount = partnerLogs.filter((l) => l.completed_at === d.dateStr).length;
      const myPct = myHabits.length > 0 ? Math.round((myCount / myHabits.length) * 100) : 0;
      const partnerPct = partnerHabits.length > 0 ? Math.round((partnerCount / partnerHabits.length) * 100) : 0;

      return {
        ...d,
        myCount,
        partnerCount,
        myPct,
        partnerPct,
      };
    });

    const habitStats = (myHabits || []).map((h) => {
      const compCount = myLogs.filter((l) => String(l.habit_id) === String(h.id)).length;
      const rate = timeRange > 0 ? Math.round((compCount / timeRange) * 100) : 0;
      return {
        ...h,
        completionCount: compCount,
        rate,
      };
    }).sort((a, b) => b.rate - a.rate);

    return {
      myRate,
      partnerRate,
      combinedRate,
      dailyChart,
      habitStats,
      myCompletedTotal: myLogs.length,
      partnerCompletedTotal: partnerLogs.length,
    };
  }, [dateRangeList, habitLogs, myHabits, partnerHabits, timeRange, effectiveMyId, myProfile?.id, isKhanif]);

  // Calculate Daily Tasks & Assignments metrics
  const taskAnalytics = useMemo(() => {
    const datesSet = new Set(dateRangeList.map((d) => d.dateStr));
    const relevantTasks = (dailyTasks || []).filter((t) => datesSet.has(t.date || t.task_date));

    const myTasks = relevantTasks.filter(isMyItem);
    const partnerTasks = relevantTasks.filter((t) => !isMyItem(t));

    const myDone = myTasks.filter((t) => t.is_completed).length;
    const partnerDone = partnerTasks.filter((t) => t.is_completed).length;

    const myTaskRate = myTasks.length > 0 ? Math.round((myDone / myTasks.length) * 100) : 0;
    const partnerTaskRate = partnerTasks.length > 0 ? Math.round((partnerDone / partnerTasks.length) * 100) : 0;

    const totalAssignments = (collegeAssignments || []).length;
    const doneAssignments = (collegeAssignments || []).filter((a) => a.is_completed).length;
    const assignmentRate = totalAssignments > 0 ? Math.round((doneAssignments / totalAssignments) * 100) : 0;

    return {
      myTotal: myTasks.length,
      myDone,
      myRate: myTaskRate,
      partnerTotal: partnerTasks.length,
      partnerDone,
      partnerRate: partnerTaskRate,
      totalAssignments,
      doneAssignments,
      assignmentRate,
    };
  }, [dateRangeList, dailyTasks, collegeAssignments, effectiveMyId, myProfile?.id, isKhanif]);

  // Overall Productivity Score
  const expertScore = useMemo(() => {
    const habitWeight = 0.55;
    const taskWeight = 0.30;
    const assignmentWeight = 0.15;

    const score = Math.round(
      (habitAnalytics.combinedRate * habitWeight) +
      (taskAnalytics.myRate * taskWeight) +
      (taskAnalytics.assignmentRate * assignmentWeight)
    );
    return Math.min(100, Math.max(0, score));
  }, [habitAnalytics.combinedRate, taskAnalytics.myRate, taskAnalytics.assignmentRate]);

  // Diagnosis summary
  const expertDiagnosis = useMemo(() => {
    if (expertScore >= 85) {
      return {
        level: 'Sangat prima',
        summary: `Ritme kebiasaan ${myProfile.name} dan ${partnerProfile.name} berada pada level yang sangat solid. Kalian menjaga momentum harian dengan konsisten dan koordinasi kegiatan berjalan efisien.`,
        recommendation: 'Pertahankan sistem micro-habits ini dan tambahkan target baru berdua secara bertahap tanpa mengorbankan waktu istirahat.',
      };
    }
    if (expertScore >= 70) {
      return {
        level: 'Konsisten & bertumbuh',
        summary: `Konsistensi kebiasaan dan kegiatan harian ${myProfile.name} dan ${partnerProfile.name} berjalan stabil. Ada sedikit fluktuasi pada hari tertentu, namun pemulihan ritme tergolong cepat.`,
        recommendation: 'Gunakan teknik habit stacking dengan menautkan kebiasaan baru tepat setelah rutinitas yang sudah kuat agar lebih mudah terjaga.',
      };
    }
    return {
      level: 'Perlu penyesuaian',
      summary: `Terdeteksi beberapa penurunan konsistensi saat jadwal perkuliahan atau daftar kegiatan harian menumpuk. Kondisi ini wajar ketika fokus terbagi ke banyak prioritas.`,
      recommendation: 'Prioritaskan dua kebiasaan inti terlebih dahulu dan kurangi kepadatan to-do harian agar ritme kembali stabil.',
    };
  }, [expertScore, myProfile.name, partnerProfile.name]);

  return (
    <div className="w-full space-y-5 font-sans">

      {/* ── CLEAN HEADER (Consistent across app) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Analitik &amp; Evaluasi
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Ringkasan konsistensi kebiasaan, kegiatan harian, dan progres tugas berdua
          </p>
        </div>

        {/* Timeframe Switcher */}
        <div className="inline-flex p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 text-xs font-medium self-start sm:self-auto">
          {[7, 14].map((days) => (
            <button
              key={days}
              type="button"
              onClick={() => setTimeRange(days)}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                timeRange === days
                  ? 'glossy-blue'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {days} Hari
            </button>
          ))}
        </div>
      </div>

      {/* ── TOP BENTO KPI ROW (4 Unified Cards) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glossy-sky-soft flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-sky-800 truncate">
              Indeks konsistensi
            </span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl glossy-blue tabular-nums shrink-0">
              {expertScore}%
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{expertScore}%</span>
              <span className="text-xs text-slate-600 truncate">{expertDiagnosis.level}</span>
            </div>
            <div className="w-full h-2 bg-white/85 border border-sky-200/80 rounded-full overflow-hidden mt-2.5 p-[1px]">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${expertScore}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Habit berdua
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {habitAnalytics.combinedRate}%
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">
                {habitAnalytics.myCompletedTotal + habitAnalytics.partnerCompletedTotal}
              </span>
              <span className="text-xs text-slate-500">centang dalam {timeRange} hari</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${habitAnalytics.combinedRate}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Kegiatan harian
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {taskAnalytics.myRate}%
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{taskAnalytics.myDone}</span>
              <span className="text-xs text-slate-500">/ {taskAnalytics.myTotal} selesai</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${taskAnalytics.myRate}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Tugas kuliah
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              {taskAnalytics.assignmentRate}%
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{taskAnalytics.doneAssignments}</span>
              <span className="text-xs text-slate-500">/ {taskAnalytics.totalAssignments} tuntas</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${taskAnalytics.assignmentRate}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── MAIN BENTO 2-COLUMN LAYOUT ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

        {/* Left Column (8 cols): Primary Chart + Diagnosis + Protocols */}
        <div className="lg:col-span-8 space-y-5">

          {/* 1. Primary Visual Moment: Tren Performa Habit Harian */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl glossy-blue flex items-center justify-center shrink-0">
                  <AnalyticsSolidIcon className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-base leading-tight">
                    Tren performa habit harian
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Perbandingan konsistensi {timeRange} hari terakhir
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-sky-50 border border-sky-200 text-xs font-medium text-sky-800 tabular-nums">
                  <span className="w-2 h-2 rounded-full bg-sky-600 shrink-0" />
                  <span>{myProfile.name} ({habitAnalytics.myRate}%)</span>
                </div>
                <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-600 tabular-nums">
                  <span className="w-2 h-2 rounded-full bg-slate-400 shrink-0" />
                  <span>{partnerProfile.name} ({habitAnalytics.partnerRate}%)</span>
                </div>
              </div>
            </div>

            {/* Chart Area */}
            <div className="relative pt-6 pb-2">
              {/* Background Reference Grid Lines */}
              <div className="absolute inset-0 top-6 bottom-10 flex flex-col justify-between pointer-events-none z-0">
                <div className="border-b border-slate-100 w-full flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 bg-white pr-1.5 tabular-nums">100%</span>
                </div>
                <div className="border-b border-dashed border-slate-100 w-full flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 bg-white pr-1.5 tabular-nums">75%</span>
                </div>
                <div className="border-b border-slate-100 w-full flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 bg-white pr-1.5 tabular-nums">50%</span>
                </div>
                <div className="border-b border-dashed border-slate-100 w-full flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 bg-white pr-1.5 tabular-nums">25%</span>
                </div>
                <div className="border-b border-slate-200 w-full flex items-center justify-between">
                  <span className="text-[10px] font-medium text-slate-400 bg-white pr-1.5 tabular-nums">0%</span>
                </div>
              </div>

              {/* Dual Bars */}
              <div className="relative z-10 flex items-end justify-between gap-1.5 sm:gap-2.5 h-52 pt-4 pl-8 pr-2">
                {habitAnalytics.dailyChart.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex-1 flex flex-col items-center gap-2 h-full justify-end group relative cursor-pointer"
                  >
                    {/* Hover Tooltip */}
                    <div className="absolute bottom-full mb-2.5 hidden group-hover:flex flex-col items-center z-40 pointer-events-none animate-fade-in">
                      <div className="p-2.5 rounded-xl bg-slate-900 text-white text-[11px] shadow-lg border border-slate-700 min-w-[136px] space-y-1 tabular-nums">
                        <div className="font-semibold text-sky-300 border-b border-slate-700 pb-1">
                          {d.dayName}, {d.dayNum}/{d.monthNum}
                        </div>
                        <div className="flex items-center justify-between text-slate-200">
                          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-sky-400" /> {myProfile.name}:</span>
                          <span className="font-semibold text-sky-300">{d.myPct}%</span>
                        </div>
                        <div className="flex items-center justify-between text-slate-300">
                          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-slate-400" /> {partnerProfile.name}:</span>
                          <span className="font-semibold">{d.partnerPct}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Bars Container */}
                    <div className="w-full flex items-end justify-center gap-1 h-36 bg-slate-50/70 rounded-xl p-1 border border-slate-100 group-hover:border-sky-300 transition-colors">
                      <div className="flex-1 max-w-[14px] bg-sky-100/70 rounded-lg relative h-full flex items-end overflow-hidden">
                        <div
                          className="w-full bg-sky-600 group-hover:bg-sky-500 rounded-lg transition-all duration-500"
                          style={{ height: `${Math.max(4, d.myPct)}%` }}
                        />
                      </div>
                      <div className="flex-1 max-w-[14px] bg-slate-200/70 rounded-lg relative h-full flex items-end overflow-hidden">
                        <div
                          className="w-full bg-slate-400 group-hover:bg-slate-500 rounded-lg transition-all duration-500"
                          style={{ height: `${Math.max(4, d.partnerPct)}%` }}
                        />
                      </div>
                    </div>

                    {/* Day Label */}
                    <div className="flex flex-col items-center">
                      <span className="text-[11px] font-semibold text-slate-700 group-hover:text-sky-600 transition-colors tabular-nums">
                        {d.dayNum}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {d.dayName}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2 text-slate-700 font-medium">
                <SparkleSolidIcon className="w-4 h-4 text-sky-600 shrink-0" />
                <span>
                  Rata-rata konsistensi bersama: <strong className="text-sky-700 font-semibold tabular-nums">{habitAnalytics.combinedRate}%</strong>
                </span>
              </div>
              <span className="text-[11px] text-slate-400">
                Arahkan kursor ke batang grafik untuk melihat detail harian
              </span>
            </div>
          </div>

          {/* 2. Rangkuman Diagnosa & Rekomendasi */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl glossy-blue flex items-center justify-center shrink-0">
                  <SparkleSolidIcon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm sm:text-base leading-tight">
                    Rangkuman evaluasi ritme
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    Berdasarkan aktivitas {timeRange} hari terakhir
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-xl glossy-sky-soft text-sky-800 shrink-0">
                {expertDiagnosis.level}
              </span>
            </div>

            <div className="p-4 rounded-2xl glossy-sky-soft space-y-1.5">
              <p className="text-xs text-slate-800 leading-relaxed">
                {expertDiagnosis.summary}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-1.5">
              <span className="text-xs font-semibold text-sky-700 block">
                Rekomendasi fokus minggu ini
              </span>
              <p className="text-xs text-slate-600 leading-relaxed">
                {expertDiagnosis.recommendation}
              </p>
            </div>
          </div>

          {/* 3. 3 Langkah Aksi Taktis */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="font-semibold text-slate-900 text-sm sm:text-base">
              3 langkah menjaga konsistensi
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-700 flex items-center justify-center">
                  <HabitSolidIcon className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-semibold text-slate-900">1. Habit stacking</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Tempelkan kebiasaan baru tepat setelah rutinitas harian yang sudah berjalan stabil.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-700 flex items-center justify-center">
                  <ClockSolidIcon className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-semibold text-slate-900">2. Buffer 2 jam</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Selesaikan tugas kuliah minimal dua jam sebelum tenggat waktu untuk menghindari stres.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
                <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-700 flex items-center justify-center">
                  <HeartSolidIcon className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-semibold text-slate-900">3. Check-in malam</h4>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  Gunakan pesan harian untuk saling mengapresiasi pencapaian kecil setiap malam.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (4 cols): Habit Ranking & Milestones */}
        <div className="lg:col-span-4 space-y-5">

          {/* 1. Peringkat Habit Kamu */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-slate-900 text-sm sm:text-base leading-tight">
                Peringkat habit {myProfile.name}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Tingkat penyelesaian {timeRange} hari terakhir
              </p>
            </div>

            <div className="space-y-2">
              {habitAnalytics.habitStats.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">
                  Belum ada data habit untuk dianalisis
                </p>
              ) : (
                habitAnalytics.habitStats.map((h, idx) => (
                  <div
                    key={h.id || idx}
                    className="p-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex items-center justify-between gap-2.5"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-slate-800 truncate" title={h.title}>
                        {h.title}
                      </p>
                      <span className="text-[10px] text-slate-400 tabular-nums">
                        {h.completionCount}/{timeRange} hari
                      </span>
                    </div>

                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-xl tabular-nums shrink-0 ${
                      h.rate >= 80
                        ? 'glossy-blue'
                        : 'bg-white border border-slate-200 text-slate-700'
                    }`}>
                      {h.rate}%
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 2. Pencapaian Bersama */}
          <div className="p-5 sm:p-6 rounded-3xl bg-white border border-slate-200/80 shadow-xs space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h3 className="font-semibold text-slate-900 text-sm sm:text-base leading-tight">
                Pencapaian bersama
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Status konsistensi Ruang Bersama
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-2xl glossy-sky-soft flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl glossy-blue flex items-center justify-center shrink-0">
                  <HabitSolidIcon className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-sky-900">Ritme harian</h4>
                  <p className="text-[11px] text-slate-600 mt-0.5">Saling mengisi habit dan kegiatan harian</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sky-600 shrink-0">
                  <StudySolidIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Fokus akademik</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Tugas kuliah tercatat dan terpantau rapi</p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-sky-600 shrink-0">
                  <HeartSolidIcon className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-semibold text-slate-800">Dukungan harian</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Aktif bertukar pesan penyemangat berdua</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
};
