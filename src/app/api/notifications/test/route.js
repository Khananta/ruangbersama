import { NextResponse } from 'next/server';
import { sendEmail, getMailerConfigStatus } from '../../../../lib/mailer';
import { buildReminderEmail } from '../../../../lib/emailTemplates';
import { collectCouplePendingSummary } from '../../../../lib/notificationChecker';

export const dynamic = 'force-dynamic';

export async function GET() {
  const status = getMailerConfigStatus();
  return NextResponse.json({
    ok: true,
    ...status,
  });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      to,
      recipientRole = 'user2', // 'user1' (Khanif) atau 'user2' (Arum)
      recipientName,
      partnerName,
      scenario = 'full', // 'full' | 'message' | 'activities' | 'live'
      customNote = '',
      appUrl,
    } = body || {};

    if (!to || !String(to).includes('@')) {
      return NextResponse.json(
        { ok: false, error: 'Masukkan alamat email tujuan yang valid terlebih dahulu.' },
        { status: 400 }
      );
    }

    const baseAppUrl =
      appUrl ||
      process.env.NEXT_PUBLIC_APP_URL ||
      request.headers.get('origin') ||
      'https://ruangbersama.vercel.app';

    const resolvedRecipient = recipientName || (recipientRole === 'user1' ? 'Khanif' : 'Arum');
    const resolvedPartner = partnerName || (recipientRole === 'user1' ? 'Arum' : 'Khanif');

    let emailPayload;

    if (scenario === 'live') {
      const summary = await collectCouplePendingSummary();
      const targetData = recipientRole === 'user1' ? summary.user1 : summary.user2;
      emailPayload = buildReminderEmail({
        recipientName: resolvedRecipient,
        partnerName: resolvedPartner,
        missingDailyMessage: targetData.missingDailyMessage,
        pendingHabits: targetData.pendingHabits,
        pendingTasks: targetData.pendingTasks,
        pendingAssignments: targetData.pendingAssignments,
        pendingAgenda: targetData.pendingAgenda,
        appUrl: baseAppUrl,
        isTest: true,
        customNote:
          customNote ||
          'Data di atas diambil langsung dari kondisi aktivitas hari ini di Ruang Bersama.',
      });
    } else if (scenario === 'message') {
      emailPayload = buildReminderEmail({
        recipientName: resolvedRecipient,
        partnerName: resolvedPartner,
        missingDailyMessage: true,
        pendingHabits: [],
        pendingTasks: [],
        pendingAssignments: [],
        pendingAgenda: [],
        appUrl: baseAppUrl,
        isTest: true,
        customNote,
      });
    } else if (scenario === 'activities') {
      emailPayload = buildReminderEmail({
        recipientName: resolvedRecipient,
        partnerName: resolvedPartner,
        missingDailyMessage: false,
        pendingHabits: [
          { title: 'Minum air putih 2 liter', category: 'Kesehatan' },
          { title: 'Membaca buku 15 menit', category: 'Belajar' },
        ],
        pendingTasks: [
          { title: 'Rapikan catatan kuliah minggu ini', time: '19:30' },
        ],
        pendingAgenda: [
          { title: 'Refleksi pekanan & video call', time: '20:00', category: 'together' },
        ],
        appUrl: baseAppUrl,
        isTest: true,
        customNote,
      });
    } else {
      // 'full' — tampilan lengkap semua komponen template
      emailPayload = buildReminderEmail({
        recipientName: resolvedRecipient,
        partnerName: resolvedPartner,
        missingDailyMessage: true,
        pendingHabits: [
          { title: 'Olahraga ringan 15 menit', category: 'Kesehatan' },
          { title: 'Minum air putih 2 liter', category: 'Kesehatan' },
        ],
        pendingTasks: [
          { title: 'Selesaikan rangkuman materi hari ini', time: '19:00' },
        ],
        pendingAssignments: [
          { title: 'Laporan Praktikum Bab 3', course: 'Mata Kuliah Utama', due_date: 'Besok', due_time: '23:59' },
        ],
        pendingAgenda: [
          { title: 'Quality time & refleksi pekanan', time: '20:00', category: 'together' },
        ],
        appUrl: baseAppUrl,
        isTest: true,
        customNote,
      });
    }

    const result = await sendEmail({
      to: String(to).trim(),
      subject: emailPayload.subject,
      html: emailPayload.html,
      text: emailPayload.text,
    });

    return NextResponse.json({
      ok: true,
      message: `Email uji coba berhasil dikirim ke ${to}`,
      provider: result.provider,
      messageId: result.messageId,
    });
  } catch (err) {
    console.error('Test email error:', err);
    return NextResponse.json(
      { ok: false, error: err?.message || 'Gagal mengirim email uji coba.' },
      { status: 500 }
    );
  }
}
