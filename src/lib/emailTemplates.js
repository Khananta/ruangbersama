/**
 * Template Email HTML & Plain-Text sesuai tema Ruang Bersama.
 * Palet: Background #F7F9FC, Card #FFFFFF, Border #E2E8F0, Primary Sky #0284C7, Soft Sky #E0F2FE / #F0F9FF.
 * Kompatibel penuh dengan Gmail (Web, Android, iOS) & Apple Mail menggunakan table layout + inline styles.
 */

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export function formatIndonesianDate(dateInput = new Date()) {
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Jakarta',
  }).format(date);
}

/**
 * Membangun email pengingat Ruang Bersama.
 *
 * @param {Object} params
 * @param {string} params.recipientName - Nama penerima (misal: "Arum" atau "Khanif")
 * @param {string} params.partnerName - Nama pasangan (misal: "Khanif" atau "Arum")
 * @param {boolean} params.missingDailyMessage - true jika penerima belum mengirim pesan harian hari ini
 * @param {Array<{title: string, category?: string}>} params.pendingHabits - Habit rutin yang belum dicentang
 * @param {Array<{title: string, time?: string}>} params.pendingTasks - Kegiatan harian yang belum selesai
 * @param {Array<{title: string, course?: string, due_date?: string, due_time?: string}>} params.pendingAssignments - Tugas kuliah mendekati deadline
 * @param {Array<{title: string, time?: string, category?: string}>} params.pendingAgenda - Agenda kalender hari ini yang belum terlaksana
 * @param {string} params.appUrl - URL dasar website Ruang Bersama
 * @param {boolean} [params.isTest=false] - Menandai jika ini adalah email uji coba
 * @param {string} [params.customNote=''] - Pesan tambahan opsional
 */
