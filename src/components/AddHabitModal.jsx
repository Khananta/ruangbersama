'use client';

import React, { useState } from 'react';
import { X, Plus, ChevronDown } from 'lucide-react';

// Emoji icon options — grouped for easy selection
const EMOJI_ICONS = [
  { emoji: '💧', label: 'Air / Minum' },
  { emoji: '🏃', label: 'Olahraga' },
  { emoji: '📖', label: 'Baca' },
  { emoji: '✍️', label: 'Jurnal' },
  { emoji: '🧘', label: 'Meditasi' },
  { emoji: '🌞', label: 'Pagi Hari' },
  { emoji: '🥗', label: 'Makan Sehat' },
  { emoji: '😴', label: 'Tidur Cukup' },
  { emoji: '💪', label: 'Gym' },
  { emoji: '🎯', label: 'Target' },
  { emoji: '🌿', label: 'Growth' },
  { emoji: '❤️', label: 'Self Love' },
  { emoji: '🧹', label: 'Bersih-bersih' },
  { emoji: '📱', label: 'No Screen' },
  { emoji: '🙏', label: 'Ibadah' },
  { emoji: '☕', label: 'Morning Ritual' },
  { emoji: '🎨', label: 'Kreativitas' },
  { emoji: '🎵', label: 'Musik' },
];

const CATEGORIES = [
  { value: 'Kesehatan', label: '❤️ Kesehatan & Kebiasaan' },
  { value: 'Self Growth', label: '🌱 Self Growth & Belajar' },
  { value: 'Mindfulness', label: '🧘 Mindfulness & Jurnal' },
  { value: 'Produktivitas', label: '🎯 Produktivitas & Work' },
  { value: 'Ibadah', label: '🙏 Ibadah & Spiritual' },
];

export const AddHabitModal = ({ isOpen, onClose, onAddHabit, onEditHabit, initialData = null }) => {
  const [title, setTitle] = useState(initialData?.title || '');
  const [category, setCategory] = useState(initialData?.category || 'Kesehatan');
  const [selectedIcon, setSelectedIcon] = useState(initialData?.icon || '🌿');
  const [customEmoji, setCustomEmoji] = useState('');

  React.useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setCategory(initialData.category || 'Kesehatan');
      setSelectedIcon(initialData.icon || '🌿');
      setCustomEmoji(initialData.icon || '');
    } else {
      setTitle('');
      setCategory('Kesehatan');
      setSelectedIcon('🌿');
      setCustomEmoji('');
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleCustomEmojiChange = (e) => {
    const val = e.target.value;
    setCustomEmoji(val);
    if (val.trim()) {
      setSelectedIcon(val.trim());
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const finalIcon = (customEmoji.trim() || selectedIcon || '🌿');

    if (initialData && onEditHabit) {
      onEditHabit(initialData.id, {
        title: title.trim(),
        category,
        icon: finalIcon,
        frequency: initialData.frequency || 'daily',
      });
    } else if (onAddHabit) {
      onAddHabit({
        title: title.trim(),
        category,
        icon: finalIcon,
        frequency: 'daily',
      });
    }

    setTitle('');
    setSelectedIcon('🌿');
    setCustomEmoji('');
    onClose();
  };

  return (
    <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm font-sans animate-fade-in">
      <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl overflow-hidden animate-scale-up">
        
        {/* Header (Point 10: No left icon on title) */}
        <div className="px-6 pt-6 pb-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              {initialData ? 'Edit Habit' : 'Tambah Habit Baru'}
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {initialData ? 'Perbarui detail habit rutinmu' : 'Habit akan tersimpan ke akunmu'}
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
        <div className="px-6 py-5 space-y-4 max-h-[75vh] overflow-y-auto">
          <form onSubmit={handleSubmit} className="space-y-4" id="add-habit-form">
            
            {/* Title */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">Nama Habit</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Minum Air Putih 2L, Baca Buku 15 Menit..."
                autoFocus
                className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 placeholder-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-colors font-sans"
              />
            </div>

            {/* Category (Point 11: ChevronDown indicator) */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 block">Kategori</label>
              <div className="relative">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition-colors font-sans appearance-none cursor-pointer"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>{cat.label}</option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Emoji Icon Custom Input & Presets (Points 12 & 13) */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-700 block">
                Icon Habit
              </label>

              {/* Custom Icon / Emoji text field - exact same height (h-11) & clipped preview */}
              <div className="flex items-center gap-2">
                <div className="w-11 h-11 rounded-xl bg-sky-50 border border-sky-200 flex items-center justify-center shrink-0 overflow-hidden px-1">
                  <span className="max-w-full truncate text-base leading-none text-slate-800">
                    {selectedIcon || '🌿'}
                  </span>
                </div>
                <input
                  type="text"
                  value={customEmoji}
                  onChange={handleCustomEmojiChange}
                  placeholder="Ketik emoji bebas di sini (cth: 🚀, 💻, 🐱)..."
                  className="flex-1 h-11 px-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 font-sans"
                />
              </div>

              {/* Presets Grid */}
              <div className="pt-1">
                <p className="text-[11px] text-slate-400 font-medium mb-1.5">
                  Atau pilih dari preset cepat:
                </p>
                <div className="grid grid-cols-6 gap-1.5">
                  {EMOJI_ICONS.map((item) => {
                    const isSelected = selectedIcon === item.emoji;
                    return (
                      <button
                        key={item.emoji}
                        type="button"
                        title={item.label}
                        onClick={() => {
                          setSelectedIcon(item.emoji);
                          setCustomEmoji(item.emoji);
                        }}
                        className={`h-9 w-full flex items-center justify-center rounded-xl border text-base transition-colors ${
                          isSelected
                            ? 'border-sky-400 bg-sky-50 ring-2 ring-sky-200'
                            : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        {item.emoji}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </form>
        </div>

        {/* Footer (Point 14: Gradient biru & rounded-xl matching other buttons) */}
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
            form="add-habit-form"
            className="flex items-center gap-2 px-4 py-2 rounded-xl glossy-blue text-xs font-medium transition-all duration-150 active:translate-y-[1px] font-sans"
          >
            <Plus className="w-3.5 h-3.5 stroke-[2]" />
            <span>{initialData ? 'Simpan perubahan' : 'Simpan habit'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
