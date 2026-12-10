import nodemailer from 'nodemailer';

/**
 * Helper pengiriman email untuk Ruang Bersama.
 * Mendukung:
 * 1. Gmail SMTP (via GMAIL_USER & GMAIL_APP_PASSWORD) — paling praktis tanpa perlu beli domain.
 * 2. Resend API (via RESEND_API_KEY & EMAIL_FROM_ADDRESS) — jika menggunakan custom domain.
 */

export function getMailerConfigStatus() {
  const hasGmail = Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
  const hasResend = Boolean(process.env.RESEND_API_KEY);

  if (hasGmail) {
    return {
      configured: true,
      provider: 'gmail',
      sender: process.env.GMAIL_USER,
    };
  }

  if (hasResend) {
    return {
      configured: true,
      provider: 'resend',
      sender: process.env.EMAIL_FROM_ADDRESS || 'onboarding@resend.dev',
    };
  }

  return {
    configured: false,
    provider: null,
    sender: null,
  };
}

export async function sendEmail({ to, subject, html, text, replyTo }) {
  if (!to || !String(to).includes('@')) {
    throw new Error('Alamat email tujuan tidak valid.');
  }

  const fromName = process.env.EMAIL_FROM_NAME || 'Ruang Bersama';
  const gmailUser = process.env.GMAIL_USER?.trim();
  const gmailPass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, '');
  const resendKey = process.env.RESEND_API_KEY?.trim();

  // 1. Prioritas: Gmail SMTP (App Password)
  if (gmailUser && gmailPass) {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: gmailUser,
        pass: gmailPass,
      },
    });

    const info = await transporter.sendMail({
      from: `"${fromName}" <${gmailUser}>`,
      to,
      replyTo: replyTo || gmailUser,
      subject,
      text,
      html,
      headers: {
        'X-Entity-Ref-ID': `ruangbersama-${Date.now()}`,
      },
    });

    return {
      provider: 'gmail',
      messageId: info.messageId,
      accepted: info.accepted,
    };
  }

  // 2. Alternatif: Resend HTTP API
  if (resendKey) {
    const fromAddr = process.env.EMAIL_FROM_ADDRESS || 'onboarding@resend.dev';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: `${fromName} <${fromAddr}>`,
        to: [to],
        reply_to: replyTo || fromAddr,
        subject,
        html,
        text,
      }),
    });

    const json = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(json?.message || json?.error || `Resend error (${res.status})`);
    }

    return {
      provider: 'resend',
      messageId: json?.id || null,
      accepted: [to],
    };
  }

  throw new Error(
    'Konfigurasi pengirim email belum diatur. Tambahkan GMAIL_USER & GMAIL_APP_PASSWORD (atau RESEND_API_KEY) di .env.local / environment variables.'
  );
}
