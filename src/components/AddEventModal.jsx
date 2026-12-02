'use client';

import React, { useState } from 'react';
import { X } from 'lucide-react';
import { HeartSolidIcon, UserSolidIcon, ClockSolidIcon } from './SolidIcons';

// Helper: Format Date object to local YYYY-MM-DD string
const toLocalDateString = (d = new Date()) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const AddEventModal = ({
  isOpen,
  onClose,
  onAddEvent,
  onEditEvent,
  initialData = null,
  initialDate,
  existingEvents = [],
  currentUser = null,
  profiles = null,
}) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [date, setDate] = useState(initialData?.date || initialDate || toLocalDateString());
  const [time, setTime] = useState(initialData?.time || '');
  const [category, setCategory] = useState(initialData?.category || 'together');
  const [notes, setNotes] = useState(initialData?.notes || '');
  const [errorMessage, setErrorMessage] = useState('');

  React.useEffect(() => {
    setErrorMessage('');
    if (initialData) {
      setTitle(initialData.title || '');
      setDate(initialData.date || initialDate || toLocalDateString());
      setTime(initialData.time || '');
      setCategory(initialData.category || 'together');
      setNotes(initialData.notes || '');
    } else {
      setTitle('');
      setDate(initialDate || toLocalDateString());
      setTime('');
      setCategory('together');
      setNotes('');
    }
  }, [initialData, initialDate, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim()) {
      setErrorMessage('Judul agenda wajib diisi.');
      return;
    }

    // Validation: Check time conflict on the same date for the same user or together events
    if (time.trim()) {
      const userEmail = currentUser?.email?.toLowerCase() || '';
      const myId = currentUser?.id || null;
      const isKhanif = userEmail.includes('khanif');

      const isMyOrSharedEvent = (evt) => {
        // If the new event being created is 'together', it checks against all together and current user's personal events
        // If an existing event is 'together', it's a shared event
        if (evt.category === 'together' || category === 'together') return true;
        const uid = String(evt.created_by || '');
        return (myId && uid === String(myId)) ||
               (profiles?.user1?.id && isKhanif && uid === String(profiles.user1.id)) ||
               (profiles?.user2?.id && !isKhanif && uid === String(profiles.user2.id)) ||
               (isKhanif && (uid.includes('khanif') || uid.startsWith('1111') || uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3')) ||
               (!isKhanif && (uid.includes('arum') || uid.startsWith('2222') || uid === 'afc77284-caab-413b-be18-38f14ca07fc2'));
      };

      const conflict = existingEvents.find((evt) => {
        const isSameDate = evt.date === date;
        const isSameTime = evt.time && evt.time.trim() === time.trim();
        const isDifferentId = initialData ? String(evt.id) !== String(initialData.id) : true;
        const isRelevant = isMyOrSharedEvent(evt);
        return isSameDate && isSameTime && isDifferentId && isRelevant;
      });

      if (conflict) {
        setErrorMessage(`⚠️ Terdapat jadwal bentrok: "${conflict.title}" sudah dijadwalkan pada jam ${time} di tanggal yang sama.`);
        return;
      }
    }

    if (initialData && onEditEvent) {
      onEditEvent(initialData.id, {
        title: title.trim(),
        date,
        time: time.trim(),
        category,
        notes: notes.trim(),
      });
    } else if (onAddEvent) {
      onAddEvent({
        title: title.trim(),
        date,
        time: time.trim(),
        category,
        notes: notes.trim(),
      });
    }

    setTitle('');
    setTime('');
    setNotes('');
    setErrorMessage('');
    onClose();
  };

  return (
    <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm font-sans animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-scale-up">

        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {initialData ? 'Edit Agenda' : 'Tambah Agenda'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {initialData ? 'Perbarui jadwal kegiatan di kalender' : 'Agenda tersimpan di kalender bersama'}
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

          <form onSubmit={handleSubmit} className="space-y-4" id="add-event-form">

            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">Judul Agenda</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Ketemu di Kafe, Ujian UTS, Call Malam..."
                autoFocus
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all font-sans"
              />
            </div>

            {/* Date & Time Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">Tanggal</label>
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
                  <ClockSolidIcon className="w-3.5 h-3.5 text-slate-400" />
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

            {/* Category */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">Tipe Agenda</label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setCategory('together')}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                    category === 'together'
                      ? 'glossy-blue font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <HeartSolidIcon className={`w-4 h-4 ${category === 'together' ? 'text-white' : 'text-slate-400'}`} />
                  <span className="text-xs">Agenda Bersama</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCategory('personal')}
                  className={`p-3.5 rounded-2xl border flex flex-col items-center gap-2 transition-all ${
                    category === 'personal'
                      ? 'glossy-blue font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 font-medium'
                  }`}
                >
                  <UserSolidIcon className={`w-4 h-4 ${category === 'personal' ? 'text-white' : 'text-slate-400'}`} />
                  <span className="text-xs">Jadwal Pribadi</span>
                </button>
              </div>
            </div>

            {/* Notes (optional) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">
                Catatan <span className="text-slate-400 font-normal">(opsional)</span>
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Detail tempat, link meeting, atau pengingat..."
                rows={2}
                className="w-full px-4 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-all font-sans resize-none"
              />
            </div>
          </form>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6 flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors font-sans"
          >
            Batal
          </button>
          <button
            type="submit"
            form="add-event-form"
            className="px-4 py-2 rounded-xl glossy-blue text-xs font-medium transition-all duration-150 active:translate-y-[1px] font-sans"
          >
            {initialData ? 'Simpan perubahan' : 'Simpan Agenda'}
          </button>
        </div>
      </div>
    </div>
  );
};
