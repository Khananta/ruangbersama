import { NextResponse } from 'next/server';
import { sendEmail } from '../../../../lib/mailer';
import { buildReminderEmail } from '../../../../lib/emailTemplates';
import { collectCouplePendingSummary } from '../../../../lib/notificationChecker';

export const dynamic = 'force-dynamic';

async function handleCronRequest(request) {
  try {
    // Verifikasi CRON_SECRET jika diatur di environment variables
    const cronSecret = process.env.CRON_SECRET?.trim();
    if (cronSecret) {
      const authHeader = request.headers.get('authorization') || '';
      const url = new URL(request.url);
      const querySecret = url.searchParams.get('secret') || '';
      const bearerToken = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

      if (bearerToken !== cronSecret && querySecret !== cronSecret) {
        return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });
      }
    }

    const summary = await collectCouplePendingSummary();
    if (summary.settings.enabled === false) {
      return NextResponse.json({
        ok: true,
        skipped: true,
        reason: 'Notifikasi email otomatis sedang dinonaktifkan di pengaturan.',
      });
    }

    const appUrl =
      process.env.NEXT_PUBLIC_APP_URL ||
      request.headers.get('origin') ||
      'https://ruangbersama.vercel.app';

    const results = [];

    for (const [key, account] of [
      ['user1', summary.user1],
      ['user2', summary.user2],
    ]) {
      const hasPending =
        account.missingDailyMessage ||
        account.pendingHabits.length > 0 ||
        account.pendingTasks.length > 0 ||
        account.pendingAssignments.length > 0 ||
        account.pendingAgenda.length > 0;

      if (!account.targetEmail || !account.targetEmail.includes('@')) {
        results.push({
          account: key,
          name: account.name,
          status: 'skipped',
          reason: 'Alamat email tujuan belum diatur.',
        });
        continue;
      }

      if (!hasPending) {
        results.push({
          account: key,
          name: account.name,
          email: account.targetEmail,
          status: 'skipped',
          reason: 'Semua pesan dan aktivitas hari ini sudah selesai.',
        });
        continue;
      }

      const emailPayload = buildReminderEmail({
        recipientName: account.name,
        partnerName: account.partnerName,
        missingDailyMessage: account.missingDailyMessage,
        pendingHabits: account.pendingHabits,
        pendingTasks: account.pendingTasks,
        pendingAssignments: account.pendingAssignments,
        pendingAgenda: account.pendingAgenda,
        appUrl,
        isTest: false,
      });

      const sendResult = await sendEmail({
        to: account.targetEmail,
        subject: emailPayload.subject,
        html: emailPayload.html,
        text: emailPayload.text,
      });

      results.push({
        account: key,
        name: account.name,
        email: account.targetEmail,
        status: 'sent',
        provider: sendResult.provider,
        messageId: sendResult.messageId,
        counts: {
          missingDailyMessage: account.missingDailyMessage,
          pendingHabits: account.pendingHabits.length,
          pendingTasks: account.pendingTasks.length,
          pendingAssignments: account.pendingAssignments.length,
          pendingAgenda: account.pendingAgenda.length,
        },
      });
    }

    return NextResponse.json({
      ok: true,
      date: summary.todayStr,
      results,
    });
  } catch (err) {
    console.error('Cron notification error:', err);
    return NextResponse.json(
      { ok: false, error: err?.message || 'Gagal menjalankan cron notifikasi.' },
      { status: 500 }
    );
  }
}

export async function GET(request) {
  return handleCronRequest(request);
}

export async function POST(request) {
  return handleCronRequest(request);
}
