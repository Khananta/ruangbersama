'use client';

import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, Eye, EyeOff, AlertCircle, Check } from 'lucide-react';
import { supabase, isSupabaseConfigured, DEFAULT_COUPLE_ID } from '../lib/supabaseClient';
import {
  StarLogoBadge,
  SparkleSolidIcon,
  TasksSolidIcon,
  StudySolidIcon,
  CalendarSolidIcon,
  JournalSolidIcon,
} from './SolidIcons';

const PREVIEW_HABITS_KHANIF = [
  { label: 'Olahraga pagi', done: true },
  { label: 'Membaca 20 menit', done: true },
  { label: 'Minum air 2 liter', done: false },
];

const PREVIEW_HABITS_ARUM = [
  { label: 'Jurnal harian', done: true },
  { label: 'Skincare malam', done: true },
  { label: 'Tidur sebelum 22.30', done: true },
];

export const LoginPage = ({ onLoginSuccess, onLoginFailure }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    const cleanEmail = email.trim().toLowerCase();

    // 1. Try Supabase Auth first
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: password,
        });

        if (!error && data?.user) {
          const authUser = data.user;
          const name = authUser.user_metadata?.name || (cleanEmail.includes('khanif') ? 'Khanif' : 'Arum');
          await supabase.from('profiles').upsert({
            id: authUser.id,
            couple_id: DEFAULT_COUPLE_ID,
            email: cleanEmail,
            name: name,
            role: 'partner',
            updated_at: new Date().toISOString(),
          });
          onLoginSuccess(authUser);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.warn('Supabase auth error:', err);
      }
    }

    // 2. Local fallback credentials
    if (cleanEmail === 'khanif@gmail.com' && password === 'khanif2806') {
      onLoginSuccess({
        id: 'user-khanif-local',
        email: 'khanif@gmail.com',
        user_metadata: { name: 'Khanif' },
      });
      setLoading(false);
      return;
    }

    if (cleanEmail === 'arum@gmail.com' && password === 'arum1810') {
      onLoginSuccess({
        id: 'user-arum-local',
        email: 'arum@gmail.com',
        user_metadata: { name: 'Arum' },
      });
      setLoading(false);
      return;
    }

    // Fallback error
    const msg = 'Email atau kata sandi tidak cocok. Silakan coba lagi.';
    setErrorMsg(msg);
    if (onLoginFailure) onLoginFailure(msg);
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full flex bg-[#F7F9FC] font-sans">
      {/* ── LEFT SECTION: Clean Login Form ── */}
      <div className="relative w-full lg:w-1/2 min-h-screen flex flex-col justify-between p-6 sm:p-10 lg:p-12 overflow-hidden">
        {/* Subtle hairline grid pattern inspired by notebook paper */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(15, 23, 42, 0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />

        {/* Top-left brand */}
        <div className="relative z-10 flex items-center gap-2.5">
          <StarLogoBadge className="w-8 h-8" />
          <span className="text-[15px] font-semibold text-slate-900 tracking-tight">
            Ruang Bersama
          </span>
        </div>

        {/* Center form block */}
        <div className="relative z-10 w-full max-w-[380px] mx-auto my-auto py-8 space-y-6">
          <div className="space-y-2 text-center">
            <div className="flex justify-center mb-4">
              <StarLogoBadge className="w-11 h-11" />
            </div>
            <h1 className="text-2xl font-semibold text-slate-900 tracking-tight leading-tight">
              Masuk ke Ruang Bersama
            </h1>
            <p className="text-sm text-slate-500 font-normal">
              Masuk ke akunmu untuk mengakses workspace privat Ruang Bersama
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-medium flex items-center gap-2.5 animate-fade-in"
            >
              <AlertCircle className="w-4 h-4 shrink-0 stroke-[1.75]" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-1.5">
              <label htmlFor="login-email" className="text-xs font-semibold text-slate-700 block">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 stroke-[1.5] text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="khanif@gmail.com atau arum@gmail.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-colors font-sans"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1.5">
              <label htmlFor="login-password" className="text-xs font-semibold text-slate-700 block">
                Kata Sandi
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 stroke-[1.5] text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 placeholder-slate-400 shadow-2xs focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 transition-colors font-sans"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Lihat kata sandi'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4 stroke-[1.5]" />
                  ) : (
                    <Eye className="w-4 h-4 stroke-[1.5]" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button — matches app-wide glossy-blue rounded-xl style */}
            <button
              id="login-submit"
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl glossy-blue text-sm font-medium transition-[transform,opacity,background-color] duration-150 active:scale-[0.98] flex items-center justify-center gap-2 mt-2 disabled:opacity-60"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Memproses</span>
                </span>
              ) : (
                <>
                  <span>Masuk</span>
                  <ArrowRight className="w-4 h-4 stroke-[1.75]" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Quiet footer */}
        <div className="relative z-10 flex items-center text-xs text-slate-400">
          <span>Private Couple Space</span>
        </div>
      </div>

      {/* ── RIGHT SECTION: Framed Sky-Blue Panel + Real Product Preview ── */}
      <div className="hidden lg:flex w-1/2 min-h-screen p-4">
        <div className="relative w-full rounded-3xl bg-[#0284C7] overflow-hidden flex flex-col justify-between text-white border border-sky-400/30">
          {/* Calm copy area */}
          <div className="relative z-10 p-10 xl:p-12 pb-6 space-y-4 max-w-lg">
            <h2 className="text-2xl xl:text-3xl font-semibold tracking-tight text-white leading-snug">
              Tumbuh dan konsisten bersama setiap hari
            </h2>
            <p className="text-sm text-sky-100/90 leading-relaxed font-normal">
              Satu workspace privat untuk saling memantau habit harian, menyelaraskan agenda bersama, dan berefleksi setiap akhir pekan.
            </p>

            {/* Subtle slide indicator */}
            <div className="flex items-center gap-1.5 pt-1" aria-hidden="true">
              <span className="w-6 h-1.5 rounded-full bg-white" />
              <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
              <span className="w-1.5 h-1.5 rounded-full bg-white/40" />
            </div>
          </div>

          {/* Angled Real Product Preview rising from bottom-right */}
          <div className="relative z-10 flex-1 flex items-end justify-end pl-10 xl:pl-14 pt-2 overflow-hidden">
            <div
              className="w-[108%] max-w-[640px] bg-[#F7F9FC] text-slate-900 rounded-tl-2xl border border-white/60 shadow-2xl overflow-hidden origin-bottom-right translate-y-4 translate-x-6 -rotate-3"
              aria-hidden="true"
            >
              {/* Mock App Shell */}
              <div className="flex min-h-[380px]">
                {/* Mini Sidebar */}
                <div className="w-44 shrink-0 bg-white border-r border-slate-200/80 p-3.5 space-y-4">
                  <div className="flex items-center gap-2 px-1">
                    <StarLogoBadge className="w-7 h-7" />
                    <div>
                      <div className="text-[11px] font-semibold text-slate-900 leading-tight">
                        Ruang Bersama
                      </div>
                      <div className="text-[9px] text-slate-400 leading-tight">
                        Make your habit
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg glossy-sky-soft text-[11px] font-semibold text-sky-900">
                      <span className="w-5 h-5 rounded-md glossy-blue flex items-center justify-center shrink-0">
                        <SparkleSolidIcon className="w-3 h-3 text-white" />
                      </span>
                      <span>Habit</span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-slate-500">
                      <TasksSolidIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>Kegiatan Harian</span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-slate-500">
                      <StudySolidIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>Tugas Kuliah</span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-slate-500">
                      <CalendarSolidIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>Kalender</span>
                    </div>
                    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] text-slate-500">
                      <JournalSolidIcon className="w-3.5 h-3.5 text-slate-400" />
                      <span>Refleksi</span>
                    </div>
                  </div>
                </div>

                {/* Mini Main Content */}
                <div className="flex-1 p-4 space-y-3.5">
                  {/* Top bar */}
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-lg bg-white border border-slate-200/80 text-[10px]">
                      <span className="font-semibold text-sky-700">Selasa</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300" />
                      <span className="text-slate-700 tabular-nums">2 Desember 2026</span>
                    </div>
                    <div className="px-2.5 py-1 rounded-lg glossy-blue text-[10px] font-medium">
                      Tambah Habit
                    </div>
                  </div>

                  {/* Dual Habit Cards */}
                  <div className="grid grid-cols-2 gap-3">
                    {/* Khanif Card */}
                    <div className="bg-white rounded-xl border border-slate-200/80 p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">Khanif</span>
                        <span className="text-[10px] font-medium text-sky-700 tabular-nums">2/3</span>
                      </div>
                      <div className="space-y-1.5">
                        {PREVIEW_HABITS_KHANIF.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-[10px]"
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 ${
                                item.done ? 'bg-[#0284C7] text-white' : 'border border-slate-300 bg-white'
                              }`}
                            >
                              {item.done && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                            </span>
                            <span className={item.done ? 'text-slate-700' : 'text-slate-500'}>
                              {item.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Arum Card */}
                    <div className="bg-white rounded-xl border border-slate-200/80 p-3 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">Arum</span>
                        <span className="text-[10px] font-medium text-sky-700 tabular-nums">3/3</span>
                      </div>
                      <div className="space-y-1.5">
                        {PREVIEW_HABITS_ARUM.map((item) => (
                          <div
                            key={item.label}
                            className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-100 text-[10px]"
                          >
                            <span
                              className={`w-3.5 h-3.5 rounded flex items-center justify-center shrink-0 ${
                                item.done ? 'bg-[#0284C7] text-white' : 'border border-slate-300 bg-white'
                              }`}
                            >
                              {item.done && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                            </span>
                            <span className="text-slate-700">{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Shared Agenda Strip */}
                  <div className="bg-white rounded-xl border border-slate-200/80 p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-900">Agenda Bersama</span>
                      <span className="text-[10px] text-slate-400 tabular-nums">Minggu ini</span>
                    </div>
                    <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-sky-50/70 border border-sky-200/70 text-[10px]">
                      <span className="font-medium text-slate-800">Refleksi Pekanan &amp; Call</span>
                      <span className="text-sky-700 font-medium tabular-nums">Minggu, 20.00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
