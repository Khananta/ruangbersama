'use client';

import React, { useState, useEffect } from 'react';
import { X, Plus, Clock, Calendar, CheckSquare } from 'lucide-react';

// Helper: Format Date object to local YYYY-MM-DD string
const toLocalDateString = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const AddDailyTaskModal = ({
  isOpen,
  onClose,
  onAddTask,
  onEditTask,
  initialData = null,
  initialDate,
  existingTasks = [],
}) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [date, setDate] = useState(initialData?.date || initialDate || toLocalDateString());
  const [time, setTime] = useState(initialData?.time || '');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    setErrorMessage('');
    if (initialData) {
      setTitle(initialData.title || '');
      setDate(initialData.date || initialDate || toLocalDateString());
      setTime(initialData.time || '');
    } else {
      setTitle('');
      setDate(initialDate || toLocalDateString());
      setTime('');
    }
  }, [initialData, initialDate, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim()) {
      setErrorMessage('Nama kegiatan wajib diisi.');
      return;
    }

    // Validation: Check time conflict on the same date
    if (time.trim()) {
      const conflict = existingTasks.find((task) => {
        const isSameDate = (task.date || task.task_date) === date;
        const isSameTime = task.time && task.time.trim() === time.trim();
        const isDifferentId = initialData ? String(task.id) !== String(initialData.id) : true;
        return isSameDate && isSameTime && isDifferentId;
      });

      if (conflict) {
        setErrorMessage(`⚠️ Terdapat jadwal bentrok: "${conflict.title}" sudah dijadwalkan pada jam ${time} di tanggal yang sama.`);
        return;
      }
    }

    if (initialData && onEditTask) {
      onEditTask(initialData.id, {
        title: title.trim(),
        date,
        time: time.trim(),
      });
    } else if (onAddTask) {
      onAddTask({
        title: title.trim(),
        date,
        time: time.trim(),
      });
    }

    setTitle('');
    setTime('');
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm font-sans animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-scale-up">

        {/* Header (No left icon) */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {initialData ? 'Edit Kegiatan Harian' : 'Tambah Kegiatan Harian'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {initialData ? 'Perbarui jadwal atau detail kegiatan' : 'Catat daftar aktivitas atau to-do hari ini'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-6 py-5 space-y-4">
          {errorMessage && (
            <div className="p-3 rounded-2xl bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" id="add-daily-task-form">

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">Nama Kegiatan / To-Do</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Belanja bahan masakan, Meeting project..."
                autoFocus
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all font-sans"
              />
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tanggal</span>
                </label>
                <input
                  type="date"
                  required
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all font-sans"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  <span>Jam (opsional)</span>
                </label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all font-sans"
                />
              </div>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 transition-colors font-sans"
          >
            Batal
          </button>
          <button
            type="submit"
            form="add-daily-task-form"
            className="flex items-center gap-2 px-4 py-2 rounded-xl glossy-blue text-xs font-medium transition-all duration-150 active:translate-y-[1px] font-sans"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2]" />
            <span>{initialData ? 'Simpan perubahan' : 'Simpan kegiatan'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
