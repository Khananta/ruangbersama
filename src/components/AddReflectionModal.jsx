'use client';

import React, { useState, useEffect } from 'react';
import { X, ChevronDown } from 'lucide-react';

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

export const AddReflectionModal = ({
  isOpen,
  onClose,
  onSaveReflection,
  initialData = null,
  isUser1 = true,
  userName = 'Kamu',
  defaultMonth,
  defaultYear,
  defaultWeekNumber = 1,
}) => {
  const now = new Date();
  const activeMonth = defaultMonth ?? now.getMonth();
  const activeYear = defaultYear ?? now.getFullYear();

  const [month, setMonth] = useState(initialData?.month ?? activeMonth);
  const [year, setYear] = useState(initialData?.year ?? activeYear);
  const [weekNumber, setWeekNumber] = useState(initialData?.week_number ?? defaultWeekNumber);
  const [reflectionText, setReflectionText] = useState('');
  const [goalsText, setGoalsText] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setMonth(initialData.month ?? activeMonth);
      setYear(initialData.year ?? activeYear);
      setWeekNumber(initialData.week_number ?? defaultWeekNumber);
      setReflectionText(isUser1 ? (initialData.reflection_user_1 || '') : (initialData.reflection_user_2 || ''));
      const parsedGoals = parseGoals(initialData.goals_next_week);
      setGoalsText(isUser1 ? parsedGoals.u1 : parsedGoals.u2);
    } else {
      setMonth(activeMonth);
      setYear(activeYear);
      setWeekNumber(defaultWeekNumber);
      setReflectionText('');
      setGoalsText('');
    }
  }, [isOpen, initialData, isUser1, activeMonth, activeYear, defaultWeekNumber]);

  if (!isOpen) return null;

  const daysInMonth = new Date(Number(year), Number(month) + 1, 0).getDate();
  const weekCount = daysInMonth <= 28 ? 4 : 5;
  const weeksList = Array.from({ length: weekCount }, (_, idx) => ({
    value: idx + 1,
    label: `Minggu ke-${idx + 1}`,
  }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!reflectionText.trim()) return;

    onSaveReflection({
      id: initialData?.id,
      month: Number(month),
      year: Number(year),
      week_number: Number(weekNumber),
      isUser1,
      reflectionText: reflectionText.trim(),
      goalsText: goalsText.trim(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm font-sans animate-fade-in">
      <div className="w-full max-w-lg bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-scale-up max-h-[90vh] flex flex-col">

        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {initialData ? 'Edit Refleksi Mingguan' : 'Tambah Refleksi Mingguan'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Tulis evaluasi dan target untuk minggu ini</p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4 overflow-y-auto flex-1">
          <form onSubmit={handleSubmit} className="space-y-4" id="add-reflection-form">

            {/* Bulan & Minggu Keberapa */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Bulan
                </label>
                <div className="relative">
                  <select
                    value={month}
                    onChange={(e) => setMonth(Number(e.target.value))}
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all font-sans cursor-pointer appearance-none"
                  >
                    {MONTH_NAMES.map((m, idx) => (
                      <option key={idx} value={idx}>{m} {year}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">
                  Minggu ke berapa?
                </label>
                <div className="relative">
                  <select
                    value={Math.min(weekNumber, weekCount)}
                    onChange={(e) => setWeekNumber(Number(e.target.value))}
                    className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 transition-all font-sans cursor-pointer appearance-none"
                  >
                    {weeksList.map((w) => (
                      <option key={w.value} value={w.value}>{w.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Refleksi Kamu */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Refleksi {userName}
              </label>
              <textarea
                required
                value={reflectionText}
                onChange={(e) => setReflectionText(e.target.value)}
                placeholder="Bagaimana perasaanmu di minggu ini? Hal apa yang kamu syukuri bersama pasanganmu?..."
                rows={4}
                className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition-all font-sans resize-none"
              />
            </div>

            {/* Target & Goals */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Target &amp; Goals {userName} <span className="text-slate-400 font-normal">(opsional)</span>
              </label>
              <textarea
                value={goalsText}
                onChange={(e) => setGoalsText(e.target.value)}
                placeholder="Target pribadimu untuk minggu berikutnya (tidak akan menimpa target pasangan)..."
                rows={2}
                className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition-all font-sans resize-none"
              />
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 pt-4 border-t border-slate-100 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors font-sans"
          >
            Batal
          </button>
          <button
            type="submit"
            form="add-reflection-form"
            className="px-4 py-2 rounded-xl glossy-blue text-xs font-medium transition-all duration-150 active:translate-y-[1px] font-sans"
          >
            {initialData ? 'Simpan perubahan' : 'Simpan refleksi'}
          </button>
        </div>
      </div>
    </div>
  );
};
