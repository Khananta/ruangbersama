'use client';

import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { HeartSolidIcon, SendSolidIcon } from './SolidIcons';

const QUICK_CHEERS = [
  'Semangat ya hari ini! ❤️',
  'Jangan lupa makan & minum air 🍱',
  'Proud of you selalu! ✨',
  'Kangen kamu 🥰',
  'Semoga harimu lancar & indah! 🌸',
  'Fokus dan tenang, kamu pasti bisa! 💪',
];

export const DailyMessageModal = ({
  isOpen,
  onClose,
  onSave,
  initialContent = '',
  partnerName = 'Pasangan',
  selectedDateStr,
  isToday = true,
}) => {
  const [content, setContent] = useState(initialContent || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setContent(initialContent || '');
    }
  }, [isOpen, initialContent]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e?.preventDefault();
    if (!content.trim()) return;

    setIsSubmitting(true);
    onSave(content.trim(), selectedDateStr);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in font-sans">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-xl border border-slate-200 relative animate-scale-up">
        
        {/* Header (Point 15: Gradient badge + solid heart icon like sidebar) */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 aspect-square rounded-xl glossy-blue flex items-center justify-center shrink-0">
              <HeartSolidIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900 leading-tight">
                Pesan untuk {partnerName}
              </h3>
              <p className="text-[11px] text-slate-400 mt-0.5">
                {isToday ? 'Kirim kata-kata manis atau penyemangat hari ini' : `Pesan untuk tanggal ${selectedDateStr}`}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4 stroke-[1.75]" />
          </button>
        </div>

        {/* Content Body */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Quick Cheer Chips (Point 16: No left icon on Pesan cepat) */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-slate-500 block">
              Pesan cepat
            </label>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_CHEERS.map((chip, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setContent(chip)}
                  className="text-[11px] px-3 py-1 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-800 border border-sky-100/80 transition-colors duration-150 text-left font-medium"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Textarea */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-medium text-slate-500">
              Isi pesan
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={`Tulis pesan manis, doa, atau semangat untuk ${partnerName}...`}
              rows={4}
              maxLength={300}
              className="w-full p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:bg-white transition-colors duration-150 resize-none font-sans"
              autoFocus
            />
            <div className="flex justify-between items-center text-[10px] text-slate-400 px-1">
              <span>Pesan akan tampil di dashboard {partnerName}</span>
              <span className="tabular-nums">{content.length}/300</span>
            </div>
          </div>

          {/* Action Buttons (Point 17: Gradient button + solid Send icon) */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors duration-150"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={!content.trim() || isSubmitting}
              className="flex items-center gap-2 px-4 py-2 rounded-xl glossy-blue disabled:opacity-40 disabled:cursor-not-allowed font-medium text-xs transition-all duration-150 active:translate-y-[1px]"
            >
              <SendSolidIcon className="w-3.5 h-3.5" />
              <span>{initialContent ? 'Simpan perubahan' : 'Kirim pesan'}</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