export function buildReminderEmail({
  recipientName = 'Arum',
  partnerName = 'Khanif',
  missingDailyMessage = false,
  pendingHabits = [],
  pendingTasks = [],
  pendingAssignments = [],
  pendingAgenda = [],
  appUrl = 'https://ruangbersama.vercel.app',
  isTest = false,
  customNote = '',
}) {
  const cleanAppUrl = String(appUrl || 'https://ruangbersama.vercel.app').replace(/\/+$/, '');
  const formattedDate = formatIndonesianDate(new Date());

  const totalPendingActivities =
    pendingHabits.length +
    pendingTasks.length +
    pendingAssignments.length +
    pendingAgenda.length;

  // Tentukan subjek email yang natural dan tidak terkesan spam
  let subject = `Pengingat Ruang Bersama — ${formattedDate}`;
  if (isTest) {
    subject = `[Uji Coba] Pengingat Ruang Bersama untuk ${recipientName}`;
  } else if (missingDailyMessage && totalPendingActivities > 0) {
    subject = `Halo ${recipientName}, ${partnerName} menunggu pesan & ada ${totalPendingActivities} aktivitas hari ini`;
  } else if (missingDailyMessage) {
    subject = `Halo ${recipientName}, jangan lupa kirim pesan harian untuk ${partnerName}`;
  } else if (totalPendingActivities > 0) {
    subject = `Halo ${recipientName}, masih ada ${totalPendingActivities} aktivitas yang menunggu hari ini`;
  }

  // Tentukan target tab CTA utama
  let primaryTab = 'dashboard';
  let primaryCtaLabel = 'Buka Ruang Bersama';
  if (missingDailyMessage && totalPendingActivities === 0) {
    primaryTab = 'dashboard';
    primaryCtaLabel = `Kirim Pesan untuk ${partnerName}`;
  } else if (!missingDailyMessage && pendingTasks.length > 0 && pendingHabits.length === 0) {
    primaryTab = 'tasks';
    primaryCtaLabel = 'Lihat Kegiatan Harian';
  } else if (!missingDailyMessage && pendingAssignments.length > 0 && pendingHabits.length === 0 && pendingTasks.length === 0) {
    primaryTab = 'assignments';
    primaryCtaLabel = 'Cek Tugas Kuliah';
  } else if (!missingDailyMessage && pendingAgenda.length > 0 && pendingHabits.length === 0 && pendingTasks.length === 0) {
    primaryTab = 'calendar';
    primaryCtaLabel = 'Buka Kalender & Agenda';
  }

  const primaryCtaUrl = `${cleanAppUrl}/?tab=${primaryTab}`;

  // Helper render item baris daftar aktivitas
  const renderSection = (badgeText, sectionTitle, itemsHtml, tabLink, linkLabel) => `
    <tr>
      <td style="padding: 0 0 14px 0;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 16px;">
          <tr>
            <td style="padding: 16px 18px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td style="padding-bottom: 10px;">
                    <span style="display: inline-block; background-color: #E0F2FE; color: #0369A1; font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 999px; letter-spacing: 0.2px;">
                      ${escapeHtml(badgeText)}
                    </span>
                    <div style="font-size: 14px; font-weight: 600; color: #0F172A; margin-top: 8px;">
                      ${escapeHtml(sectionTitle)}
                    </div>
                  </td>
                </tr>
                <tr>
                  <td>
                    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                      ${itemsHtml}
                    </table>
                  </td>
                </tr>
                <tr>
                  <td style="padding-top: 10px;">
                    <a href="${cleanAppUrl}/?tab=${tabLink}" style="font-size: 12px; font-weight: 600; color: #0284C7; text-decoration: none;">
                      ${escapeHtml(linkLabel)} &rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `;

  const renderChecklistRow = (title, meta = '') => `
    <tr>
      <td style="padding: 6px 0; border-top: 1px solid #F1F5F9;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
          <tr>
            <td width="22" valign="top" style="padding-top: 2px;">
              <span style="display: inline-block; width: 14px; height: 14px; border: 1.5px solid #38BDF8; border-radius: 5px; background-color: #F0F9FF;"></span>
            </td>
            <td valign="top" style="font-size: 13px; color: #1E293B; line-height: 1.45; font-weight: 500;">
              ${escapeHtml(title)}
              ${meta ? `<div style="font-size: 11px; color: #64748B; font-weight: 400; margin-top: 2px;">${escapeHtml(meta)}</div>` : ''}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `;

  // Blok Pesan Harian (highlight soft-sky sesuai .glossy-sky-soft)
  const dailyMessageBlock = missingDailyMessage
    ? `
      <tr>
        <td style="padding: 0 0 14px 0;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F0F9FF; border: 1px solid #BAE6FD; border-radius: 16px;">
            <tr>
              <td style="padding: 18px;">
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                  <tr>
                    <td>
                      <span style="display: inline-block; background-color: #0284C7; color: #FFFFFF; font-size: 11px; font-weight: 600; padding: 4px 10px; border-radius: 999px;">
                        Pesan Harian
                      </span>
                      <div style="font-size: 15px; font-weight: 600; color: #0C4A6E; margin-top: 10px; line-height: 1.4;">
                        ${escapeHtml(partnerName)} belum menerima pesan harianmu hari ini
                      </div>
                      <p style="margin: 6px 0 12px 0; font-size: 13px; color: #334155; line-height: 1.55;">
                        Luangkan satu menit untuk kirim kata penyemangat, doa, atau kabar singkat agar hari ${escapeHtml(partnerName)} terasa lebih hangat.
                      </p>
                      <a href="${cleanAppUrl}/?tab=dashboard" style="display: inline-block; background-color: #FFFFFF; color: #0284C7; border: 1px solid #7DD3FC; font-size: 12px; font-weight: 600; padding: 8px 14px; border-radius: 10px; text-decoration: none;">
                        Tulis Pesan Sekarang &rarr;
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `
    : '';

  // Blok Habit Rutin
  const habitsBlock =
    pendingHabits.length > 0
      ? renderSection(
          `Habit Harian · ${pendingHabits.length} belum dicentang`,
          'Jaga konsistensi habit rutinmu hari ini',
          pendingHabits
            .slice(0, 6)
            .map((h) => renderChecklistRow(h.title, h.category ? `Kategori: ${h.category}` : ''))
            .join(''),
          'dashboard',
          'Buka tracker habit'
        )
      : '';

  // Blok Kegiatan Harian
  const tasksBlock =
    pendingTasks.length > 0
      ? renderSection(
          `Kegiatan Harian · ${pendingTasks.length} tersisa`,
          'Daftar kegiatan hari ini yang belum selesai',
          pendingTasks
            .slice(0, 6)
            .map((t) => renderChecklistRow(t.title, t.time ? `Jadwal: ${t.time} WIB` : 'Target hari ini'))
            .join(''),
          'tasks',
          'Selesaikan kegiatan harian'
        )
      : '';

  // Blok Tugas Kuliah
  const assignmentsBlock =
    pendingAssignments.length > 0
      ? renderSection(
          `Tugas Kuliah · ${pendingAssignments.length} mendekati tenggat`,
          'Tugas kuliah yang perlu segera dicek',
          pendingAssignments
            .slice(0, 5)
            .map((a) => {
              const metaParts = [];
              if (a.course) metaParts.push(a.course);
              if (a.due_date) metaParts.push(`Tenggat: ${a.due_date}${a.due_time ? ` · ${a.due_time}` : ''}`);
              return renderChecklistRow(a.title, metaParts.join(' • '));
            })
            .join(''),
          'assignments',
          'Kelola tugas kuliah'
        )
      : '';

  // Blok Agenda Kalender
  const agendaBlock =
    pendingAgenda.length > 0
      ? renderSection(
          `Kalender & Agenda · ${pendingAgenda.length} jadwal hari ini`,
          'Agenda hari ini yang belum ditandai terlaksana',
          pendingAgenda
            .slice(0, 5)
            .map((e) => {
              const label = e.category === 'together' ? 'Agenda bersama' : 'Jadwal pribadi';
              const meta = e.time ? `${label} • Pukul ${e.time} WIB` : label;
              return renderChecklistRow(e.title, meta);
            })
            .join(''),
          'calendar',
          'Lihat kalender bersama'
        )
      : '';

  // Blok catatan tambahan (jika ada, misal dari uji kirim)
  const customNoteBlock = customNote
    ? `
      <tr>
        <td style="padding: 0 0 14px 0;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F8FAFC; border: 1px dashed #CBD5E1; border-radius: 14px;">
            <tr>
              <td style="padding: 14px 16px; font-size: 12px; color: #475569; line-height: 1.55;">
                <strong style="color: #0F172A;">Catatan:</strong> ${escapeHtml(customNote)}
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `
    : '';

  const testBanner = isTest
    ? `
      <tr>
        <td style="padding: 0 0 14px 0;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #EFF6FF; border: 1px solid #BFDBFE; border-radius: 12px;">
            <tr>
              <td style="padding: 10px 14px; font-size: 12px; color: #1D4ED8; text-align: center; font-weight: 500;">
                Ini adalah email uji coba dari Pengaturan Notifikasi Ruang Bersama.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    `
    : '';

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(subject)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F7F9FC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #0F172A; -webkit-font-smoothing: antialiased;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color: #F7F9FC; padding: 28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width: 560px; width: 100%;">
          
          <!-- Header Brand -->
          <tr>
            <td style="padding: 0 4px 18px 4px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td valign="middle">
                    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
                      <tr>
                        <td width="38" height="38" align="center" valign="middle" style="background-color: #0284C7; border-radius: 12px; color: #FFFFFF; font-size: 18px; line-height: 38px; font-weight: 700;">
                          &#9733;
                        </td>
                        <td style="padding-left: 11px;">
                          <div style="font-size: 15px; font-weight: 600; color: #0F172A; line-height: 1.2;">
                            Ruang Bersama
                          </div>
                          <div style="font-size: 11px; color: #64748B; margin-top: 2px;">
                            Make your habit &bull; Private Couple Space
                          </div>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display: inline-block; background-color: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 10px; padding: 6px 10px; font-size: 11px; color: #475569; font-weight: 500;">
                      ${escapeHtml(formattedDate)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Container Card -->
          <tr>
            <td style="background-color: #FFFFFF; border: 1px solid #E2E8F0; border-radius: 22px; padding: 26px 22px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                ${testBanner}

                <!-- Greeting -->
                <tr>
                  <td style="padding-bottom: 18px;">
                    <h1 style="margin: 0; font-size: 20px; font-weight: 600; color: #0F172A; line-height: 1.3;">
                      Halo ${escapeHtml(recipientName)},
                    </h1>
                    <p style="margin: 8px 0 0 0; font-size: 13.5px; color: #475569; line-height: 1.6;">
                      Ini ringkasan pengingat ringan dari <strong style="color: #0F172A;">Ruang Bersama</strong> supaya hari ini tetap konsisten dan tidak ada hal kecil yang terlewat.
                    </p>
                  </td>
                </tr>

                ${dailyMessageBlock}
                ${habitsBlock}
                ${tasksBlock}
                ${assignmentsBlock}
                ${agendaBlock}
                ${customNoteBlock}

                <!-- Main CTA Button -->
                <tr>
                  <td align="center" style="padding: 12px 0 6px 0;">
                    <a href="${primaryCtaUrl}" style="display: inline-block; background-color: #0284C7; color: #FFFFFF; font-size: 14px; font-weight: 600; padding: 13px 26px; border-radius: 12px; text-decoration: none; letter-spacing: 0.1px;">
                      ${escapeHtml(primaryCtaLabel)}
                    </a>
                  </td>
                </tr>

                <!-- Direct URL fallback -->
                <tr>
                  <td align="center" style="padding-top: 10px;">
                    <p style="margin: 0; font-size: 11px; color: #94A3B8; line-height: 1.5;">
                      Atau buka langsung melalui tautan:
                      <a href="${cleanAppUrl}" style="color: #0284C7; text-decoration: underline;">${escapeHtml(cleanAppUrl)}</a>
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding: 18px 12px 6px 12px;">
              <p style="margin: 0; font-size: 11px; color: #94A3B8; line-height: 1.6;">
                Email pengingat otomatis ini dikirim dari workspace privat <strong style="color: #64748B;">Ruang Bersama</strong>.<br />
                Pengaturan alamat email tujuan dapat diubah kapan saja melalui menu Akun &amp; Tampilan.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  // Plain-text fallback (penting untuk mencegah filter spam Gmail)
  const textLines = [
    `Ruang Bersama — ${formattedDate}`,
    ``,
    `Halo ${recipientName},`,
    `Ini ringkasan pengingat ringan dari Ruang Bersama untuk hari ini:`,
    ``,
  ];

  if (missingDailyMessage) {
    textLines.push(`[Pesan Harian] ${partnerName} belum menerima pesan harianmu hari ini.`);
    textLines.push(`-> Kirim pesan: ${cleanAppUrl}/?tab=dashboard`);
    textLines.push(``);
  }
  if (pendingHabits.length > 0) {
    textLines.push(`[Habit Harian - ${pendingHabits.length} belum dicentang]`);
    pendingHabits.slice(0, 6).forEach((h) => textLines.push(`- ${h.title}`));
    textLines.push(``);
  }
  if (pendingTasks.length > 0) {
    textLines.push(`[Kegiatan Harian - ${pendingTasks.length} tersisa]`);
    pendingTasks.slice(0, 6).forEach((t) => textLines.push(`- ${t.title}${t.time ? ` (${t.time} WIB)` : ''}`));
    textLines.push(``);
  }
  if (pendingAssignments.length > 0) {
    textLines.push(`[Tugas Kuliah - ${pendingAssignments.length} mendekati tenggat]`);
    pendingAssignments.slice(0, 5).forEach((a) => textLines.push(`- ${a.title}${a.due_date ? ` (Tenggat: ${a.due_date})` : ''}`));
    textLines.push(``);
  }
  if (pendingAgenda.length > 0) {
    textLines.push(`[Kalender & Agenda - ${pendingAgenda.length} jadwal hari ini]`);
    pendingAgenda.slice(0, 5).forEach((e) => textLines.push(`- ${e.title}${e.time ? ` (${e.time} WIB)` : ''}`));
    textLines.push(``);
  }
  if (customNote) {
    textLines.push(`Catatan: ${customNote}`);
    textLines.push(``);
  }
  textLines.push(`Buka Ruang Bersama: ${primaryCtaUrl}`);

  return {
    subject,
    html,
    text: textLines.join('\n'),
  };
}
