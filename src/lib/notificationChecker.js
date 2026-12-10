import { createClient } from '@supabase/supabase-js';
import { DEFAULT_COUPLE_ID } from './supabaseClient';

/**
 * Ambil tanggal hari ini dalam timezone Asia/Jakarta (YYYY-MM-DD).
 */
export function getJakartaDateString(offsetDays = 0) {
  const now = new Date();
  const target = new Date(now.getTime() + offsetDays * 86400000);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(target);

  const year = parts.find((p) => p.type === 'year')?.value;
  const month = parts.find((p) => p.type === 'month')?.value;
  const day = parts.find((p) => p.type === 'day')?.value;
  return `${year}-${month}-${day}`;
}

export function getServerSupabaseClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}

/**
 * Mengambil ringkasan aktivitas hari ini yang belum dilakukan untuk kedua akun (user1 = Khanif, user2 = Arum).
 */
export async function collectCouplePendingSummary() {
  const supabase = getServerSupabaseClient();
  if (!supabase) {
    throw new Error('Supabase belum dikonfigurasi di environment variables.');
  }

  const todayStr = getJakartaDateString(0);
  const upcomingLimitStr = getJakartaDateString(2); // H+2 untuk tenggat tugas kuliah

  const [
    settingsRes,
    profilesRes,
    habitsRes,
    logsRes,
    tasksRes,
    assignmentsRes,
    agendaRes,
    journalsRes,
  ] = await Promise.all([
    supabase.from('notification_settings').select('*').eq('couple_id', DEFAULT_COUPLE_ID).maybeSingle(),
    supabase.from('profiles').select('*'),
    supabase.from('habits').select('*').eq('is_active', true),
    supabase.from('habit_logs').select('*').eq('completed_at', todayStr),
    supabase.from('daily_tasks').select('*').eq('date', todayStr).eq('is_completed', false),
    supabase
      .from('college_assignments')
      .select('*')
      .eq('is_completed', false)
      .lte('due_date', upcomingLimitStr)
      .order('due_date', { ascending: true }),
    supabase.from('agenda_events').select('*').eq('date', todayStr),
    supabase.from('daily_journals').select('*').eq('date', todayStr),
  ]);

  const settings = settingsRes.data || {
    couple_id: DEFAULT_COUPLE_ID,
    user1_email: '',
    user2_email: '',
    enabled: true,
    notify_daily_message: true,
    notify_habits: true,
    notify_tasks: true,
    notify_assignments: true,
    notify_agenda: true,
  };

  const profiles = profilesRes.data || [];
  const user1Profile =
    profiles.find((p) => p.email?.toLowerCase().includes('khanif')) || {
      id: '11111111-1111-1111-1111-111111111111',
      name: 'Khanif',
      email: 'khanif@gmail.com',
    };
  const user2Profile =
    profiles.find((p) => p.email?.toLowerCase().includes('arum')) || {
      id: '22222222-2222-2222-2222-222222222222',
      name: 'Arum',
      email: 'arum@gmail.com',
    };

  // Kumpulkan semua kemungkinan ID user1 / user2 (termasuk ID fallback & profile DB)
  const user1Ids = new Set(
    [
      user1Profile.id,
      ...profiles.filter((p) => p.email?.toLowerCase().includes('khanif')).map((p) => p.id),
      '11111111-1111-1111-1111-111111111111',
      'e258766b-78f3-43e0-8901-0ae225c75cc3',
    ].map(String)
  );

  const user2Ids = new Set(
    [
      user2Profile.id,
      ...profiles.filter((p) => p.email?.toLowerCase().includes('arum')).map((p) => p.id),
      '22222222-2222-2222-2222-222222222222',
      'afc77284-caab-413b-be18-38f14ca07fc2',
    ].map(String)
  );

  const habits = habitsRes.data || [];
  const logs = logsRes.data || [];
  const tasks = tasksRes.data || [];
  const assignments = assignmentsRes.data || [];
  const agenda = (agendaRes.data || []).filter((e) => !e.is_completed);
  const journals = journalsRes.data || [];

  const buildForAccount = (idSet, name, partnerName, targetEmail) => {
    const hasSentJournal = journals.some(
      (j) => idSet.has(String(j.user_id)) && String(j.content || '').trim().length > 0
    );

    const myHabits = habits.filter((h) => idSet.has(String(h.user_id)));
    const completedHabitIds = new Set(
      logs.filter((l) => idSet.has(String(l.user_id))).map((l) => String(l.habit_id))
    );
    const pendingHabits = myHabits.filter((h) => !completedHabitIds.has(String(h.id)));

    const pendingTasks = tasks.filter((t) => idSet.has(String(t.user_id)));
    const pendingAssignments = assignments.filter((a) => idSet.has(String(a.user_id)));
    const pendingAgenda = agenda.filter(
      (e) => e.category === 'together' || idSet.has(String(e.created_by))
    );

    return {
      name,
      partnerName,
      targetEmail: (targetEmail || '').trim(),
      missingDailyMessage: settings.notify_daily_message !== false ? !hasSentJournal : false,
      pendingHabits: settings.notify_habits !== false ? pendingHabits : [],
      pendingTasks: settings.notify_tasks !== false ? pendingTasks : [],
      pendingAssignments: settings.notify_assignments !== false ? pendingAssignments : [],
      pendingAgenda: settings.notify_agenda !== false ? pendingAgenda : [],
    };
  };

  return {
    todayStr,
    settings,
    user1: buildForAccount(
      user1Ids,
      user1Profile.name || 'Khanif',
      user2Profile.name || 'Arum',
      settings.user1_email
    ),
    user2: buildForAccount(
      user2Ids,
      user2Profile.name || 'Arum',
      user1Profile.name || 'Khanif',
      settings.user2_email
    ),
  };
}
