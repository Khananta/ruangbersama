'use client';

import React from 'react';
import { Check, Trash2, Edit3, Lock } from 'lucide-react';

export const HabitCard = ({ 
  habit, 
  isCompleted, 
  onToggle, 
  onDelete, 
  onEdit, 
  canToggle = true,
  isToday = true 
}) => {
  const iconDisplay = habit.icon || '🌿';

  const handleCardClick = () => {
    if (canToggle) {
      onToggle(habit.id);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group relative p-3.5 sm:p-4 rounded-2xl border transition-colors duration-300 font-sans ${
        isCompleted
          ? 'bg-white border-sky-300/80 shadow-xs'
          : canToggle
          ? 'bg-white border-slate-200/80 hover:border-sky-300 shadow-xs cursor-pointer'
          : 'bg-slate-50/80 border-slate-200/70 shadow-xs cursor-not-allowed opacity-80'
      }`}
    >
      {/* Flowing Soft Glossy Sky Fill Layer (Distinct from primary button, non-flat 3D cushion) */}
      <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
        <div
          className={`absolute inset-0 glossy-sky-soft rounded-2xl origin-left transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isCompleted ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
          }`}
        />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-3 min-w-0">
        <div className="flex items-center gap-3 min-w-0 flex-1">
          {/* Icon Box: White bg when checked */}
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300 text-base overflow-hidden ${
              isCompleted
                ? 'bg-white text-slate-900 border border-sky-200/70 shadow-xs'
                : 'bg-slate-100 group-hover:bg-sky-50/80'
            }`}
          >
            <span>{iconDisplay}</span>
          </div>

          {/* Text Container */}
          <div className="relative group/tooltip min-w-0 flex-1 py-0.5">
            <span className="text-[11px] font-medium block truncate text-sky-700">
              {habit.category || 'Kebiasaan'}
            </span>

            <h3
              className={`text-sm font-semibold transition-colors duration-150 truncate mt-0.5 ${
                isCompleted ? 'text-slate-900' : 'text-slate-800'
              }`}
            >
              {habit.title}
            </h3>

            {/* Floating Hover Tooltip */}
            <div className="absolute left-0 bottom-full mb-2 z-50 w-max max-w-xs px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-normal shadow-lg border border-slate-700 pointer-events-none opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-opacity duration-150">
              <span className="text-[11px] text-sky-300 font-medium block mb-0.5">
                {habit.category || 'Kebiasaan'}
              </span>
              <p className="leading-snug text-slate-100 break-words">{habit.title}</p>
              <div className="absolute top-full left-4 -mt-1 border-4 border-transparent border-t-slate-900" />
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 shrink-0">
          {onEdit && canToggle && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onEdit(habit);
              }}
              className={`p-1.5 rounded-xl transition-colors opacity-0 group-hover:opacity-100 sm:opacity-100 ${
                isCompleted
                  ? 'text-sky-700/70 hover:text-sky-800 hover:bg-white/60'
                  : 'text-slate-300 hover:text-sky-600 hover:bg-sky-50'
              }`}
              title="Edit habit"
            >
              <Edit3 className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
          )}

          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(habit);
              }}
              className={`p-1.5 rounded-xl transition-colors opacity-0 group-hover:opacity-100 sm:opacity-100 ${
                isCompleted
                  ? 'text-sky-700/70 hover:text-red-600 hover:bg-white/60'
                  : 'text-slate-300 hover:text-red-500 hover:bg-red-50'
              }`}
              title="Hapus habit"
            >
              <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
            </button>
          )}

          {/* Toggle Button: rounded-xl */}
          {canToggle ? (
            <button
              onClick={(e) => { 
                e.stopPropagation(); 
                onToggle(habit.id); 
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-all duration-150 ${
                isCompleted
                  ? 'glossy-blue active:translate-y-[1px]'
                  : 'bg-slate-100 text-slate-700 hover:bg-sky-50 hover:text-sky-700 shadow-xs'
              }`}
            >
              <Check className="w-3.5 h-3.5 stroke-[2]" />
              <span>{isCompleted ? 'Selesai' : 'Centang'}</span>
            </button>
          ) : (
            /* Read-only status */
            <div 
              className={`px-2.5 py-1 rounded-xl text-xs font-medium flex items-center gap-1 border ${
                isCompleted
                  ? 'glossy-blue'
                  : 'bg-slate-100 text-slate-400 border-slate-200'
              }`}
              title="Riwayat lebih dari 2 hari lalu terkunci (read-only)"
            >
              {isCompleted ? (
                <>
                  <Check className="w-3.5 h-3.5 stroke-[2] text-white" />
                  <span>Selesai</span>
                </>
              ) : (
                <>
                  <Lock className="w-3 h-3 stroke-[1.75] text-slate-400" />
                  <span>Terkunci</span>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
