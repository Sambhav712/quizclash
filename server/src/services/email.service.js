import { env } from '../config/env.js';
import { logger } from '../config/logger.js';

const BREVO_ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function wrapEmailLayout({ title, bodyHtml, ctaLabel, ctaUrl }) {
  const safeTitle = escapeHtml(title);
  const ctaBlock =
    ctaLabel && ctaUrl
      ? `<p style="margin:24px 0 8px;">
          <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background-color:#0284c7;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:12px 22px;border-radius:8px;">
            ${escapeHtml(ctaLabel)}
          </a>
        </p>
        <p style="margin:0;color:#6b7280;font-size:12px;word-break:break-all;">
          If the button does not work, copy this link: ${escapeHtml(ctaUrl)}
        </p>`
      : '';

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:24px;background-color:#f9fafb;font-family:Inter,Arial,sans-serif;color:#111827;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#ffffff;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">
      <tr>
        <td style="padding:20px 28px;border-bottom:1px solid #e5e7eb;background-color:#f0f9ff;">
          <strong style="font-size:18px;color:#0284c7;letter-spacing:-0.02em;">QuizClash</strong>
        </td>
      </tr>
      <tr>
        <td style="padding:28px;">
          <h1 style="margin:0 0 12px;font-size:20px;line-height:1.3;color:#111827;">${safeTitle}</h1>
          ${bodyHtml}
          ${ctaBlock}
        </td>
      </tr>
      <tr>
        <td style="padding:16px 28px;border-top:1px solid #e5e7eb;color:#6b7280;font-size:12px;">
          This is an automated email from QuizClash. If you did not request this, you can safely ignore it.
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

export class EmailService {
  isConfigured() {
    return Boolean(env.BREVO_API_KEY && env.BREVO_SENDER_EMAIL);
  }

  async sendEmail({ to, toName = '', subject, htmlContent }) {
    if (!this.isConfigured()) {
      logger.warn(
        { subject, hasKey: Boolean(env.BREVO_API_KEY), hasSender: Boolean(env.BREVO_SENDER_EMAIL) },
        'Brevo email skipped: BREVO_API_KEY or BREVO_SENDER_EMAIL not configured'
      );
      return { sent: false, reason: 'not_configured' };
    }

    const response = await fetch(BREVO_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': env.BREVO_API_KEY,
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: {
          name: env.BREVO_SENDER_NAME || 'QuizClash',
          email: env.BREVO_SENDER_EMAIL,
        },
        to: [{ email: to, name: toName || to }],
        subject,
        htmlContent,
      }),
    });

    if (!response.ok) {
      const errBody = await response.text().catch(() => '');
      logger.error({ status: response.status, errBody: errBody.slice(0, 300) }, 'Brevo API error');
      return { sent: false, reason: `http_${response.status}` };
    }

    const data = await response.json().catch(() => ({}));
    return { sent: true, messageId: data.messageId || null };
  }

  async sendVerificationEmail({ to, username, token }) {
    const verifyUrl = `${env.CLIENT_ORIGIN}/verify-email?token=${encodeURIComponent(token)}`;
    const htmlContent = wrapEmailLayout({
      title: 'Verify your email address',
      bodyHtml: `<p style="margin:0 0 12px;color:#374151;font-size:14px;line-height:1.6;">
        Hi ${escapeHtml(username)}, welcome to QuizClash. Please verify your email address to secure your account and receive match reports.
      </p>
      <p style="margin:0;color:#6b7280;font-size:13px;">This link expires in 24 hours.</p>`,
      ctaLabel: 'Verify Email',
      ctaUrl: verifyUrl,
    });

    return this.sendEmail({
      to,
      toName: username,
      subject: 'Verify your QuizClash email address',
      htmlContent,
    });
  }

  async sendPasswordResetEmail({ to, username, token }) {
    const resetUrl = `${env.CLIENT_ORIGIN}/reset-password?token=${encodeURIComponent(token)}`;
    const htmlContent = wrapEmailLayout({
      title: 'Reset your QuizClash password',
      bodyHtml: `<p style="margin:0 0 12px;color:#374151;font-size:14px;line-height:1.6;">
        Hi ${escapeHtml(username)}, we received a request to reset your password. Use the button below to choose a new password.
      </p>
      <p style="margin:0;color:#6b7280;font-size:13px;">This link expires in 30 minutes and can only be used once.</p>`,
      ctaLabel: 'Reset Password',
      ctaUrl: resetUrl,
    });

    return this.sendEmail({
      to,
      toName: username,
      subject: 'Reset your QuizClash password',
      htmlContent,
    });
  }

  async sendMatchReportEmail({ to, username, room, personal, summary }) {
    const avgSec = personal?.avgTimeMs ? `${(personal.avgTimeMs / 1000).toFixed(1)}s` : '—';
    const reportUrl = `${env.CLIENT_ORIGIN}/room/${encodeURIComponent(room?.id || '')}/report`;
    const htmlContent = wrapEmailLayout({
      title: `Match Report — ${room?.topic || 'QuizClash'}`,
      bodyHtml: `<p style="margin:0 0 16px;color:#374151;font-size:14px;line-height:1.6;">
        Hi ${escapeHtml(username)}, here is your summary from your ${escapeHtml(room?.difficulty || '')} ${escapeHtml(room?.mode || '')} match.
      </p>
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #e5e7eb;border-radius:8px;margin-bottom:16px;">
        <tr>
          <td style="padding:12px 16px;border-right:1px solid #e5e7eb;">
            <div style="font-size:11px;color:#6b7280;text-transform:uppercase;">Score</div>
            <strong style="font-size:18px;color:#111827;">${escapeHtml(personal?.score ?? 0)}</strong>
          </td>
          <td style="padding:12px 16px;border-right:1px solid #e5e7eb;">
            <div style="font-size:11px;color:#6b7280;text-transform:uppercase;">Accuracy</div>
            <strong style="font-size:18px;color:#15803d;">${escapeHtml(personal?.accuracy ?? 0)}%</strong>
          </td>
          <td style="padding:12px 16px;">
            <div style="font-size:11px;color:#6b7280;text-transform:uppercase;">Avg Time</div>
            <strong style="font-size:18px;color:#0284c7;">${escapeHtml(avgSec)}</strong>
          </td>
        </tr>
      </table>
      ${
        summary?.headline
          ? `<p style="margin:0;color:#374151;font-size:14px;line-height:1.6;">${escapeHtml(summary.headline)}</p>`
          : ''
      }`,
      ctaLabel: 'View Full Report',
      ctaUrl: reportUrl,
    });

    return this.sendEmail({
      to,
      toName: username,
      subject: `Your QuizClash report: ${room?.topic || 'Match Summary'}`,
      htmlContent,
    });
  }
}

