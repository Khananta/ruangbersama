'use client';

import React from 'react';
import { Check, Lock } from 'lucide-react';

export const PartnerHabitCard = ({ habit, isCompleted, partnerName = 'Partner' }) => {
  const iconDisplay = habit.icon || '🌿';

  return (
    <div
      className={`relative p-3.5 sm:p-4 rounded-2xl border transition-colors duration-300 font-sans ${
        isCompleted
          ? 'bg-white border-sky-300/80 shadow-xs'
          : 'bg-white border-slate-200/80 shadow-xs'
      }`}
    >
      {/* Flowing Soft Glossy Sky Fill Layer */}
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
              isCompleted ? 'bg-white text-slate-900 border border-sky-200/70 shadow-xs' : 'bg-slate-100'
            }`}
          >
            <span>{iconDisplay}</span>
          </div>

          {/* Text Container */}
          <div className="relative group/tooltip min-w-0 flex-1 py-0.5">
            <span className={`text-[11px] font-medium block truncate ${isCompleted ? 'text-sky-700' : 'text-slate-500'}`}>
              {partnerName} • {habit.category || 'Kebiasaan'}
            </span>
            <h3
              className={`text-sm font-semibold transition-colors duration-150 truncate mt-0.5 ${
                isCompleted ? 'text-slate-900' : 'text-slate-700'
              }`}
            >
              {habit.title}
            </h3>

            {/* Floating Tooltip */}
            <div className="absolute left-0 bottom-full mb-2 z-50 w-max max-w-xs px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-normal shadow-lg border border-slate-700 pointer-events-none opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-opacity duration-150">
              <span className="text-[11px] text-sky-300 font-medium block mb-0.5">
                {partnerName} • {habit.category || 'Kebiasaan'}
              </span>
              <p className="leading-snug text-slate-100 break-words">{habit.title}</p>
              <div className="absolute top-full left-4 -mt-1 border-4 border-transparent border-t-slate-900" />
            </div>
          </div>
        </div>

        {/* Status badge: rounded-xl matching buttons */}
        <div
          className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-1.5 shrink-0 ${
            isCompleted
              ? 'glossy-blue'
              : 'bg-slate-100 text-slate-500 border border-slate-200/80'
          }`}
        >
          {isCompleted ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[2] text-white" />
              <span>Selesai</span>
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5 stroke-[1.75] text-slate-400" />
              <span>Menunggu</span>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
